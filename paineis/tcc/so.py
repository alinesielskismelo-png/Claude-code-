# página independente do Artefato: a mesma peça do Painel, sem o Painel. Sai em so/ (index.html + um arquivo por assunto).
import re,os,shutil,subprocess
b=open('bloco-tcc.html',encoding='utf8').read()
css=re.search(r'<style id="tz-style">\n(.*?)</style>',b,re.S)[1]
i=css.find('.tl{');
shutil.rmtree('so',ignore_errors=True);os.makedirs('so/dados');os.makedirs('so/codigo')
r=lambda f:open('src/'+f,encoding='utf8').read()
L=[]
# só o que esta página mostra: documentos, orientações e tarefas ficam no Painel
tb=subprocess.run(['node','-e','''global.window={};require("./src/tcc-dados.js");const B=window.TC_BASE;B.externos=[];B.ev={esp:B.ev&&B.ev.esp};B.tarefas=[];B.conferir=[];B.links=[];B.revisao=[];B.versoes=B.versoes.filter(v=>v.id==="v11");B.docs=B.docs.filter(d=>JSON.stringify(B.versoes).includes(d.id));process.stdout.write("window.TC_BASE="+JSON.stringify(B)+";\\nwindow.TC_FONTES="+JSON.stringify(window.TC_FONTES)+";\\n")'''],capture_output=True,text=True,check=True).stdout
def grava(d,f,x):open('so/%s/%s'%(d,f),'w',encoding='utf8').write(x);L.append(d+'/'+f)
grava('codigo','arte.js',r('arte.js'));grava('dados','tcc-dados.js',tb)
for f in('mapa-dados.js','artefato-dados.js','uni-dados.js','acv-dados.js','pv-dados.js'):grava('dados',f,r(f))
for f in('cita.js','wx.js','tcc.js','logos.js','artefato.js','word.js','importa.js','baixar.js'):grava('codigo',f,r(f))
g=re.search(r'function guarda\(nome,blob\)\{.*\n',r('leitor.js'))[0]
grava('codigo','baixar.js','/* baixar arquivo: a mesma função do leitor do Painel */\n(function(){"use strict";\n'+g+'window.TCC_LEITOR={guarda:guarda,aberto:function(){return false},fechar:function(){}};\n})();\n')
grava('codigo','pagina.js',r('pagina.js'));grava('codigo','jus.js',r('jus.js'))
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
<meta name="claude:search" content="Página de trabalho de um projeto de TCC em Direito, em cinco páginas: Escrever (texto da última versão, por tópico, com marcas, comentários, rascunho e citações da ABNT), Acervo (ideias, dados e referências por categoria), Proposta, Mapa do argumento e Ler.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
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
