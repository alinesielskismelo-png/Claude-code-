import math,json
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as inst
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
CR='#FBF6EE';NV='#1E2B4D';BEGE='#EEE6DB';BG='#F7F2EB'
FU=('#6E3B73','#3F1F45')
ESC=(('#FFC6DC','#F48CB6'),('#FFEDF3','#FBCBDD'),('#E65C95','#C73676'))
CLA=(('#F79ABF','#E3649A'),('#A77CC2','#6A3B70'),('#8E2C66','#4F1B45'))
def fol(W,L,r,lado):
    R=W/2; a=f"M{-R} 0V{-(L-R)}A{R} {R} 0 0 1 {R} {-(L-R)}V0"
    return (f"M{-R} 0V{-(L-R)}A{R} {R} 0 0 1 {R} {-(L-R)}V{-r}Q{R} 0 {R-r} 0Z" if lado<0 else f"M{-R} {-r}V{-(L-R)}A{R} {R} 0 0 1 {R} {-(L-R)}V0H{-R+r}Q{-R} 0 {-R} {-r}Z")
N=0
def cor(cs,W=100,r=17):
    "coração em caixa própria; devolve (conteúdo, x, y, larg, alt)"
    global N;N+=1;i=f'c{N}';L=W*1.76;R=W/2;s=math.sqrt(.5)
    # quadrado comum centrado em 0,0
    # folha da esquerda gira -45: a ponta de baixo é o canto inferior esquerdo dela
    T=lambda a:f'rotate({a}) translate(0 {R})'
    e,d=fol(W,L,r,1),fol(W,L,r,-1)
    g=lambda k,c,t:f'<linearGradient id="{i}{k}" gradientUnits="userSpaceOnUse" x1="0" y1="{-t}" x2="0" y2="0"><stop offset="0" stop-color="{c[0]}"/><stop offset="1" stop-color="{c[1]}"/></linearGradient>'
    gv=f'<linearGradient id="{i}x" gradientUnits="userSpaceOnUse" x1="0" y1="{-W*s}" x2="0" y2="{W*s}"><stop offset="0" stop-color="{cs[2][0]}"/><stop offset="1" stop-color="{cs[2][1]}"/></linearGradient>'
    q=W*s;k=r*s
    # quadrado comum com só a ponta de baixo arredondada
    dm=f'M0 {-q:.2f}L{q:.2f} 0L{k:.2f} {q-k:.2f}Q0 {q:.2f} {-k:.2f} {q-k:.2f}L{-q:.2f} 0Z'
    c=f'<defs>{g("a",cs[0],L)}{g("b",cs[1],L)}{gv}</defs><path transform="{T(-45)}" d="{e}" fill="url(#{i}a)"/><path transform="{T(45)}" d="{d}" fill="url(#{i}b)"/><path d="{dm}" fill="url(#{i}x)"/>'
    alc=(L-R-R)*s  # centro do topo redondo
    m=alc+R; return c,-m,-(alc+R),2*m,alc+R+q-k/2
def simb(cs):
    c,x,y,w,h=cor(cs);return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x:.2f} {y:.2f} {w:.2f} {h:.2f}">{c}</svg>'
def icone(cs=ESC,f=FU,larg=.62):
    global N;c,x,y,w,h=cor(cs);k=1024*larg/w;i=f'f{N}'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><defs><linearGradient id="{i}" x1=".2" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="{f[0]}"/><stop offset="1" stop-color="{f[1]}"/></linearGradient></defs><rect width="1024" height="1024" rx="232" fill="url(#{i})"/><g transform="translate(512 {512-(y+h/2)*k+14:.1f}) scale({k:.4f})">{c}</g></svg>'
FT={}
def txt(t,h,w=600,esp=-.015):
    if w not in FT: FT[w]=inst(TTFont('figtree/package/files/figtree-latin-wght-normal.woff2'),{'wght':w})
    f=FT[w];gs=f.getGlyphSet();cm=f.getBestCmap();b=BoundsPen(gs);gs[cm[ord('D')]].draw(b);k=h/b.bounds[3];x=0;o=[]
    for n,c in enumerate(t):
        if c==' ': x+=h*.30;continue
        g=gs[cm[ord(c)]];bb=BoundsPen(gs);g.draw(bb);
        if n==0:x-=bb.bounds[0]*k
        p=SVGPathPen(gs,lambda v:f'{v:.2f}');g.draw(TransformPen(p,(k,0,0,-k,x,0)));o.append(p.getCommands());fim=x+bb.bounds[2]*k;x+=g.width*k+esp*h
    return ' '.join(o),fim
def logo(cs,c):
    s,x,y,w,h=cor(cs);H=100;alt=112;k=alt/h;d,l=txt('AS PDF',H);W=w*k
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -110 {W+38+l:.1f} 122"><g transform="translate({W/2:.2f} {-50-(y+h/2)*k+2:.2f}) scale({k:.4f})">{s}</g><path transform="translate({W+38:.2f} 0)" d="{d}" fill="{c}"/></svg>'
if __name__=='__main__':
    json.dump({'1':logo(ESC,CR)},open('topo.json','w'))
    for n,v in {'logo-marinho':logo(ESC,CR),'logo-claro':logo(CLA,NV),'icone':icone(),'coracao-marinho':simb(ESC),'coracao-claro':simb(CLA)}.items(): open(n+'.svg','w').write(v)
    css=f'''*{{box-sizing:border-box;margin:0}}body{{width:1600px;background:{BG};font-family:Inter,Arial;color:{NV}}}svg{{display:block;width:100%}}.h{{height:640px;display:flex;align-items:center;justify-content:center;gap:110px;background:{BG}}}.ic{{width:380px;filter:drop-shadow(0 26px 34px #3f1f4540)}}.f{{display:grid;grid-template-columns:1.35fr 1fr 1fr;gap:24px;padding:0 44px 28px}}.c{{height:260px;border-radius:24px;background:{BEGE};display:grid;place-items:center}}.n{{background:{NV}}}.aba{{display:flex;gap:14px;align-items:center;background:#FFFEFA;border-radius:14px;padding:16px 64px 16px 18px;font-size:23px}}.aba i{{width:42px}}.tel{{text-align:center;font-size:22px}}.tel i{{display:block;width:124px;margin:0 auto 12px}}.t{{padding:0 44px 44px}}.t img{{width:100%;display:block;border-radius:18px}}'''
    h=f'<section><div class=h><div class=ic>{icone()}</div><div style="width:720px">{logo(CLA,NV)}</div></div><div class=f><div class="c n"><div style="width:430px">{logo(ESC,CR)}</div></div><div class=c><div class=tel><i>{icone()}</i>AS PDF</div></div><div class=c><div class=aba><i>{icone(larg=.7)}</i>AS PDF</div></div></div><div class=t><img src="topo-1.png"></div></section>'
    open('p5.html','w').write(f'<!DOCTYPE html><meta charset=utf-8><style>{css}</style>{h}')
