# Gera bloco.html (PESSOAL:INICIO/FIM) a partir de pessoal.css e pessoal.js
import os
D=os.path.dirname(os.path.abspath(__file__))
r=lambda n: open(os.path.join(D,n),encoding='utf-8').read()
css,js=r('pessoal.css'),r('pessoal.js')
assert '</script' not in js.lower() and '</style' not in css.lower()
out='<!--PESSOAL:INICIO-->\n<style id="pe-style">\n'+css+'\n</style>\n<script>\n'+js+'\n</script>\n<!--PESSOAL:FIM-->\n'
open(os.path.join(D,'bloco.html'),'w',encoding='utf-8').write(out)
print(len(out))
