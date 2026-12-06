# Gera bloco.html (DIARIO:INICIO/FIM) a partir de diario.css, icones.js e diario.js
import os
D=os.path.dirname(os.path.abspath(__file__))
r=lambda n: open(os.path.join(D,n),encoding='utf-8').read()
css,ico,js=r('diario.css'),r('icones.js'),r('diario.js')
for s in (ico,js):
    assert '</script' not in s.lower()
MONTA=r'''
(function(){
"use strict";
var ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6z"/><path d="M6 3v18M10 8h5M10 12h5"/></svg>';
var mainEl=document.querySelector("main"); if(!mainEl) return;
var app=document.getElementById("view-diario");
if(!app){ app=document.createElement("div"); app.className="page"; app.id="view-diario"; app.hidden=true; app.innerHTML='<div id="dr-view"></div>'; mainEl.appendChild(app); }
try{ PAGES.diario="Diário"; VIEWS.diario="view-diario"; }catch(e){}
var nav=document.getElementById("nav");
if(nav&&!nav.querySelector('[data-page="diario"]')){
  var a=document.createElement("a"); a.className="sub"; a.dataset.parent="pessoal"; a.href="#diario"; a.dataset.page="diario"; a.innerHTML=ICON+"Diário";
  var ref=nav.querySelector('a[data-page="treino"]')||nav.querySelector('a[data-page="saude"]')||nav.querySelector('a[data-page="humor"]');
  if(ref) ref.after(a); else nav.appendChild(a);
}
var montado=false;
function aplicar(){
  if(location.hash.replace(/^#/,"")!=="diario") return;
  document.querySelectorAll("main > .page").forEach(function(v){ v.hidden=(v.id!=="view-diario"); });
  document.querySelectorAll("#nav a").forEach(function(x){ if(x.dataset.page==="diario") x.setAttribute("aria-current","page"); else x.removeAttribute("aria-current"); });
  if(!montado){ montado=true; window.DR.montar(document.getElementById("dr-view")); }
  app.hidden=false;
}
addEventListener("hashchange",function(){ if(location.hash.replace(/^#/,"")==="diario"){ aplicar(); window.scrollTo(0,0); } else { app.hidden=true; try{ window.DR.trancar(); }catch(e){} } });
setTimeout(aplicar,0);
})();
'''
out='<!--DIARIO:INICIO-->\n<style id="dr-style">\n'+css+'\n</style>\n<script>\n'+ico+'\n</script>\n<script>\n'+js+'\n</script>\n<script>'+MONTA+'</script>\n<!--DIARIO:FIM-->\n'
open(os.path.join(D,'bloco.html'),'w',encoding='utf-8').write(out)
print(len(out))
