# Gera bloco.html (ESTUDOS:INICIO/FIM) a partir de estudos.css e estudos.js
import os
D=os.path.dirname(os.path.abspath(__file__))
r=lambda n: open(os.path.join(D,n),encoding='utf-8').read()
css,js=r('estudos.css'),r('estudos.js')
assert '</script' not in js.lower() and '</style' not in css.lower()
MONTA=r'''
(function(){
"use strict";
var ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20M9 8h7M9 11.5h5"/></svg>';
var mainEl=document.querySelector("main"); if(!mainEl) return;
var app=document.getElementById("view-estudos");
if(!app){ app=document.createElement("div"); app.className="page"; app.id="view-estudos"; app.hidden=true; app.innerHTML='<div id="es-view"></div>'; mainEl.appendChild(app); }
try{ PAGES.estudos="Estudos"; VIEWS.estudos="view-estudos"; }catch(e){}
var nav=document.getElementById("nav");
if(nav&&!nav.querySelector('[data-page="estudos"]')){
  var a=document.createElement("a"); a.href="#estudos"; a.dataset.page="estudos"; a.innerHTML=ICON+"Estudos";
  var ref=nav.querySelector('a[data-page="estagio"]');
  if(ref) ref.before(a); else nav.appendChild(a);
}
/* o Painel reordena o menu pela ordem salva (Organizar abas) e não conhece Estudos: mantém a aba logo abaixo do grupo Faculdade */
function posicionar(){ try{
  var el=nav&&nav.querySelector('a[data-page="estudos"]'), fac=nav&&nav.querySelector('a[data-page="faculdade"]'); if(!el||!fac) return;
  var last=fac, n=fac.nextElementSibling;
  while(n&&(n.dataset.parent==="faculdade"||n===el)){ if(n!==el) last=n; n=n.nextElementSibling; }
  if(last.nextElementSibling!==el) last.after(el);
}catch(e){} }
if(nav){ posicionar(); new MutationObserver(posicionar).observe(nav,{childList:true}); }
var montado=false;
function eh(){ return location.hash.replace(/^#/,"")==="estudos"; }
function aplicar(){
  if(!eh()) return;
  document.querySelectorAll("main > .page").forEach(function(v){ v.hidden=(v.id!=="view-estudos"); });
  document.querySelectorAll("#nav a").forEach(function(x){ if(x.dataset.page==="estudos") x.setAttribute("aria-current","page"); else x.removeAttribute("aria-current"); });
  app.hidden=false;
  if(!montado){ montado=true; window.ESTUDOS.montar(document.getElementById("es-view")); } else window.ESTUDOS.mostrou();
}
addEventListener("hashchange",function(){ if(eh()){ aplicar(); window.scrollTo(0,0); } else { app.hidden=true; if(montado) window.ESTUDOS.escondeu(); } });
setTimeout(aplicar,0);
/* o cronômetro continua valendo em outras páginas do Painel: monta em segundo plano para mostrar o mini cronômetro */
setTimeout(function(){ if(!montado){ montado=true; window.ESTUDOS.montar(document.getElementById("es-view")); } },1500);
})();
'''
out='<!--ESTUDOS:INICIO-->\n<style id="es-style">\n'+css+'\n</style>\n<script>\n'+js+'\n</script>\n<script>'+MONTA+'</script>\n<!--ESTUDOS:FIM-->\n'
open(os.path.join(D,'bloco.html'),'w',encoding='utf-8').write(out)
print(len(out))
