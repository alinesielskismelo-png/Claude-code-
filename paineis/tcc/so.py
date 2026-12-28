# página independente do artefato: a mesma peça do Painel, sem o Painel. Sai em so/.
import os,shutil
shutil.rmtree('so',ignore_errors=True);os.makedirs('so/dados');os.makedirs('so/codigo')
L=['dados/uni-dados.js','dados/ori-dados.js','codigo/artefato.js']
for f in L:shutil.copy('src/'+f.split('/')[1],'so/'+f)
open('so/index.html','w',encoding='utf8').write('''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Artefato do TCC</title>
<meta name="claude:search" content="Página de trabalho de um projeto de TCC em Direito, com quatro abas: Folha, Proposta, Mapa e Versão única.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<style>:root{color-scheme:light}body{margin:0;background:#f4f2f9}main p{margin:0;padding:40px 24px;color:#17295a;font:600 17px system-ui,sans-serif}</style>
</head>
<body>
<main><p>Abrindo o artefato…</p></main>
<script>window.TCC_SO=1</script>
'''+''.join('<script src="%s"></script>\n'%x for x in L)+'''</body>
</html>
''')
print({f:os.path.getsize('so/'+f) for f in ['index.html']+L})
