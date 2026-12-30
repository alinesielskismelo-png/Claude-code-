# Três caminhos para a marca AS PDF. Gera os SVG (letras em curvas) e as pranchas em HTML.
# Uso: python3 marca.py <pasta das fontes ttf> <pasta das otf da Inter> <saída>
import sys, os, math
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
FT, FI, OUT = sys.argv[1:4]
AQ = os.path.dirname(os.path.abspath(__file__))
MAR, CR, RO, MG, VI = '#1E2B4D', '#FFFDF5', '#FFA9C8', '#D6246E', '#7D1842'

def letras(fonte, texto, corpo, esp=0):
    f = TTFont(fonte); gs = f.getGlyphSet(); cm = f.getBestCmap(); k = corpo / f['head'].unitsPerEm; x = 0; d = ''
    for c in texto:
        n = cm[ord(c)]; p = SVGPathPen(gs, lambda v: f'{v:.2f}'.rstrip('0').rstrip('.')); gs[n].draw(TransformPen(p, (k, 0, 0, -k, x, 0))); d += p.getCommands(); x += gs[n].width * k + esp
    return d, x - esp, f['OS/2'].sCapHeight * k

INTER = FI + '/InterDisplay-ExtraBold.otf'; INTERI = FI + '/InterDisplay-ExtraBoldItalic.otf'
OUTF = FT + '/Outfit-Bold.ttf'; OUTR = FT + '/Outfit-Regular.ttf'
# coração geométrico: quadrado girado com dois semicírculos, cabe em 100 x 90
R = 27.5; L = 2 * R; S2 = math.sqrt(2)
base = 93; cx = 50; lado = L / S2  # meia diagonal do quadrado
def capsula(sx):  # tira da ponta de baixo até o alto, inclinada 45 graus
    p0 = (cx, base); u = (sx / S2, -1 / S2); v = (-sx / S2, -1 / S2)
    a = p0; b = (a[0] + u[0] * L, a[1] + u[1] * L); c = (b[0] + v[0] * L, b[1] + v[1] * L); d = (a[0] + v[0] * L, a[1] + v[1] * L)
    return f'M{a[0]:.2f} {a[1]:.2f}L{b[0]:.2f} {b[1]:.2f}A{R} {R} 0 0 {0 if sx > 0 else 1} {c[0]:.2f} {c[1]:.2f}L{d[0]:.2f} {d[1]:.2f}Z'
CORACAO = 'M50 93L11.11 54.11A27.5 27.5 0 0 1 50 15.22A27.5 27.5 0 0 1 88.89 54.11Z'

def brilho(x, y, t, a=.13):
    k = t * a; return f'M{x} {y-t}Q{x+k} {y-k} {x+t} {y}Q{x+k} {y+k} {x} {y+t}Q{x-k} {y+k} {x-t} {y}Q{x-k} {y-k} {x} {y-t}Z'

def simbolo(n, claro):
    a = CR if not claro else MAR; b = RO if not claro else MG
    if n == 1:  # duas peças que se encaixam: metade creme, metade rosa, e a estrela é o vazio
        g = 2.6 / S2; e = capsula(-1); x1, y1 = 50 - g + g, 93 - 2 * lado  # canto de cima do quadrado
        meia = f'M{50 + 2*g:.2f} {93 - 2*lado - 0:.2f}A{R} {R} 0 0 1 {50 + lado + 2*g - 0:.2f} {93 - lado:.2f}Z'
        return f'<path fill-rule="evenodd" d="{e}{brilho(50, 54.6, 25)}" fill="{a}"/><path d="{meia}" fill="{b}"/>'
    if n == 2:  # órbita: um traço só desenha o coração e termina numa estrela
        return f'<path d="M50 32C42 12 8 12 8 42C8 64 34 78 50 91C66 78 92 64 92 42C92 34 89.500 28 85.500 23.500" fill="none" stroke="{a}" stroke-width="9.500" stroke-linecap="round" stroke-linejoin="round"/><path d="{brilho(70, 15, 15, .16)}" fill="{b}"/>'
    # A maiúsculo em que o coração faz o papel da barra
    return f'<path d="M39 6H61L98.500 93H77.500L50 28.500L22.500 93H1.500Z" fill="{a}"/><g transform="translate(50 91.500) scale(.36) translate(-50 -93)"><path d="{CORACAO}" fill="{b}"/></g>'

def palavra(n, claro):
    a = CR if not claro else MAR; b = RO if not claro else MG
    if n == 1: x = [(INTER, 'AS', a, -3), (INTERI, 'PDF', b, -2)]; vao = 24
    elif n == 2: x = [(OUTF, 'AS', a, 0), (OUTR, 'PDF', b, 1)]; vao = 24
    else: x = [(OUTF, 'S', a, 0), (OUTF, 'PDF', b, 1)]; vao = 26
    s = ''; w = 0
    for f, t, c, e in x:
        d, l, cap = letras(f, t, 100, e); s += f'<path transform="translate({w:.2f} 0)" d="{d}" fill="{c}"/>'; w += l + vao
    return s, w - vao, cap

def lockup(n, claro=False):
    s, w, cap = palavra(n, claro)
    if n == 3:  # o símbolo é a própria letra A
        k = cap / 87; return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {100*k + 5 + w:.2f} {cap + 4:.2f}"><g transform="translate(0 {2 - 6*k:.3f}) scale({k:.4f})">{simbolo(3, claro)}</g><g transform="translate({100*k + 5:.2f} {cap + 2:.2f})">{s}</g></svg>'
    H = cap * 1.42; k = H / (86 if n == 1 else 99); return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {100*k + 14 + w:.2f} {H:.2f}"><g transform="translate(0 {(-7 if n == 1 else 1.5)*k:.2f}) scale({k:.4f})">{simbolo(n, claro)}</g><g transform="translate({100*k + 14:.2f} {(H + cap) / 2:.2f})">{s}</g></svg>'
def so(n, claro=False): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 0 104 100">{simbolo(n, claro)}</svg>'

os.makedirs(OUT, exist_ok=True)
for n in (1, 2, 3):
    for c in (False, True):
        open(f'{AQ}/opcao-{n}-{"claro" if c else "marinho"}.svg', 'w').write(lockup(n, c)); open(f'{AQ}/opcao-{n}-simbolo-{"claro" if c else "marinho"}.svg', 'w').write(so(n, c))
CSS = '''*{box-sizing:border-box;margin:0}body{width:1600px;background:#FCF8EE;font-family:Inter;color:#17224A}svg{display:block}
.heroi{height:560px;background:var(--estrelas),var(--orbitas) center/cover no-repeat,#1E2B4D;display:grid;place-items:center;position:relative}.heroi .g svg{height:var(--h)}.n{position:absolute;left:44px;top:36px;color:#FFFDF5;font-size:24px;font-weight:600}
.fila{display:grid;grid-template-columns:1.25fr 1fr 1.5fr;gap:24px;padding:32px 44px 40px}.c{height:250px;border-radius:20px;display:grid;place-items:center;background:#F5EEDF}
.c1 svg{height:calc(var(--h)*.42)}.app{width:168px;height:168px;border-radius:38px;display:grid;place-items:center;background:#1E2B4D}.app svg{width:104px}
.tela{align-content:center;gap:26px;justify-items:start;padding:0 34px}.aba{display:flex;align-items:center;gap:14px;background:#FFFEFA;border-radius:14px;padding:13px 90px 13px 16px;font-size:20px}.aba svg{width:24px}.aba i{display:block;padding:4px;background:#1E2B4D;border-radius:8px}
.topo{display:flex;align-items:center;gap:26px;background:#1E2B4D;width:100%;height:74px;border-radius:14px;padding:0 24px;color:#D5DAEB;font-size:19px}.topo svg{height:calc(var(--h)*.155)}'''
def prancha(n):
    return f'''<section style="--h:{190 if n < 3 else 150}px"><div class="heroi"><span class="n">Opção {n}</span><div class="g">{lockup(n)}</div></div><div class="fila"><div class="c c1">{lockup(n, True)}</div><div class="c"><div class="app">{so(n)}</div></div><div class="c tela"><div class="aba"><i>{so(n)}</i>AS PDF</div><div class="topo">{lockup(n)}<span>Direito das Sucessões</span></div></div></div></section>'''
ceu = open(AQ + '/../src/arte.js', encoding='utf-8').read(); ceu = ceu[ceu.index('function ceu()'):]
open(OUT + '/pranchas.html', 'w', encoding='utf-8').write(f'<!DOCTYPE html><meta charset="utf-8"><style>{CSS}</style>' + ''.join(prancha(n) for n in (1, 2, 3)) + f'<script>const N=v=>Math.round(v*100)/100;{ceu};ceu()</script>')
