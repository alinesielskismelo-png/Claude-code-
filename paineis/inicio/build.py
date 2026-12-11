# Gera bloco.html (INICIONOVO:INICIO/FIM) a partir de inicio.css e inicio.js
import os
D=os.path.dirname(os.path.abspath(__file__))
r=lambda n: open(os.path.join(D,n),encoding='utf-8').read()
css,js=r('inicio.css'),r('inicio.js')
assert '</script' not in js.lower() and '</style' not in css.lower()
out='<!--INICIONOVO:INICIO-->\n<style id="in-style">\n'+css+'\n</style>\n<script>\n'+js+'\n</script>\n<!--INICIONOVO:FIM-->\n'
open(os.path.join(D,'bloco.html'),'w',encoding='utf-8').write(out)
print(len(out))
