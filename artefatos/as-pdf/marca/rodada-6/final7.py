import json
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as inst
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
H="M16 29.2C9.6 24.6 1.6 18.6 1.6 10.9 1.6 6.4 5 3 9.2 3c2.9 0 5.4 1.6 6.8 4 1.4-2.4 3.9-4 6.8-4 4.2 0 7.6 3.4 7.6 7.9 0 7.700-8 13.700-14.400 18.300z"
N='#1E2B4D';CR='#FFFDF5';RS='#FF9FC3';MG='#D6246E';BE='#5B2F5E'
# coracao da marca do site; dentro, tres linhas de texto e a do meio marcada
def sim(f,t,m=RS):
    l=lambda x,y,X,c,w:f'<path d="M{x} {y}H{X}" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>'
    return f'<path d="{H}" fill="{f}"/>'+l(8.2,10.9,23.8,t,2.3)+l(8.5,15.8,23.5,m,3.7)+l(12.4,20.6,19.6,t,2.3)
F={k:inst(TTFont(a),{'wght':800,'opsz':32}) for k,a in(('n','Inter.ttf'),('i','InterI.ttf'))}
def txt(c1,c2,h=17.2,x=36.5,y=24.700):
    o='';fim=0
    for k,s,c in(('n','AS',c1),('i','PDF',c2)):
        f=F[k];gs=f.getGlyphSet();cm=f.getBestCmap();b=BoundsPen(gs);gs[cm[ord('D')]].draw(b);e=h/b.bounds[3]
        for ch in s:
            g=gs[cm[ord(ch)]];p=SVGPathPen(gs,lambda v:f'{v:.2f}');g.draw(TransformPen(p,(e,0,0,-e,x,y)));bb=BoundsPen(gs);g.draw(bb);fim=x+bb.bounds[2]*e
            o+=f'<path d="{p.getCommands()}" fill="{c}"/>';x+=g.width*e-.028*h
        x+=h*.27
    return o,fim
def svg(vb,d):return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{d}</svg>'
def logo(f,t,c1,c2):
    o,x=txt(c1,c2);return svg(f'1.4 2.8 {x-1.2:.2f} 26.6',sim(f,t)+o)
def icone(larg=.62):
    k=1024*larg/28.8;return svg('0 0 1024 1024',f'<rect width="1024" height="1024" rx="232" fill="{BE}"/><g transform="translate({512-16*k:.1f} {526-16.1*k:.1f}) scale({k:.3f})">{sim(CR,BE)}</g>')
MAR=logo(CR,N,CR,RS);CLA=logo(N,CR,N,MG)
json.dump({'1':MAR},open('topo.json','w'))
for n,v in {'logo-marinho':MAR,'logo-claro':CLA,'icone':icone(),'simbolo-marinho':svg('1.4 2.8 29.2 26.6',sim(CR,N)),'simbolo-claro':svg('1.4 2.8 29.2 26.6',sim(N,CR))}.items():open(n+'.svg','w').write(v)
css=f'''*{{box-sizing:border-box;margin:0}}body{{width:1600px;background:#F7F2EB;font-family:Inter,Arial;color:{N}}}svg{{display:block;width:100%}}section{{padding-bottom:44px}}.h{{height:560px;display:flex;align-items:center;justify-content:center;gap:110px}}.ic{{width:350px;filter:drop-shadow(0 22px 28px #3f1f4538)}}.f{{display:grid;grid-template-columns:1.35fr 1fr 1fr;gap:24px;padding:0 44px 28px}}.c{{height:250px;border-radius:24px;background:#EEE6DB;display:grid;place-items:center}}.n{{background:{N}}}.aba{{display:flex;gap:14px;align-items:center;background:#FFFEFA;border-radius:14px;padding:16px 64px 16px 18px;font-size:23px}}.aba i{{width:44px}}.tel{{text-align:center;font-size:22px}}.tel i{{display:block;width:124px;margin:0 auto 12px}}.t{{margin:0 44px;border-radius:20px;overflow:hidden}}.t img{{display:block;width:100%}}'''
open('p7.html','w').write(f'<!DOCTYPE html><meta charset=utf-8><style>{css}</style><section><div class=h><div class=ic>{icone()}</div><div style="width:740px">{CLA}</div></div><div class=f><div class="c n"><div style="width:440px">{MAR}</div></div><div class=c><div class=tel><i>{icone()}</i>AS PDF</div></div><div class=c><div class=aba><i>{icone(.74)}</i>AS PDF</div></div></div><div class=t><img src="topo-1.png"></div></section>')
