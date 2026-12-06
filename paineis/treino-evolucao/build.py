import json,re
H=open('/tmp/claude-0/hub/v8full.html').read()
SHIM = r'''<script>
/* ponte: o Hub embutido usa o banco do Painel (docs treino/*); se não houver, guarda só neste navegador */
(function(){
var MAP={"hub/dev":"treino/dev","hub/saude":"treino/saude"};
function map(p){return MAP[p]||("treino/x-"+String(p).replace(/[^a-z0-9]/gi,"-"));}
var real=null; try{ real=window.parent&&window.parent!==window?window.parent.claude:null; }catch(e){}
var LS="painel:treino:local:";
function localDb(){
  var subs={};
  function ld(p){try{return JSON.parse(localStorage.getItem(LS+p)||"null");}catch(e){return null;}}
  function snap(p){var d=ld(p);return {exists:!!d,data:function(){return d||{};},metadata:{fromCache:false}};}
  return {doc:function(p){p=map(p);return {
    get:function(){return Promise.resolve(snap(p));},
    set:function(b){try{localStorage.setItem(LS+p,JSON.stringify(b));}catch(e){} return Promise.resolve();},
    delete:function(){try{localStorage.removeItem(LS+p);}catch(e){} return Promise.resolve();},
    onSnapshot:function(cb){setTimeout(function(){cb(snap(p));},0);return function(){};}
  };}};
}
window.__treinoLocal=false;
try{var __s=(window.name||"").replace(/^treino:/,"");if(/^(dev|saude)/.test(__s)){window.__tv=__s;}}catch(e){}
window.claude={use:function(n){
  if(n!=="db") return Promise.reject(new Error("indisponivel"));
  if(real&&typeof real.use==="function"){
    return real.use("db").then(function(db){ return {doc:function(p){return db.doc(map(p));}}; }).catch(function(){ window.__treinoLocal=true; return localDb(); });
  }
  window.__treinoLocal=true; return Promise.resolve(localDb());
}};
/* só Desenvolvimento e Saúde: qualquer outro destino volta ao início da aba */
addEventListener("hashchange",function(){var h=location.hash.replace(/^#/,"");if(/^(dev|saude)/.test(h)) window.__tv=h; try{parent.postMessage({treino:"hash",h:h},"*");}catch(e){}});
/* avisa a altura para a moldura do Painel */
function altura(){try{var h=Math.max(document.documentElement.scrollHeight,document.body.scrollHeight);parent.postMessage({treino:"h",v:h},"*");}catch(e){}}
addEventListener("load",function(){altura();try{new ResizeObserver(altura).observe(document.body);}catch(e){setInterval(altura,800);}});
})();
</script>'''
CSS = '''<style>
.top{display:none!important}
html,body{background:transparent!important;min-height:0!important}
body{padding:0!important}
main{padding:6px 2px 24px!important;max-width:none!important;margin:0!important}
.sd-tabs-wrap,.seg{max-width:100%}
</style>'''
H = H.replace('function vista(){ const h=location.hash.replace(/^#/,""); return VIEWS.includes(h)?h:"inicio"; }','function vista(){ let h=location.hash.replace(/^#/,""); if(!/^(dev|saude)/.test(h)||!VIEWS.includes(h)) h=window.__tv||"saude-programa"; window.__tv=h; return h; }',1)
doc = H.replace('<head>', '<head>'+SHIM, 1).replace('</head>', CSS+'</head>', 1)
# comeca na aba escolhida
doc = doc.replace('<main id="app"></main>','<main id="app"></main>',1)
src = json.dumps(doc, ensure_ascii=False).replace('<','\\u003c').replace('\u2028','\\u2028').replace('\u2029','\\u2029')
tpl = open('painel-bloco.tpl.html').read()
out = tpl.replace('/*__SRC__*/""', src)
open('bloco.html','w').write(out)
print(len(out))
