# desenhos em traço: cérebro, digital, DNA, neurônio (gerados), devolve caminhos SVG
import numpy as np, json, sys
from scipy import ndimage as nd
from skimage import measure, draw as skd
rng=np.random.default_rng(7)
def catmull(pts,closed=True,n=24):
    P=np.array(pts,float);out=[];m=len(P)
    for i in range(m if closed else m-1):
        p0,p1,p2,p3=[P[(i+k)%m] if closed else P[min(max(i+k,0),m-1)] for k in(-1,0,1,2)]
        for t in np.linspace(0,1,n,endpoint=False):
            out.append(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3))
    return np.array(out)
def rdp(p,e):
    return measure.approximate_polygon(p,e)
def smooth(p,closed):  # bezier quadratica por pontos medios
    f=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
    q=p[:-1] if closed else p
    if len(q)<3: return ''
    if closed:
        m=(q+np.roll(q,-1,0))/2
        s='M%s %s'%(f(m[-1][0]),f(m[-1][1]))
        for i in range(len(q)): s+='Q%s %s %s %s'%(f(q[i][0]),f(q[i][1]),f(m[i][0]),f(m[i][1]))
        return s+'Z'
    s='M%s %s'%(f(q[0][0]),f(q[0][1]))
    for i in range(1,len(q)-1):
        m=(q[i]+q[i+1])/2 if i<len(q)-2 else q[-1]
        s+='Q%s %s %s %s'%(f(q[i][0]),f(q[i][1]),f(m[0]),f(m[1]))
    return s
def contornos(F,niv,esc,e,minp,):
    o=[]
    for c in measure.find_contours(F,niv):
        cl=np.allclose(c[0],c[-1]);
        L=np.abs(np.diff(c,axis=0)).sum()
        if L<minp: continue
        p=rdp(c,e)[:,::-1]*esc
        s=smooth(p,cl)
        if s:o.append(s)
    return o
def cerebro():
    W,H=560,440
    top=catmull([(48,232),(44,176),(70,116),(122,68),(196,38),(280,30),(362,46),(430,86),(478,140),(500,200),(494,256),(462,286),(410,292),(362,300),(318,322),(262,342),(206,340),(160,318),(150,290),(112,284),(72,268)])
    M=skd.polygon2mask((H,W),top[:,::-1])
    # sulco lateral separa o lobo temporal
    syl=catmull([(150,288),(196,262),(250,246),(306,232),(352,206),(376,196)],False)
    cen=catmull([(268,34),(262,84),(282,128),(270,176),(286,214)],False)
    poc=catmull([(430,92),(414,140),(424,190),(412,236),(430,284)],False)
    bar=np.zeros((H,W),bool)
    for l in(syl,cen,poc):
        for a in l:
            bar[int(np.clip(a[1],0,H-1)),int(np.clip(a[0],0,W-1))]=1
    D=nd.distance_transform_edt(M); S=nd.distance_transform_edt(~bar)
    # Turing por filtro (ativador - inibidor), com paredes
    F=rng.normal(0,1,(H,W)); F=nd.gaussian_filter(F,3)
    A=M.astype(float); s1,s2=5.6,9.6
    n=lambda s:nd.gaussian_filter(A,s)+1e-6
    n1,n2=n(s1),n(s2)
    for k in range(90):
        F=np.where(M,F,0)
        G=nd.gaussian_filter(F*A,s1)/n1-nd.gaussian_filter(F*A,s2)/n2
        G/=G[M].std()+1e-9
        F=np.tanh(1.6*G)
        F=np.where(S<4,-1,F); F=np.where((D<6),1*0.6+0*F,F)
    F=nd.gaussian_filter(F,1.6); F=np.where(M,F,.6)
    giros=contornos(np.where(D>3.5,F,.6),-.02,1,.55,46)
    out=smooth(rdp(top[::3],.4),True)
    # cerebelo
    cb=catmull([(372,306),(420,298),(470,300),(496,322),(488,356),(452,380),(406,384),(372,366),(356,336)])
    lam=[];CM=skd.polygon2mask((H,W),cb[:,::-1])
    for k in range(8):
        pts=[]
        for x in np.linspace(350,500,60):
            y=312+k*9.4+ (x-425)**2/900*(.6+.10*k)*(-1 if k<0 else 1)*-.55+2.2*np.sin(x/9+k)
            if 0<=int(y)<H and 0<=int(x)<W and CM[int(y),int(x)]: pts.append((x,y))
        if len(pts)>6: lam.append(smooth(np.array(pts)[::3],False))
    tr=['M318 322C326 350 330 372 330 400C332 414 346 420 360 416C372 412 372 398 366 384C360 368 358 352 362 336','M334 344C346 350 352 350 360 346M333 364C344 369 352 369 361 364M332 386C344 390 356 389 366 384']
    fis=[smooth(rdp(l[::4],.4),False) for l in(syl,)]
    return dict(vb='30 16 484 416',contorno=[out,smooth(rdp(cb[::3],.4),True)]+tr[:1],giros=giros+fis,fino=lam+tr[1:])
def digital():
    W,H=300,390; y,x=np.mgrid[0:H,0:W].astype(float)
    # orientação: núcleos e deltas (Sherlock-Monro), espiral
    Co=[(150,150),(152,196)]; De=[(52,292),(252,300)]
    th=np.zeros((H,W))
    for c in Co: th+=.5*np.arctan2(y-c[1],x-c[0])
    for d in De: th-=.5*np.arctan2(y-d[1],x-d[0])
    cx,cy=150,195
    M=((x-cx)/132)**2+((y-cy)/178)**2<1
    F=rng.normal(0,1,(H,W)); per=10.4;K=24
    r=np.arange(-12,13);yy,xx=np.meshgrid(r,r,indexing='ij')
    bank=[]
    for k in range(K):
        a=np.pi*k/K; u=-xx*np.sin(a)+yy*np.cos(a);v=xx*np.cos(a)+yy*np.sin(a)
        g=np.exp(-(u**2/(2*3.4**2)+v**2/(2*5**2)))*np.cos(2*np.pi*u/per); g-=g.mean(); bank.append(g/np.abs(g).sum())
    idx=np.round((th%np.pi)/np.pi*K).astype(int)%K
    from scipy.signal import fftconvolve
    for it in range(26):
        R=np.stack([fftconvolve(F,b,mode='same') for b in bank]);F=np.take_along_axis(R,idx[None],0)[0];F=np.tanh(9*F/ (np.abs(F).max()))
    F=nd.gaussian_filter(F,1)
    from skimage.morphology import skeletonize
    sk=skeletonize((F>0)&M)
    return dict(vb='10 8 280 374',linhas=esqueleto(sk,16,.6))
def esqueleto(sk,minl,e):
    # segue o esqueleto em linhas, partindo nas bifurcações
    pts=set(map(tuple,np.argwhere(sk)));N=lambda p:[(p[0]+i,p[1]+j) for i in(-1,0,1) for j in(-1,0,1) if (i or j) and (p[0]+i,p[1]+j) in pts]
    deg={p:len(N(p)) for p in pts};seen=set();o=[]
    def segue(a,b):
        l=[a,b];seen.add(b)
        while True:
            n=[q for q in N(l[-1]) if q not in seen and q!=l[-2] and q!=a]
            if not n: break
            n.sort(key=lambda q:abs(q[0]-l[-1][0])+abs(q[1]-l[-1][1]))
            if deg[l[-1]]>2: break
            l.append(n[0]);seen.add(n[0])
        return l
    starts=[p for p in pts if deg[p]==1]+[p for p in pts if deg[p]>2]+list(pts)
    for p in starts:
        if p in seen and deg[p]<=2: continue
        seen.add(p)
        for q in N(p):
            if q in seen: continue
            l=segue(p,q)
            if len(l)>=minl:
                a=np.array(l,float)[:,::-1]
                for _ in range(2): a[1:-1]=(a[:-2]+a[1:-1]*2+a[2:])/4
                s=smooth(rdp(a,e),False)
                if s:o.append(s)
    return o
def dna(L=900,A=46,per=230,passo=19):
    # hélice horizontal: fitas com frente e fundo, e degraus em pares
    f=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
    xs=np.arange(0,L+1,5.);ph=.95*np.pi*0+2*np.pi*xs/per
    o=dict(vb='0 0 %d 120'%L,frente=[],fundo=[],a=[],b=[])
    w=8
    for off in(0,.8*np.pi):
        y=60+A*np.sin(ph+off);z=np.cos(ph+off)
        fr=z>0;i=0
        while i<len(xs):
            j=i
            while j+1<len(xs) and fr[j+1]==fr[i]: j+=1
            sg=slice(i,min(j+2,len(xs)))
            a=np.stack([xs[sg],y[sg]-w/2],1);b=np.stack([xs[sg],y[sg]+w/2],1)
            if len(a)>2:(o['frente'] if fr[i] else o['fundo']).extend([smooth(a[::2] if len(a)>6 else a,False),smooth(b[::2] if len(b)>6 else b,False)])
            i=j+1
    x=6
    while x<L:
        p=2*np.pi*x/per;y1=60+A*np.sin(p);y2=60+A*np.sin(p+.8*np.pi);
        if abs(y1-y2)>22:
            s=np.sign(y2-y1);y1+=s*7;y2-=s*7;m=(y1+y2)/2
            o['a'].append('M%s %sV%s'%(f(x),f(y1),f(m-s*1.6)));o['b'].append('M%s %sV%s'%(f(x),f(m+s*1.6),f(y2)))
        x+=passo
    return o
def neuronio():
    g=np.random.default_rng(21);o=[];nos=[]
    def ramo(p,a,l,d):
        if d==0 or l<9: return
        n=6;q=[p];x,y=p;aa=a
        for i in range(n):
            aa+=g.normal(0,.13);x+=np.cos(aa)*l/n;y+=np.sin(aa)*l/n;q.append((x,y))
        o.append((d,smooth(np.array(q),False)))
        k=2 if g.random()<.8 else 3
        for j in range(k): ramo((x,y),aa+(j-(k-1)/2)*g.uniform(.5,.95)+g.normal(0,.12),l*g.uniform(.62,.82),d-1)
    c=(170,170)
    for i in range(7):
        a=i*2*np.pi/7+.5
        if i==0: continue
        ramo((c[0]+20*np.cos(a),c[1]+20*np.sin(a)),a,62,4)
    ax=catmull([(188,182),(240,214),(300,214),(360,244),(430,250)],False);o.append((5,smooth(ax[::6],False)))
    for a in(-.8,-.25,.3,.85): ramo((430,250),a+.1,34,3)
    so=catmull([(170+r*np.cos(t),170+r*np.sin(t)) for t,r in zip(np.linspace(0,2*np.pi,14,endpoint=False),[24,20,25,19,24,20,25,19,25,20,24,19,25,20])])
    xy=np.concatenate([np.array([float(v) for v in __import__('re').findall(r'-?[\d.]+',s)]).reshape(-1,2) for _,s in o])
    a,b=xy.min(0)-6,xy.max(0)+6
    return dict(vb='%d %d %d %d'%(a[0],a[1],b[0]-a[0],b[1]-a[1]),grosso=[s for d,s in o if d>=4]+[smooth(so[::6],True)],fino=[s for d,s in o if d<4],nucleo=['M170 163a7 7 0 1 0 .1 0'])
R=dict(cer=cerebro(),dig=digital(),dna=dna(),neu=neuronio())
json.dump(R,open('gerado.json','w'))
for k,v in R.items(): print(k,v['vb'],{a:(len(b),sum(map(len,b))) for a,b in v.items() if a!='vb'})
