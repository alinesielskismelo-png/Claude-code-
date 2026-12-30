from coracao import *
import sys,os
NAVY='#1E2B4D';BG='#F7F2EB';INK='#1E2B4D';PK='#A8456F'
def nome(f,w,c,h,esp,vao): 
    a,la=txt(fo(f,w),'AS',c,h,esp);b,lb=txt(fo(f,w),'PDF',c,h,esp);return a+f'<g transform="translate({la+vao*h/100:.2f} 0)">{b}</g>',la+vao*h/100+lb
def svg(x,y,w,h,s): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x:.1f} {y:.1f} {w:.1f} {h:.1f}">{s}</svg>'
def A(claro=0,mini=0):
    c=INK if claro else CR; n,l=nome('playfair-display',600 if mini else 400,c,100,5,34); k=1.18
    return svg(0,-109,118*k*.97+34+l,120,f'<g transform="translate(-3 {-50-50*k:.1f}) scale({k})">{letra(c if mini or claro else CR,mini)}</g><g transform="translate({94*k+34:.1f} 0)">{n}</g>')
def As(claro=0,mini=0): return svg(-2,-2,104,107,letra(INK if claro else CR,mini))
CUT=dict(cut=(66,95),cor=(75,-141,12,.3))
def B(claro=0,mini=0):
    c=INK if claro else CR;b=PK if claro else RO;w=600; m,l=mono('cormorant-garamond',w,c,b,BGc[claro],sep=9 if not mini else 11,**CUT); p,lp=txt(fo('cormorant-garamond',w),'PDF',c,150*.0+116,6)
    return svg(0,-154,l+30+lp,194,f'{m}<g transform="translate({l+30:.1f} 0)">{p}</g>')
def Bs(claro=0,mini=0):
    c=INK if claro else CR;b=PK if claro else RO; m,l=mono('cormorant-garamond',600,c,b,BGc[claro],sep=9 if not mini else 12,**CUT); return svg(-6,-166,l+12,l+12,m)
BGc=[NAVY,'#EEE6DB']
def med(c,b,mini):
    t,l=txt(fo('playfair-display',600 if mini else 400),'AS',c,58 if not mini else 66,3);g=13;R=72;e=2.6 if not mini else 5;x=R*math.sin(math.radians(g));y=R*math.cos(math.radians(g));k=.23 if not mini else .3
    return f'<g transform="translate({80-l/2:.1f} {80+ (29 if not mini else 31)})">{t}</g><path d="M{80+x:.2f} {80+y:.2f}A{R} {R} 0 1 0 {80-x:.2f} {80+y:.2f}" fill="none" stroke="{c}" stroke-width="{e}"/><path transform="translate({80-50*k} {80+R-50*k}) scale({k})" d="{G(3,97,8,95,50,27,50)}" fill="{b}"/>'
def Cs(claro=0,mini=0): return svg(2,3,156,162,med(INK if claro else CR,PK if claro else RO,mini))
def C(claro=0,mini=0):
    c=INK if claro else CR; t,l=nome('playfair-display',600 if mini else 400,c,62,12,40); return svg(4,4,190+l,162,med(c,PK if claro else RO,mini)+f'<g transform="translate(186 111)">{t}</g>')
import json
ops=[('A',A,As,.62),('B',B,Bs,.6)]
json.dump({n:f(0,1) for n,f,_,_ in ops},open('topo.json','w'))
css=f'*{{box-sizing:border-box;margin:0}}body{{width:1600px;background:{BG};font-family:Inter;color:{INK}}}svg{{display:block}}.h{{height:600px;background:{NAVY};display:grid;place-items:center;position:relative}}.h b{{position:absolute;left:44px;top:36px;color:{CR};font-weight:500;font-size:22px;opacity:.85}}.f{{display:grid;grid-template-columns:1.5fr 1fr 1fr;gap:24px;padding:28px 44px}}.c{{height:270px;border-radius:22px;background:#EEE6DB;display:grid;place-items:center}}.app{{width:176px;height:176px;border-radius:40px;background:{NAVY};display:grid;place-items:center}}.aba{{display:flex;gap:14px;align-items:center;background:#FFFEFA;border-radius:14px;padding:14px 60px 14px 16px;font-size:20px}}.aba i{{width:36px;height:36px;border-radius:9px;background:{NAVY};display:grid;place-items:center}}.t{{padding:0 44px 40px}}.t img{{width:100%;height:277px;display:block;border-radius:16px}}'
h=''
for n,f,g,k in ops:
    h+=f'<section><div class="h"><b>Opção {n}</b><div style="width:{ {"A":860,"B":720,"C":820}[n]}px">{f()}</div></div><div class="f"><div class="c"><div style="width:{ {"A":400,"B":340,"C":400}[n]}px">{f(1)}</div></div><div class="c"><div class="app"><div style="width:{ {"A":104,"B":118,"C":128}[n]}px">{g()}</div></div></div><div class="c"><div class="aba"><i><span style="width:{ {"A":25,"B":28,"C":31}[n]}px">{g(0,1)}</span></i>AS PDF</div></div></div><div class="t"><img src="topo-{n}.png"></div></section>'
open('p3.html','w').write(f'<!DOCTYPE html><meta charset=utf-8><style>{css}</style>{h}')
for n,f,g,_ in ops:
    for c in (0,1):
        for m in (0,1):
            t=('claro' if c else 'marinho')+('-pequena' if m else '')
            open(f'logo-{n}-{t}.svg','w').write(f(c,m)); open(f'logo-{n}-simbolo-{t}.svg','w').write(g(c,m))
