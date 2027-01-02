# junta tudo numa página só. FOTOS = pasta com perfil.jpg e luz.jpg (fotos dela: nunca entram no repositório)
import base64,os,sys
A='../as-pdf/src/';os.chdir(os.path.dirname(os.path.abspath(__file__)))
r=lambda f:open(f,encoding='utf-8').read();F=os.environ['FOTOS'];b=lambda f:'data:image/jpeg;base64,'+base64.b64encode(open(f,'rb').read()).decode()
logo=r('marca/logo-writer.svg').replace('<svg ','<svg class="lg" aria-label="AS PDF Writer" ')
js='\n'.join([r(A+'icones.js'),r('src/icones2.js'),r(A+'adesivos.js'),r(A+'arte.js').split('function ceu()')[0],"const FOTOS={perfil:'%s',luz:'%s'};const LOGOW=`%s`;"%(b(F+'/perfil.jpg'),b(F+'/luz.jpg'),logo),'(()=>{']+[r('src/'+f) for f in('dados.js','artes.js','papel.js','comeco.js','telas.js')]+['})();'])
nor=base64.b64encode(open(F+'/Norican.ttf','rb').read()).decode()
open(sys.argv[1],'w').write('<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AS PDF Writer</title><style>@font-face{font-family:Norican;src:url(data:font/ttf;base64,'+nor+')}'+r('src/estilo.css')+'</style><div id="app"></div><script>'+js+'</script></html>')
