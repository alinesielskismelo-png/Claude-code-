"""Remendos do bloco TREINO (o iframe srcdoc tem origem própria no site, então o Hub embutido não alcança o pai direto).
Gera remendos.json: lista de [trecho antigo, trecho novo]; cada antigo tem de existir UMA vez no código no ar."""
import json,os,sys
D=os.path.dirname(os.path.abspath(__file__))
esc=lambda s:json.dumps(s,ensure_ascii=False)[1:-1].replace("<","\\u003c")
P=[]
# --- lado do Painel
P.append(['if(forcar){ try{ frame.contentWindow.location.hash="#"+h; }catch(e){} }','if(forcar){ try{ frame.contentWindow.postMessage({treinoP:"ir",h:h},"*"); }catch(e){} }'])
P.append(['  if(e.data.treino==="hash") marcar(e.data.h||"");','''  if(e.data.treino==="hash") marcar(e.data.h||"");
  if(e.data.treino==="local"){ var av=document.getElementById("trAviso"); if(av) av.hidden=false; }
  if(e.data.treino==="db"){
    var q=e.data, resp=function(o){ o.id=q.id; try{ frame.contentWindow.postMessage(o,"*"); }catch(x){} };
    var falha=function(x){ resp({treinoP:"res",erro:String(x&&x.message||x||"erro"),cod:x&&x.code||""}); };
    var foto=function(s){ return {exists:!!s.exists,data:s.exists?s.data():null,fc:!!(s.metadata&&s.metadata.fromCache)}; };
    if(!window.claude||typeof window.claude.use!=="function"){ falha("sem banco"); return; }
    window.claude.use("db").then(function(db){
      if(q.op==="oi"){ resp({treinoP:"res"}); return; }
      if(!/^treino\\/[a-z0-9-]+$/i.test(q.p||"")) throw new Error("caminho");
      var r=db.doc(q.p);
      if(q.op==="ouvir"){ r.onSnapshot(function(s){ resp({treinoP:"foto",foto:foto(s)}); },falha); return; }
      return (q.op==="get"?r.get():q.op==="set"?r.set(q.b):q.op==="del"?r.delete():Promise.reject(new Error("op"))).then(function(s){ resp({treinoP:"res",foto:q.op==="get"?foto(s):null}); });
    }).catch(falha);
  }'''])
# --- lado do Hub embutido (dentro da string SRC)
def dentro(a,b): P.append([esc(a),esc(b)])
dentro('var real=null; try{ real=window.parent&&window.parent!==window?window.parent.claude:null; }catch(e){}','''var real=null; try{ real=window.parent&&window.parent!==window?window.parent.claude:null; }catch(e){}
function ir(h){ h=String(h||"").replace(/^#/,""); if(!h) return; window.__tv=h; if(location.hash.length>1){ try{ location.hash=h; }catch(e){} } if(location.hash.replace(/^#/,"")!==h) window.dispatchEvent(new Event("hashchange")); }
document.addEventListener("click",function(e){ var a=e.target&&e.target.closest&&e.target.closest('a[href^="#"]'); if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey) return; e.preventDefault(); var h=a.getAttribute("href").slice(1); if(/^(dev|saude)/.test(h)) ir(h); else { var alvo=h&&document.getElementById(h); if(alvo) alvo.scrollIntoView({block:"start"}); } });
var pend={},ouve={},cont=0;
function foto(f){ f=f||{exists:false}; return {exists:!!f.exists,data:function(){return f.data||{};},metadata:{fromCache:!!f.fc}}; }
function pede(op,p,b){ return new Promise(function(ok,nao){ var id=++cont, t=setTimeout(function(){ delete pend[id]; nao(new Error("sem resposta")); },8000); pend[id]=function(d){ clearTimeout(t); delete pend[id]; if(d.erro){ var x=new Error(d.erro); x.code=d.cod; nao(x); } else ok(d.foto?foto(d.foto):undefined); }; parent.postMessage({treino:"db",id:id,op:op,p:p,b:b},"*"); }); }
addEventListener("message",function(e){ var d=e.data; if(e.source!==window.parent||!d||!d.treinoP) return; if(d.treinoP==="ir") ir(d.h); else if(d.treinoP==="res"&&pend[d.id]) pend[d.id](d); else if(d.treinoP==="foto"&&ouve[d.id]) ouve[d.id](foto(d.foto)); });
if(!real&&window.parent&&window.parent!==window) real={use:function(){ return pede("oi").then(function(){ return {doc:function(p){ return {
  get:function(){return pede("get",p);}, set:function(b){return pede("set",p,JSON.parse(JSON.stringify(b)));}, delete:function(){return pede("del",p);},
  onSnapshot:function(cb){ var id=++cont; ouve[id]=cb; parent.postMessage({treino:"db",id:id,op:"ouvir",p:p},"*"); return function(){ delete ouve[id]; }; } }; }}; }); }};''')
dentro('.catch(function(){ window.__treinoLocal=true; return localDb(); });','.catch(function(){ window.__treinoLocal=true; try{ parent.postMessage({treino:"local"},"*"); }catch(e){} return localDb(); });')
dentro('addEventListener("hashchange",function(){var h=location.hash.replace(/^#/,"");','addEventListener("hashchange",function(){var h=location.hash.replace(/^#/,"")||window.__tv||"";')
# "Começar meu programa", registrar peso e guardar suplemento eram engolidos por um tratador antigo
dentro('if(!form||!form.startsWith("sd-")) return;','if(!form||!form.startsWith("sd-")||["sd-prog","sd-sup","sd-peso"].includes(form)) return;')
# semana do ano igual à do resto do Painel (ISO)
dentro('sem=Math.ceil(((agora-ini)/864e5+ini.getUTCDay()+1)/7)','sem=(()=>{const t=new Date(Date.UTC(agora.getFullYear(),agora.getMonth(),agora.getDate()));t.setUTCDate(t.getUTCDate()+4-(t.getUTCDay()||7));return Math.ceil(((t-Date.UTC(t.getUTCFullYear(),0,1))/864e5+1)/7);})()')
# os 8 quadros de Saúde numa linha só (antes sobrava um sozinho embaixo)
dentro('.v7-acts a{flex-direction:column;justify-content:center;min-height:92px','@media (min-width:880px){.v7-acts.sd-tabs{grid-template-columns:repeat(8,minmax(0,1fr))}}\n@media (min-width:520px) and (max-width:879px){.v7-acts.sd-tabs{grid-template-columns:repeat(4,minmax(0,1fr))}}\n@media (min-width:880px){form.v5-cert-form{grid-template-columns:minmax(0,1fr) minmax(0,1fr) 150px auto auto!important}}\n@media (min-width:520px) and (max-width:879px){form.v5-cert-form{grid-template-columns:repeat(2,minmax(0,1fr))!important}}\n.v7-acts a{flex-direction:column;justify-content:center;min-height:92px')
if len(sys.argv)>1:
    s=open(sys.argv[1]).read()
    for a,b in P: print(s.count(a),a[:70])
    for a,b in P: s=s.replace(a,b)
    open(sys.argv[1]+".novo.html","w").write(s)
json.dump(P,open(os.path.join(D,"remendos.json"),"w"),ensure_ascii=False,indent=0)
