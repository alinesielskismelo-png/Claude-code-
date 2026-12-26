# Gera bloco.html (PESQUISA2:INICIO/FIM). dados.js (conteúdo particular) fica fora do repositório.
import os,base64,sys
D=os.path.dirname(os.path.abspath(__file__))
r=lambda n: open(os.path.join(D,n),encoding='utf-8').read()
def b(n):
    m='image/png' if n.endswith('png') else 'image/jpeg'
    return 'data:%s;base64,%s'%(m,base64.b64encode(open(os.path.join(D,'img',n),'rb').read()).decode())
css,js,dados=r('pesquisa.css'),r('pesquisa.js'),open(sys.argv[1] if len(sys.argv)>1 else os.path.join(D,'dados.js'),encoding='utf-8').read()
for x in (js,dados): assert '</script' not in x.lower()
import json
img=json.dumps({'puc':b('s-puc.png'),'pucfull':b('s-pucfull.png'),'fdrp':b('s-fdrp.png'),'ccti':b('ccti.jpg'),'banner':b('ccti-banner.jpg')})
MONTA=r'''
(function(){
var v=document.getElementById("view-pesquisa");if(!v)return;
/* o conteúdo antigo fica escondido: os ids continuam valendo para o resto do Painel e os dados (pesquisa/estado) são os mesmos */
Array.prototype.forEach.call(v.children,function(n){n.style.display="none"});
var n=document.createElement("div");n.id="pz";v.appendChild(n);
var antigo=window.renderPesquisa;
window.renderPesquisa=function(){try{if(antigo)antigo.apply(this,arguments)}catch(e){}window.PESQUISA2.desenhar()};
window.PESQUISA2.montar(n);
})();
'''
out='<!--PESQUISA2:INICIO-->\n<style id="pz-style">\n'+css+'\n</style>\n<script>window.PZ_IMG='+img+';</script>\n<script>\n'+dados+'\n</script>\n<script>\n'+js+'\n</script>\n<script>'+MONTA+'</script>\n<!--PESQUISA2:FIM-->\n'
open(os.path.join(D,'bloco.html'),'w',encoding='utf-8').write(out)
print(len(out))
