#!/bin/bash
# Junta src/ em as-pdf.html (uma página só, sem dependência de compilação)
cd "$(dirname "$0")" && python3 - <<'P'
r=lambda f:open('src/'+f,encoding='utf-8').read()
js='\n'.join('{0}'.format(r(f)) for f in ['icones.js','logo.js','adesivos.js','base.js','leitor.js','docs.js','marcas.js','arte.js','quadrar.js','casa.js','leitura.js','lado.js','organiza.js','ferram.js','painel.js','foto.js'])
assert '</script' not in js
open('as-pdf.html','w',encoding='utf-8').write(r('pagina.html').replace('/*CSS*/',r('estilo.css')+r('casa.css')+r('leitura.css')).replace('/*JS*/',js))
P
wc -c as-pdf.html
