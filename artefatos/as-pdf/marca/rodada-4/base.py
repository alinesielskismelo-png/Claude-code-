from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as inst
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
import functools
CR='#FBF6EE';NV='#1E2B4D';RO='#FF9DC2';BJ='#5B2F5E'
@functools.lru_cache(None)
def F(o,w=400,wd=112.5): return inst(TTFont('pfv/package/files/playfair-latin-standard-normal.woff2'),{'opsz':o,'wght':w,'wdth':wd})
def txt(f,t,h,esp=None):
    "caminhos com altura de caixa alta h, linha de base em 0; esp = ajustes por par"
    gs=f.getGlyphSet();cm=f.getBestCmap();b=BoundsPen(gs);gs[cm[ord('D')]].draw(b);k=h/b.bounds[3];x=0;o=[];pos=[]
    for i,c in enumerate(t):
        g=gs[cm[ord(c)]];p=SVGPathPen(gs,lambda v:f'{v:.2f}');bb=BoundsPen(gs);g.draw(bb);l=bb.bounds
        ox=x-l[0]*k; g.draw(TransformPen(p,(k,0,0,-k,ox,0)));o.append(p.getCommands());pos.append((x,x+(l[2]-l[0])*k)); x+=(l[2]-l[0])*k+(esp[i] if esp and i<len(esp) else 0)
    return ' '.join(o),pos
def svg(x,y,w,h,s): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}">{s}</svg>'
