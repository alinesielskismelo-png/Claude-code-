# Segunda rodada da marca AS PDF (opções 4 a 7). Uso igual ao marca.py.
import sys, os, math
AQ = os.path.dirname(os.path.abspath(__file__)); fonte1 = open(AQ + '/marca.py', encoding='utf-8').read()
exec(fonte1[:fonte1.index('def simbolo(')])  # letras em curvas, cores e brilho
NS = (4, 5, 6, 7)
COR = 'M0 42C-8 34-46 12-46-13C-46-30-34-40-22-40C-11-40-4-34 0-26C4-34 11-40 22-40C34-40 46-30 46-13C46 12 8 34 0 42Z'
def cor(x, y, s, c, r=0, m=''): return f'<path transform="translate({x} {y}) rotate({r}) scale({s})" d="{COR}" fill="{c}"{m}/>'
_id = [0]
def simbolo(n, claro, mini=False):
    a = CR if not claro else MAR; b = RO if not claro else MG; _id[0] += 1; i = f'k{_id[0]}'
    if n == 4:  # o coração é o planeta: o anel passa por trás e volta pela frente
        e = 8 if mini else 6.5; f = 'M-55 0A55 15 0 0 0 55 0'; t = 'M-55 0A55 15 0 0 1 55 0'; g = 'transform="translate(50 47) rotate(-20)"'
        return f'<defs><mask id="{i}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140"><rect x="-20" y="-20" width="140" height="140" fill="#fff"/><path {g} d="{f}" fill="none" stroke="#000" stroke-width="{e + 7}"/></mask><mask id="{i}b" maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140"><rect x="-20" y="-20" width="140" height="140" fill="#fff"/><path transform="translate(50 52) scale(.86)" d="{COR}" fill="#000" stroke="#000" stroke-width="8"/></mask></defs><g mask="url(#{i}b)"><path {g} d="{t}" fill="none" stroke="{b}" stroke-width="{e}"/></g><g mask="url(#{i})">{cor(50, 52, .86, a)}</g><path {g} d="{f}" fill="none" stroke="{b}" stroke-width="{e}"/>'
    if n == 5:  # constelação: as estrelas ligadas formam o coração
        P = [(50, 30), (25, 11), (5, 32), (19, 61), (50, 91), (81, 61), (95, 32), (75, 11)]; e = 5.5 if mini else 3.4; r = 7 if mini else 5
        l = 'M' + 'L'.join(f'{x} {y}' for x, y in P) + 'Z'; t = 23 if mini else 20
        return f'<defs><mask id="{i}"><rect x="-20" y="-20" width="140" height="140" fill="#fff"/><path d="{brilho(50, 28, t + 9, .3)}" fill="#000"/></mask></defs><path mask="url(#{i})" d="{l}" stroke="{a}" stroke-width="{e}" fill="none" stroke-linejoin="round"/>' + ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{a}"/>' for x, y in P[1:]) + f'<path d="{brilho(50, 28, t, .17)}" fill="{b}"/>'
    if n == 6:  # tipografia: o coração é a pontuação da assinatura
        d, l, cap = letras(FT + '/Gloock-Regular.ttf', 'A', 112); return f'<path transform="translate(-4 {50 + cap / 2:.1f})" d="{d}" fill="{a}"/>' + cor(90, 50 + cap / 2 - 11.3, .27, b)
    c = [a, b, a, b]  # quatro corações de pontas juntas: trevo, e no meio nasce a estrela
    return ''.join(cor(50 + 27.5 * math.sin(math.radians(r)), 50 - 27.5 * math.cos(math.radians(r)), .5, c[k], r) for k, r in enumerate((0, 90, 180, 270)))
def palavra(n, claro):
    a = CR if not claro else MAR; b = RO if not claro else MG; G = FT + '/'
    if n == 4: x = [(G + 'BricolageGrotesque-Bold.ttf', 'AS', a, -2), (G + 'BricolageGrotesque-Bold.ttf', 'PDF', b, -1)]; v = 24
    elif n == 5: x = [(G + 'InstrumentSerif-Regular.ttf', 'AS', a, 1), (G + 'InstrumentSerif-Italic.ttf', 'PDF', b, 1)]; v = 24
    elif n == 6: x = [(G + 'Gloock-Regular.ttf', 'AS', a, 0), (G + 'Gloock-Regular.ttf', 'PDF', a, 0)]; v = 50
    else: x = [(G + 'InstrumentSans-Bold.ttf', 'AS', a, 0), (G + 'InstrumentSans-Regular.ttf', 'PDF', a, 3)]; v = 24
    s = ''; w = 0
    for j, (f, t, c, e) in enumerate(x):
        d, l, cap = letras(f, t, 100, e); s += f'<path transform="translate({w:.2f} 0)" d="{d}" fill="{c}"/>'; w += l
        if n == 6 and j == 0: s += cor(round(w + v / 2, 2), round(-cap / 2, 2), .3, b)
        w += v
    return s, w - v, cap
def lockup(n, claro=False, mini=False):
    s, w, cap = palavra(n, claro)
    if n == 6: return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -4 {w + 4:.2f} {cap + 8:.2f}"><g transform="translate(0 {cap:.2f})">{s}</g></svg>'
    H = cap * {4: 1.6, 5: 1.6, 7: 1.5}[n]; k = H / 100; v = 20
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-6*k:.2f} 0 {106*k + v + w:.2f} {H:.2f}"><g transform="scale({k:.4f})">{simbolo(n, claro, mini)}</g><g transform="translate({100*k + v:.2f} {(H + cap) / 2:.2f})">{s}</g></svg>'
def so(n, claro=False, mini=False): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 112 112">{simbolo(n, claro, mini)}</svg>'
os.makedirs(OUT, exist_ok=True)
for n in NS:
    for c in (False, True):
        open(f'{AQ}/opcao-{n}-{"claro" if c else "marinho"}.svg', 'w').write(lockup(n, c)); open(f'{AQ}/opcao-{n}-simbolo-{"claro" if c else "marinho"}.svg', 'w').write(so(n, c))
exec(fonte1[fonte1.index("CSS = '''"):fonte1.index('def prancha(')])
CSS += '.o6 .topo svg{height:calc(var(--h)*.2)}.o5 .topo svg{height:calc(var(--h)*.18)}'
ALT = {4: 200, 5: 200, 6: 150, 7: 190}
def prancha(n):
    return f'<section class="o{n}" style="--h:{ALT[n]}px"><div class="heroi"><span class="n">Opção {n}</span><div class="g">{lockup(n)}</div></div><div class="fila"><div class="c c1">{lockup(n, True)}</div><div class="c"><div class="app">{so(n)}</div></div><div class="c tela"><div class="aba"><i>{so(n, mini=True)}</i>AS PDF</div><div class="topo">{lockup(n, mini=True)}<span>Direito das Sucessões</span></div></div></div></section>'
ceu = open(AQ + '/../src/arte.js', encoding='utf-8').read(); ceu = ceu[ceu.index('function ceu()'):]
open(OUT + '/pranchas.html', 'w', encoding='utf-8').write(f'<!DOCTYPE html><meta charset="utf-8"><style>{CSS}</style>' + ''.join(map(prancha, NS)) + f'<script>const N=v=>Math.round(v*100)/100;{ceu};ceu()</script>')
