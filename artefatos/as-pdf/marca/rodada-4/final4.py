from base import *
import re,math,json
BEGE='#EEE6DB';BG='#F7F2EB';VI='#5B2F5E'
CLP='#F4B6CC'; CLE='#A8456F'
def nome(c,mini,vao=36):
    d,pos=txt(F(14,520) if mini else F(30,420),'ASPDF',100,[7,vao+6,5,4] if mini else [5,vao,3.5,3]); return f'<path d="{d}" fill="{c}"/>',pos
import pathops
from fontTools.svgLib.path import parse_path
def une(d):
    P=pathops.Path();q=P.getPen(glyphSet=None)
    parse_path(d,q);parse_path(d,TransformPen(q,(-1,0,0,1,200,0)));P.simplify(fix_winding=True)
    o=SVGPathPen(None,lambda v:f'{v:.2f}');P.draw(o);return o.getCommands()
# ---------- 1: livro com coração
FOLHA="M100 80C95 54 78 38 54 38C38 38 24 42 10 49V133C26 126 42 123 58 125C76 127 91 133 100 142V133C74 113 47 95 47 73C47 58 57 49 69 49C83 49 94 60 100 80Z"
BAIXO="M100 160C90 150 76 144 58 142C42 140 26 143 10 150V140.5C26 133.5 42 130.5 58 132.5C76 134.5 91 141 100 150Z"
FOLHAm="M100 80C95 54 78 38 54 38C38 38 24 42 10 49V145C26 138 42 135 58 137C76 139 91 145 100 156V141C74 119 45 99 45 76C45 60 56 51 69 51C83 51 94 62 100 80Z"
COR="M100 80C94 60 83 49 69 49C57 49 47 58 47 73C47 95 74 113 100 133C126 113 153 95 153 73C153 58 143 49 131 49C117 49 106 60 100 80Z"
def livro(c,mini,cor=None):
    m=FOLHAm if mini else FOLHA+BAIXO
    k=f'<path d="{COR}" fill="{cor}" transform="translate(100 88) scale(.80) translate(-100 -88)"/>' if cor else ''
    return f'<path fill="{c}" d="{une(m)}"/>{k}'
def L1(c,mini,cor=None):
    n,p=nome(c,mini); k=.92; t,b=(38,156) if mini else (38,160); dy=-50-(t+b)/2*k
    return svg(0,-116,round(180*k+36+p[-1][1]),132,f'<g transform="translate({-10*k} {dy:.1f}) scale({k})">{livro(c,mini,cor)}</g><g transform="translate({180*k+36} 0)">{n}</g>')
def S1(c,mini,cor=None): return svg(0,-1,200,200,livro(c,mini,cor))
# ---------- 2: a barra do A vira um coração de um traço só
def bez(d):
    v=[float(x) for x in re.findall(r'-?\d*\.?\d+',d)];P=[(v[i],v[i+1]) for i in range(0,len(v),2)];o=[]
    for i in range(0,len(P)-1,3):
        a,b,c,e=P[i:i+4]
        for j in range(60):
            t=j/60;u=1-t;o.append(tuple(u**3*a[z]+3*u*u*t*b[z]+3*u*t*t*c[z]+t**3*e[z] for z in(0,1)))
    return o+[P[-1]]
TR="M76 -37C48 -37 18 -35 -5 -45C-21 -52 -33 -63 -33 -75C-33 -83 -28 -88 -21.5 -88C-15.500 -88 -11.500 -84 -10.500 -78C-9 -84 -5 -88 .5 -88C6.500 -88 11 -83 10 -75C8.500 -63 -5 -53 -18 -43C-27 -36 -37 -29 -52 -27"
def traco(c,fino,grosso):
    p=bez(TR);n=len(p);E=[];D=[]
    ws=[]
    for i in range(n):
        a=p[max(0,i-1)];b=p[min(n-1,i+1)];dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy) or 1
        ws.append((fino+(grosso-fino)*max(0,dy/l)**1.3,-dy/l,dx/l))
    W=[]
    for i in range(n):
        r=[ws[j][0] for j in range(max(0,i-14),min(n,i+15))];w=sum(r)/len(r); q=min(1,(n-1-i)/70);W.append(w*(.25+.75*q))
    # o vértice de cima do coração fica nítido: dois trechos
    cortes=[0,4*60-0,n-1]; o=''
    v=3*60
    v=min(range(120,260),key=lambda i:abs(p[i][0]+10.5)+abs(p[i][1]+78))
    W=[w*min(1,.42+.58*(abs(i-v)/26)) for i,w in enumerate(W)]
    for a,b in((0,v),(v,n-1)):
        E=[];D=[]
        for i in range(a,b+1):
            i0,i1=max(a,i-1),min(b,i+1);dx,dy=p[i1][0]-p[i0][0],p[i1][1]-p[i0][1];l=math.hypot(dx,dy) or 1
            nx,ny=-dy/l,dx/l;E.append((p[i][0]+nx*W[i]/2,p[i][1]+ny*W[i]/2));D.append((p[i][0]-nx*W[i]/2,p[i][1]-ny*W[i]/2))
        o+=f'<path fill="{c}" d="M'+'L'.join(f'{x:.2f} {y:.2f}' for x,y in E+D[::-1])+'Z"/>'
    x,y=p[v];o+=f'<circle cx="{x}" cy="{y}" r="{W[v]/2:.2f}" fill="{c}"/>'
    return o
def L2(c,mini,cor=None):
    n,p=nome(c,mini); return svg(-56,-116,round(p[-1][1]+58),132,n+traco(cor or c,*( (5.2,6.6) if mini else (2.5,4.4))))
def S2(c,mini,cor=None):
    d,p=txt(F(14,520) if mini else F(30,420),'A',100); w=p[0][1]+54; m=(w-0)/2
    return svg(round(-53-(190-w)/2),-150,190,190,f'<path d="{d}" fill="{c}"/>'+traco(cor or c,*((6.5,8) if mini else (3,5))))

css=f"""*{{box-sizing:border-box;margin:0}}body{{width:1600px;background:{BG};font-family:Inter,Arial;color:{NV}}}svg{{display:block;width:100%}}.h{{height:600px;background:{NV};display:grid;place-items:center;position:relative}}.h b{{position:absolute;left:44px;top:36px;color:{CR};font-weight:600;font-size:26px}}.f{{display:grid;grid-template-columns:1.5fr 1fr 1fr;gap:24px;padding:28px 44px}}.c{{height:270px;border-radius:22px;background:{BEGE};display:grid;place-items:center}}.app{{width:180px;height:180px;border-radius:41px;background:{VI};display:grid;place-items:center}}.aba{{display:flex;gap:14px;align-items:center;background:#FFFEFA;border-radius:14px;padding:14px 60px 14px 16px;font-size:22px}}.aba i{{width:44px;height:44px;border-radius:11px;background:{VI};display:grid;place-items:center}}.t{{padding:0 44px 40px}}.t img{{width:100%;display:block;border-radius:16px}}"""
ops=[('1',L1,S1,(900,430,136,34)),('2',L2,S2,(900,430,150,40))]
json.dump({n:f(CR,1) for n,f,_,_ in ops},open('topo.json','w'))
h=''
for n,f,g,(a,b_,i,j) in ops:
    h+=f'<section><div class="h"><b>Opção {n}</b><div style="width:{a}px">{f(CR,0)}</div></div><div class="f"><div class="c"><div style="width:{b_}px">{f(NV,0)}</div></div><div class="c"><div class="app"><div style="width:{i}px">{g(CR,0)}</div></div></div><div class="c"><div class="aba"><i><span style="width:{j}px">{g(CR,1)}</span></i>AS PDF</div></div></div><div class="t"><img src="topo-{n}.png"></div></section>'
    for c,t in((CR,'marinho'),(NV,'claro')):
        for m in(0,1):
            z='-pequena' if m else ''
            open(f'logo-{n}-{t}{z}.svg','w').write(f(c,m));open(f'logo-{n}-simbolo-{t}{z}.svg','w').write(g(c,m))
open('p4.html','w').write(f'<!DOCTYPE html><meta charset=utf-8><style>{css}</style>{h}')
