# monta o bloco do TCC: página própria no Painel (#tcc), com item no menu logo abaixo de Pesquisa. Não toca no bloco da Pesquisa.
import re,sys
def virg(h):
    o=[''];d=0
    for ch in h:
        if ch in '([':d+=1
        elif ch in ')]':d-=1
        if ch==',' and not d:o.append('')
        else:o[-1]+=ch
    return o

r=lambda f:open('src/'+f,encoding='utf8').read()
# base visual comum (botões, campos, cartões, calendário): copiada do bloco da Pesquisa para a classe própria .tz, só com o que o TCC usa
B=open(sys.argv[1] if len(sys.argv)>1 else '../pesq/bloco-v68.html',encoding='utf8').read()
css=re.search(r'<style id="pz-style">(.*?)</style>',B,re.S)[1]
js=''.join(r(f) for f in('wx.js','tcc.js','artefato.js','cita.js','leitor.js','acervo.js','evernote.js','baixar.js','importa.js'))
usa=set(re.findall(r'[\w-]+',js))
def regras(s):
    i=0;o=[]
    while True:
        j=s.find('{',i)
        if j<0:break
        d=0;k=j
        while True:
            d+=(s[k]=='{')-(s[k]=='}')
            if not d:break
            k+=1
        o.append((re.sub(r'/\*.*?\*/','',s[i:j],flags=re.S).strip(),s[j+1:k]));i=k+1
    return o
def limpa(s):
    o=''
    for h,c in regras(s):
        if h.startswith(('@media','@container')):
            q=limpa(c);o+=h+'{'+q+'}\n' if q else ''
        elif h.startswith('@'): o+=h+'{'+c+'}\n'
        else:
            ps=[p.strip() for p in virg(h)]
            ps=[p for p in ps if 'data-e="' not in p and all(x in usa or x in('pz','pz-toast') for x in re.findall(r'\.([a-zA-Z][\w-]*)',p))]
            if ps:o+=','.join(ps)+'{'+c.strip()+'}\n'
    return o
base=limpa(css)
def forte(c): # regras do TCC vencem a base
    a,l=c.split('/* leitor */');out=''
    def f(s):
        o=''
        for h,b in regras(s):
            if h.startswith(('@media','@container')): o+=h+'{'+f(b)+'}\n'
            else:
                ps=[p.strip() for p in virg(h)]
                o+=','.join(p.replace('.tz.tz ','.tz.tz.tz.tz ',1) if p.startswith('.tz.tz ') else p if p=='.pz' or p.startswith('.tl') or 'toast' in p or p[0]=='#' else re.sub(r'^(\.pz|\.tz)(?=\s)','.tz.tz',p) if re.match(r'^\.(pz|tz)\s',p) else '.tz.tz '+p for p in ps)+'{'+b.strip()+'}\n'
        return o
    return f(a)+l
tudo=re.sub(r'\.pz-toast','.tz-toast',base+forte(r('tcc.css')));tudo=re.sub(r'\.pz(?![\w-])','.tz',tudo)
tudo=re.sub(r'\.tl(?![\w-])','.tl-r0',re.sub(r'(?<![\w-])\.qm(?![\w-])','.tl-qm',tudo)) # o leitor abre fora do .tz: nome só dele, para não pegar a linha dos meses da Fototeca
tudo=tudo.replace('#D6246E66','#B3324A80').replace("stroke='%231E2B4D'","stroke='%235A1026'").replace('background:#1E2B4D;color:#FFFDF5;font:600','background:#2A0813;color:#FFFDF5;font:600')
assert '</' not in tudo
p=[r(f) for f in('arte.js','tcc-dados.js','mapa-dados.js','artefato-dados.js','uni-dados.js','acv-dados.js','pv-dados.js','ev-dados.js','cita.js','wx.js','tcc.js','logos.js','artefato.js','word.js','importa.js','baixar.js','leitor.js','acervo.js','evernote.js','agenda.js','pagina.js','jus.js')]
t='<!--TCC:INICIO-->\n<style id="tz-style">\n'+tudo+'</style>\n'+''.join('<script>\n'+x+'</script>\n' for x in p)+'<!--TCC:FIM-->\n'
assert t.count('</script>')==len(p)
open('bloco-tcc.html','w',encoding='utf8').write(t);print('css',len(tudo),'total',len(t))
