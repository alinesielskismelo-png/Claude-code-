"""Gera as imagens do AS PDF Writer.
   linho.jpg e couro.jpg: relevo em cinza neutro (a cor entra no navegador, por hard-light, e por isso pode ser qualquer uma).
   m-*.jpg: papel marmorizado, pelo método matemático de gotas e pentes (Lu et al., 2012).
   o-*.jpg: obras em domínio público do acervo aberto do The Met (CC0), baixadas por id.
   uso: python3 gera.py <pasta com <id>.jpg do The Met> <pasta de saída>"""
import sys,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
Image.MAX_IMAGE_PIXELS=None
MET,OUT=sys.argv[1:3];W,H=600,800;rng=np.random.default_rng(7)
def luz(h,f,az=-2.2,el=.9):
    gy,gx=np.gradient(h*f);n=np.dstack([-gx,-gy,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    l=np.array([np.cos(az)*np.cos(el),np.sin(az)*np.cos(el),np.sin(el)]);d=n@l;return d-d.mean()
def cinza(a,nome,q=82):
    Image.fromarray(np.clip(a*255,0,255).astype('uint8')).save(f'{OUT}/{nome}.jpg',quality=q,optimize=True)
def ruido(s,w=W,h=H): r=nd.gaussian_filter(rng.standard_normal((h,w)),s,mode='wrap');return r/r.std()
# linho: fios de espessura irregular, urdume e trama
def linho():
    y,x=np.mgrid[0:H*2,0:W*2].astype(float);p=7.
    jx=nd.gaussian_filter(rng.standard_normal((H*2,W*2)),(60,1.2))*9;jy=nd.gaussian_filter(rng.standard_normal((H*2,W*2)),(1.2,60))*9
    u=(x+jx*2)/p;v=(y+jy*2)/p;par=((np.floor(u)+np.floor(v))%2)
    a=np.sqrt(np.clip(1-(2*(u%1)-1)**2,0,1))*(.55+.45*np.sin(np.pi*(v%1)));b=np.sqrt(np.clip(1-(2*(v%1)-1)**2,0,1))*(.55+.45*np.sin(np.pi*(u%1)))
    fx=1+nd.gaussian_filter(rng.standard_normal((H*2,W*2)),(40,1.5))*4;fy=1+nd.gaussian_filter(rng.standard_normal((H*2,W*2)),(1.5,40))*4
    h=np.where(par>0,a*fx,b*fy);s=luz(h,1.5)*.34+(h-h.mean())*.10
    tom=np.where(par>0,nd.gaussian_filter(rng.standard_normal((H*2,W*2)),(90,1.6)),nd.gaussian_filter(rng.standard_normal((H*2,W*2)),(1.6,90)));tom=tom/tom.std()*.022
    g=.5+s+tom;g=g.reshape(H,2,W,2).mean((1,3))+ruido(120)*.006;cinza(g,'linho',80)
# couro: grão de células irregulares (Voronoi), com poros e veios largos
def couro():
    n=int(W*H/95);pt=rng.random((n,2))*[H,W]
    from scipy.spatial import cKDTree
    y,x=np.mgrid[0:H,0:W];q=np.stack([y+ruido(5)*1.6,x+ruido(5)*1.6],-1).reshape(-1,2)
    d,_=cKDTree(pt).query(q,k=2);e=(d[:,1]-d[:,0]).reshape(H,W);h=1-np.exp(-e/2.1);h=nd.gaussian_filter(h,.7)
    g=.5+luz(h,1.9)*.40+(h-h.mean())*.10+luz(ruido(9),.9)*.10+ruido(1)*.006+ruido(90)*.008;cinza(g,'couro',80)
# papel marmorizado
def marmore(nome,cores,modo,sem,fundo):
    r=np.random.default_rng(sem);k=2;w,h=W*k,H*k;y,x=np.mgrid[0:h,0:w].astype(float);P=np.stack([x,y],-1)/k
    ops=[]
    for i in range(150):
        c=r.integers(len(cores));ops.append(('g',r.uniform([-60,-60],[W+60,H+60]),r.uniform(22,62)*(1 if i<100 else .62),c))
    L=lambda p,a,z,c,s:ops.append(('p',np.array(p,float),a,z,c,s))
    if modo=='pente': L((0,0),np.pi/2,120,26,150);L((75,0),-np.pi/2,120,26,150);L((0,0),0,46,9,30);L((0,15),np.pi/2,0,9,30)
    if modo=='pena': L((0,0),0,90,14,70);L((0,35),np.pi,90,14,70);L((0,0),np.pi/2,64,9,44)
    if modo=='onda': L((0,0),.5,150,70,260);L((130,0),.5+np.pi,120,60,260);ops.append(('o',16,.022,.4))
    if modo=='pedra': ops.append(('o',9,.02,1.1))
    cor=np.full(x.shape,-1);viva=np.ones(x.shape,bool);borda=np.full(x.shape,9.)
    for o in reversed(ops):
        if o[0]=='g':
            d=P-o[1];m=np.hypot(d[...,0],d[...,1]);dn=viva&(m<o[2]);cor[dn]=o[3];borda[dn]=o[2]-m[dn];viva&=~dn
            f=np.sqrt(np.clip(1-(o[2]/np.maximum(m,1e-6))**2,0,1));P=np.where(viva[...,None],o[1]+d*f[...,None],P)
        elif o[0]=='p':
            _,p,a,z,c,s=o;t=np.array([np.cos(a),np.sin(a)]);q=np.array([-t[1],t[0]]);e=(P-p)@q;e=np.abs((e+s/2)%s-s/2);P=P-t*(z*np.exp(-e/c))[...,None]
        else:
            _,am,fr,fa=o;P=P-np.stack([am*np.sin(P[...,1]*fr+fa),am*np.sin(P[...,0]*fr*1.3+fa)],-1)
    C=np.array([[int(c[i:i+2],16) for i in(1,3,5)] for c in cores+[fundo]],float);im=C[cor]
    im=im*(1-.16*np.exp(-borda/1.1))[...,None];im=im.reshape(H,k,W,k,3).mean((1,3))
    im=im*(1+ruido(.8)*.012+ruido(14)*.02)[...,None];Image.fromarray(np.clip(im,0,255).astype('uint8')).save(f'{OUT}/m-{nome}.jpg',quality=80,optimize=True)
# obras: (id, nome, recorte x0,y0,x1 em fração; altura sai da proporção)
CAPA={437127:('ponte',.03,.05,.97),436528:('iris',.13,.02,.86),436534:('rosas',.04,.05,.96),437112:('girassois',.05,.03,.95),438012:('crisantemos',.05,.03,.95),10158:('montanha',.05,.03,.95),437980:('cipreste',.05,.04,.95),437378:('papoulas',.05,.03,.95),39664:('biombo',.50,.06,.80),437126:('nevoa',.28,.05,.80),36491:('onda',.07,.12,.60),436530:('oleandros',.12,.04,.82)}
CAB={337499:('lago',.02,.16,.98),437126:('ilha',.03,.30,.97),437125:('sena',.03,.30,.97),436535:('trigo',.03,.28,.97),437133:('jardim',.03,.30,.97),437853:('veneza',.03,.36,.97),437122:('neve',.05,.30,.95),36491:('onda',.07,.34,.96),10159:('rio',.04,.14,.96),437380:('ceu',.04,.28,.96),437998:('oliveiras',.03,.18,.97),39664:('irises',.03,.20,.97),437684:('bosque',.03,.3,.97),10154:('vale',.02,.18,.98)}
def obra(i,n,x0,y0,x1,w,h,pre):
    im=Image.open(f'{MET}/{i}.jpg').convert('RGB');a,b=im.size;cw=(x1-x0)*a;k=min(1,b*.94/(cw*h/w));m=(x0+x1)/2*a;cw*=k;ch=cw*h/w;t=max(b*.025,min(y0*b,b*.975-ch));x0,x1=(m-cw/2)/a,(m+cw/2)/a
    im.crop((int(x0*a),int(t),int(x1*a),int(t+ch))).resize((w,h),Image.LANCZOS).save(f'{OUT}/{pre}-{n}.jpg',quality=80,optimize=True,progressive=True)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    for i,(n,*c) in CAPA.items(): obra(i,n,*c,W,H,'c')
    for i,(n,*c) in CAB.items(): obra(i,n,*c,1200,411,'h')
    if 'obras' in sys.argv: sys.exit()
    linho();couro()
    marmore('ameixa',['#5B2A52','#8A3D6B','#E8A9BE','#F4E3D3','#2A1B45','#C9A15A'],'pente',3,'#F4E3D3')
    marmore('noite',['#0C1650','#23357F','#8FA6DC','#F2E9D8','#101A3C','#C9A15A'],'pena',5,'#F2E9D8')
    marmore('rosa',['#E59AB0','#F6D9D5','#C2527A','#FBF1E4','#8C2F55','#D9B36C'],'pena',8,'#FBF1E4')
    marmore('mar',['#1F5A6B','#6FB0AE','#DCE9DF','#123647','#F3EBD8','#C98F5A'],'pente',11,'#F3EBD8')
    marmore('lilas',['#8E79C7','#CBBCEB','#F3EAF2','#4A3B86','#EDB7C8','#C9A15A'],'pente',14,'#F3EAF2')
    marmore('terra',['#A4502F','#E2A66F','#F3E3C8','#5C2A22','#D9755A','#37414F'],'pena',17,'#F3E3C8')
