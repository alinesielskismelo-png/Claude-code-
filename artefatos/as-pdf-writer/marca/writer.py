# AS Writer: o coração e as letras AS são os da logo aprovada do AS PDF; "Writer" ocupa o lugar de "PDF", no mesmo magenta e inclinação.
import re,glob
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
base=open('../../as-pdf/marca/rodada-10/logo13-1.svg').read()
miolo=base[base.index('>')+1:base.index('<path d="M340.76')]
def palavra(arq,x,alt,cor,esp):
    f=TTFont(arq);gs=f.getGlyphSet();cm=f.getBestCmap();b=BoundsPen(gs);gs[cm[ord('W')]].draw(b);e=alt/b.bounds[3];o=''
    for ch in 'Writer':
        g=gs[cm[ord(ch)]];p=SVGPathPen(gs,lambda v:f'{v:.2f}');g.draw(TransformPen(p,(e,0,0,-e,x,100)));o+=f'<path d="{p.getCommands()}" fill="{cor}"/>';bb=BoundsPen(gs);g.draw(bb);fim=x+bb.bounds[2]*e;x+=g.width*e+esp
    return o,fim
D='/usr/share/fonts/opentype/inter/'
for n,arq,esp in (('logo-writer',D+'InterDisplay-BoldItalic.otf',-3),):
    o,fim=palavra(arq,350,100,'#D6246E',esp)
    open(n+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -5 {fim+2:.0f} 113">{miolo}{o}</svg>')
    print(n,fim)
