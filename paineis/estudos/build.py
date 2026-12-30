# Gera bloco.html (ESTUDOS:INICIO/FIM) a partir de base.css + 9-extra.css e dos arquivos 1 a 6.
# base.css sai de css.js (desenho aprovado); estilo.css é a mesma folha sem as regras que o código não usa.
import os,re
D=os.path.dirname(os.path.abspath(__file__))
r=lambda n: open(os.path.join(D,n),encoding='utf-8').read()
js=''.join(r(n) for n in ['1-base.js','2-sessao.js','3-ceus.js','4-paginas.js','5-janelas.js','6-eventos.js'])
js='(function(){"use strict";\n'+js+'\n})();'
tok=set(re.findall(r'[A-Za-z_][\w-]*',js))
def regras(t):
    i=0
    while i<len(t):
        o=t.find('{',i)
        if o<0:return
        d=1;j=o+1
        while d: d+= t[j]=='{'; d-= t[j]=='}'; j+=1
        yield t[i:o].strip(),t[o+1:j-1]; i=j
def limpa(t):
    s=''
    for a,b in regras(t):
        if a.startswith('@'):
            c=limpa(b)
            if c:s+=a+'{'+c+'}'
            continue
        k=[x for x in re.split(r',(?![^(]*\))',a) if all(c in tok for c in re.findall(r'\.([A-Za-z][\w-]*)',re.sub(r':not\([^)]*\)','',x)))]
        if k:s+=','.join(k)+'{'+b.strip().rstrip(';')+'}'
    return s
css=limpa(re.sub(r'/\*[\s\S]*?\*/','',r('base.css')))+'\n'+re.sub(r'/\*[\s\S]*?\*/\n?','',r('9-extra.css'))
assert '</script' not in js.lower() and '</style' not in css.lower()
out='<!--ESTUDOS:INICIO-->\n<script type="text/plain" id="es-css">\n'+css+'\n</script>\n<style>'+r('fora.css')+'</style>\n<script>\n'+js+'\n</script>\n<script>'+r('monta.js')+'</script>\n<!--ESTUDOS:FIM-->\n'
open(os.path.join(D,'bloco.html'),'w',encoding='utf-8').write(out)
print('css',len(css),'js',len(js),'bloco',len(out.encode()))
