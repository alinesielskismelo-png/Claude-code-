# página independente do artefato: a mesma peça do Painel, sem o Painel. Sai em so/ (index.html + um arquivo por assunto).
import re,os,shutil
b=open('bloco-tcc.html',encoding='utf8').read()
css=re.search(r'<style id="tz-style">\n(.*?)</style>',b,re.S)[1]
shutil.rmtree('so',ignore_errors=True);os.makedirs('so/dados');os.makedirs('so/codigo')
r=lambda f:open('src/'+f,encoding='utf8').read()
L=[]
# só o que esta página mostra: os documentos, orientações e tarefas ficam no Painel
import subprocess
tb=subprocess.run(['node','-e','''global.window={};require("./src/tcc-dados.js");const B=window.TC_BASE;B.externos=[];delete B.ev;B.tarefas=[];B.conferir=[];B.links=[];B.revisao=[];B.versoes=B.versoes.filter(v=>v.id==="v11");B.docs=B.docs.filter(d=>JSON.stringify(B.versoes).includes(d.id));process.stdout.write("window.TC_BASE="+JSON.stringify(B)+";\\nwindow.TC_FONTES="+JSON.stringify(window.TC_FONTES)+";\\n")'''],capture_output=True,text=True,check=True).stdout
open('so/dados/tcc-dados.js','w',encoding='utf8').write(tb);L.append('dados/tcc-dados.js')
for f in('mapa-dados.js','artefato-dados.js','uni-dados.js'):open('so/dados/'+f,'w',encoding='utf8').write(r(f));L.append('dados/'+f)
for f in('arte.js','tcc.js','mapa.js','pagina.js'):open('so/codigo/'+f,'w',encoding='utf8').write(r(f));L.append('codigo/'+f)
L.insert(0,L.pop(4))
base='''/* o que no Painel vem da página em volta */
:root{color-scheme:light;--fundo:#FBF7EA}
*{box-sizing:border-box}
body{margin:0;background:var(--fundo);color:#22080F;font:16px/1.55 Inter,system-ui,sans-serif;overflow-x:clip}
h1,h2,h3,h4,p,ul,ol,blockquote,figure{margin:0}ul,ol{padding:0;list-style:none}
button,input,select,textarea{font:inherit;color:inherit}button{background:none;border:0;padding:0;cursor:pointer}
[hidden]{display:none!important}
main{padding:28px clamp(16px,3vw,36px) 48px;min-width:0}.page{max-width:1320px;margin:0 auto}
.espera{max-width:1320px;margin:0 auto;padding:40px 4px;color:#5A1026;font-weight:600}
@media(max-width:820px){main{padding:16px 16px 72px}}
'''
open('so/estilo.css','w',encoding='utf8').write(base+css)
open('so/index.html','w',encoding='utf8').write('''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Artefato do TCC</title>
<meta name="claude:search" content="Página de trabalho de um projeto de TCC em Direito. Reúne o texto da última versão entregue trecho por trecho, com marcas, edição, comentários de quem orienta, ideias, textos propostos, mapa do argumento, dados das fontes e uma versão única para consulta. Fundo creme com quadro vinho escuro.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400..800;1,400..800&display=swap">
<link rel="stylesheet" href="estilo.css">
</head>
<body>
<main><p class="espera" id="espera">Abrindo o artefato…</p></main>
<script>window.TCC_SO=1</script>
'''+''.join('<script src="%s"></script>\n'%x for x in L)+'''<script>document.getElementById('espera').remove()</script>
</body>
</html>
''')
print({f:os.path.getsize('so/'+f) for f in ['index.html','estilo.css']+L})
