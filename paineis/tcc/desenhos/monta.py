# junta os desenhos gerados com os feitos à mão e escreve arte.js (window.TC_ARTE)
import json,math
R=json.load(open('gerado.json'));J=''.join
def p(d,**k): return '<path d="%s"%s/>'%(d,J(' %s="%s"'%(a.replace('_','-'),b) for a,b in k.items()))
F2='style="stroke:var(--t2,currentColor)"';F3='style="stroke:var(--t3,currentColor)"'
S={}
c=R['cer']
S['cer']=(c['vb'],'<path d="%s" fill="currentColor" fill-opacity=".10"/><path d="%s" fill="currentColor" fill-opacity=".10"/><path d="%s" fill="currentColor" fill-opacity=".07"/>'%tuple(c['contorno'])+'<path class="f" d="%s"/>'%J(c['giros'][:])+'<path class="f" d="%s" %s/>'%(J(c['fino']),F2))
d=R['dig'];S['dig']=(d['vb'],p(J(d['linhas'])))
d=R['dna'];S['dna']=(d['vb'],p(J(d['fundo']),opacity='.45')+'<path class="g" d="%s" %s/><path class="g" d="%s" %s/>'%(J(d['a']),F2,J(d['b']),F3)+p(J(d['frente'])))
# martelo sobre a base
h='<g transform="rotate(-32 100 84)"><path d="M58 62H142V106H58Z" fill="currentColor" fill-opacity=".09"/><path d="M50 56H60V112H50ZM140 56H150V112H140Z" fill="currentColor" fill-opacity=".16"/><path class="f" d="M72 62V106M78 62V106M122 62V106M128 62V106M86 74H114M86 80H108" %s/><path d="M95 106L94 122H106L105 106M94 122C92 160 91 190 90 214C90 222 110 222 110 214C109 190 108 160 106 122Z" fill="currentColor" fill-opacity=".09"/><path class="f" d="M92 200H108M92 194H108M99 130V184"/></g>'%F2
S['mar']=('16 26 208 206',h+'<path d="M28 208C28 200 92 200 92 208V220C92 228 28 228 28 220Z" fill="currentColor" fill-opacity=".09"/><path class="f" d="M28 208C28 215 92 215 92 208" %s/>'%F2)
# algemas
def argola(x,y,g):
    o='<g transform="translate(%d %d) rotate(%d)">'%(x,y,g)
    o+='<path d="M0 -50A50 50 0 1 1 -.1 -50ZM0 -37A37 37 0 1 0 .1 -37Z" fill="currentColor" fill-opacity=".09" fill-rule="evenodd"/>'
    t='';
    for k in range(17):
        a=math.radians(-150+k*7.4);t+='M%.1f %.1fL%.1f %.1f'%(37*math.cos(a),37*math.sin(a),41*math.cos(a+.05),41*math.sin(a+.05))
    o+='<path class="f" d="%s" %s/>'%(t,F2)
    o+='<path d="M30 -24H58C64 -24 66 -20 66 -14V14C66 20 64 24 58 24H30C38 10 38 -10 30 -24Z" fill="currentColor" fill-opacity=".18"/><circle cx="52" cy="-7" r="4.500"/><path d="M52 -2.500V9"/></g>'
    return o
S['alg']=('4 14 312 132',argola(60,80,0)+argola(260,80,180)+J('<rect x="%s" y="%s" width="20" height="11" rx="5.500" transform="rotate(%s %s 80)"/>'%(x-10,74.5,g,x) for x,g in((134,14),(149,-20),(164,18),(179,-14),(190,8))))
# grades
S['gra']=('0 0 300 240',J('<path d="M%d 0V240M%d 0V240" /><path class="f" d="M%d 0V240" %s/>'%(x,x+11,x+7,F2) for x in range(14,300,43))+J('<path d="M0 %dH300M0 %dH300"/>'%(y,y+9) for y in(48,176)))
# balança: travessão, correntes e pratos
def prato(x):
    L=lambda x0,y0,x1,y1:J('M%.1f %.1fl%.1f %.1f'%(x0+(x1-x0)*t/22,y0+(y1-y0)*t/22,(x1-x0)/34,(y1-y0)/34) for t in range(22))
    return '<path class="f" d="%s"/>'%(L(x,76,x-62,268)+L(x,76,x+62,268)+L(x,76,x,268))+'<path d="M%d 268H%dC%d 300 %d 306 %d 306C%d 306 %d 300 %d 268Z" fill="currentColor" fill-opacity=".14"/><path class="f" d="M%d 274H%d" %s/><circle cx="%d" cy="73" r="4"/>'%(x-66,x+66,x+58,x+24,x,x-24,x-58,x-66,x-62,x+62,F2,x)
S['bal']=('0 0 520 400',
 '<path d="M260 48C214 46 196 74 156 74C122 74 104 58 78 58C70 58 68 68 78 69C106 70 122 86 158 86C204 86 220 64 260 64C300 64 316 86 362 86C398 86 414 70 442 69C452 68 450 58 442 58C416 58 398 74 364 74C324 74 306 46 260 48Z" fill="currentColor" fill-opacity=".14"/><path class="f" d="M176 80C206 78 222 57 260 56C298 57 314 78 344 80" %s/>'%F2+
 '<circle cx="260" cy="56" r="13" fill="currentColor" fill-opacity=".2"/><circle cx="260" cy="56" r="5"/><path d="M254 43C250 34 254 26 260 14C266 26 270 34 266 43"/>'+prato(78)+prato(442)+'<path d="M253 69V98M267 69V98"/><path d="M228 352C234 364 214 370 204 372H316C306 370 286 364 292 352M190 372H330L338 388H182Z" fill="currentColor" fill-opacity=".12"/><path class="f" d="M196 380H324" %s/>'%F2)
# balança inteira, com coluna, para as faixas pequenas
S['bai']=('0 0 520 400',S['bal'][1]+'<path d="M250 98H270L266 342H254Z" fill="currentColor" fill-opacity=".09"/><path class="f" d="M260 106V336" %s/>'%F2)
# código aberto
S['cod']=('0 0 300 200','<path d="M150 40C120 18 66 16 18 26V166C66 156 120 160 150 182C180 160 234 156 282 166V26C234 16 180 18 150 40Z" fill="currentColor" fill-opacity=".09"/><path d="M150 40V182M10 36V178C62 168 118 172 150 194C182 172 238 168 290 178V36"/><path class="f" d="%s" %s/>'%(J('M%d %dC%d %d %d %d %d %d'%(34,46+k*15,70,40+k*15,104,44+k*15,134,57+k*15) for k in range(7))+J('M%d %dC%d %d %d %d %d %d'%(166,57+k*15,196,44+k*15,230,40+k*15,266-(k%3)*18,46+k*15-(k%3)*1.5) for k in range(7)),F2))
js='/* desenhos do TCC em traço: cérebro, digital e DNA são gerados por arte.py; o resto é feito em monta.py */\nwindow.TC_ARTE='+json.dumps({k:[a,b] for k,(a,b) in S.items()},ensure_ascii=False,separators=(',',':'))+';\n'
open('../tcc/src/arte.js','w').write(js);print(len(js),{k:len(b) for k,(a,b) in S.items()})
