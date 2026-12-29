/* Bancada da página do TCC: roda em /teste, no site, já com a entrada feita.
   T.junta(fileId, sha) pega o Painel no ar, os dados dele e o pacote (gzip) no Drive.
   T.copia()            abre uma cópia do Painel com o TCC na moldura real; nada é gravado.
   T.ev(js)             roda um trecho dentro da cópia.
   T.dados()            grava o pacote nos dados do Painel (chaves novas).
   T.publica(msg)       salva a versão nova, a partir da que foi baixada. */
(function(){
var ID="83e308e8-60d2-4734-a853-4109091b4da8",RUN="https://sielskis-run.alinesielskismelo.workers.dev",sq=0,T=window.T={};
function gh(p,r){return fetch("https://api.github.com/repos/alinesielskismelo-png/Claude-code-/contents/"+p+"?ref="+r,{headers:{accept:"application/vnd.github.raw"},cache:"no-store"}).then(function(x){if(!x.ok)throw new Error(p+" "+x.status);return x.text()})}
function js(u,o){return fetch(u,Object.assign({cache:"no-store"},o)).then(async function(x){var c=await x.json().catch(function(){return{}});if(!x.ok){var e=new Error((c.error||"")+" ("+x.status+")");e.corpo=c;throw e}return c})}
async function sha(b){return[].map.call(new Uint8Array(await crypto.subtle.digest("SHA-256",b)),function(x){return x.toString(16).padStart(2,"0")}).join("")}
T.junta=async function(arq,S){
  var r=await Promise.all([js("/api/artifacts/"+ID),js("/api/artifacts/"+ID+"/kv"),gh("lib/runner/shim.ts","claude/project-thread-79uifr"),gh("paineis/tcc/carregador.html","claudinho/project-thread-n4e4zi"),js("/api/mcp",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({server:"Google Drive",tool:"download_file_content",args:{fileId:arq}})})]);
  var c=r[0].code,b=r[4].payload.content[0].resource.blob.replace(/\s/g,""),v=S.slice(0,10),n=Math.ceil(b.length/9e5),i,p;
  if(await sha(Uint8Array.from(atob(b),function(x){return x.charCodeAt(0)}))!==S)throw new Error("pacote diferente");
  T.ver=r[0].artifact.versionCount;T.antes=c;T.kv=r[1].kv||r[1];T.shim=r[2].slice(r[2].indexOf("String.raw`")+11,r[2].lastIndexOf("`"));
  T.pac={};for(i=0;i<n;i++)T.pac["db:tccpacote/"+v+"-"+(i+1)]={p:b.slice(i*9e5,(i+1)*9e5)};
  var car=r[3].replace("__V__",v).replace("__N__",n).replace("__SHA__",S),a=c.indexOf("<!--TCC:INICIO-->"),z=c.indexOf("<!--TCC:FIM-->");
  if(a>=0&&z>a)T.novo=c.slice(0,a)+car.trim()+c.slice(z+14);
  else{p=c.lastIndexOf("<!--MENUSITE:INICIO-->");if(p<0)p=c.lastIndexOf("</body>");T.novo=c.slice(0,p)+car+c.slice(p)}
  return{versao:T.ver,partes:n,bytes:new Blob([T.novo]).size,limite:5242880,menusite:T.novo.lastIndexOf("MENUSITE:INICIO")>T.novo.lastIndexOf("TCC:FIM")};
};
T.copia=function(w){
  document.body.innerHTML="";document.body.style.margin="0";
  var c=T.novo,h=c.match(/<head(\s[^>]*)?>/i),at=h?h.index+h[0].length:0,f=document.createElement("iframe");
  var espia="<script>window.__erros=[];addEventListener('error',function(e){__erros.push(String(e.message)+' '+e.lineno)});addEventListener('unhandledrejection',function(e){__erros.push('rej '+(e.reason&&(e.reason.code||e.reason.message)))});addEventListener('message',async function(e){if(!e.data||!e.data.__ev)return;var r;try{r=await (0,eval)('(async function(){'+e.data.__ev+'})()')}catch(x){r='ERRO '+x.message}parent.postMessage({__r:e.data.n,v:r},'*')})<\/script>";
  var html=c.slice(0,at)+espia+"<script>"+T.shim+"<\/script>"+c.slice(at);
  f.id="copia";f.setAttribute("sandbox","allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads");
  f.style.cssText="position:fixed;left:0;top:0;border:0;background:#fff;height:100vh;width:"+(w||"100vw");T.gravou=[];T.pedidos=[];
  addEventListener("message",function g(e){
    if(e.source!==f.contentWindow||!e.data||e.data.type!=="shell:ready")return;removeEventListener("message",g);
    var ch=new MessageChannel();
    ch.port1.onmessage=function(e){var m=e.data||{};if(m.type==="kv:set")T.gravou.push(m.key);if(m.type!=="rpc")return;T.pedidos.push(m.method);
      /* só leitura: a cópia pode listar e baixar do Drive de verdade */
      if(m.method==="mcp"&&/drive/i.test(m.args[0])&&/^(search_files|download_file_content)$/.test(m.args[1])){
        js("/api/mcp",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({server:m.args[0],tool:m.args[1],args:m.args[2]})}).then(function(r){ch.port1.postMessage(r.error?{type:"rpc:result",id:m.id,error:r.error}:{type:"rpc:result",id:m.id,result:{payload:r.payload}})},function(x){ch.port1.postMessage({type:"rpc:result",id:m.id,error:x.corpo&&x.corpo.error&&typeof x.corpo.error==="object"?x.corpo.error:{code:"error",message:x.message}})});return}
      ch.port1.postMessage(m.method==="site:menu"?{type:"rpc:result",id:m.id,result:{versao:T.ver}}:{type:"rpc:result",id:m.id,error:{code:"not_granted",message:"prévia"}})};
    f.contentWindow.postMessage({type:"load",html:html,kv:Object.assign({},T.kv,T.pac)},"*",[ch.port2]);
  });
  f.src=RUN+"/run/shell?v=2&parent="+encodeURIComponent(location.origin);document.body.appendChild(f);
};
T.ev=function(c,t){return new Promise(function(ok){var n=++sq;function g(e){if(e.data&&e.data.__r===n){removeEventListener("message",g);ok(e.data.v)}}addEventListener("message",g);document.getElementById("copia").contentWindow.postMessage({__ev:c,n:n},"*");setTimeout(function(){ok("tempo")},t||8000)})};
T.dados=async function(){for(var k in T.pac)await js("/api/artifacts/"+ID+"/kv",{method:"PUT",headers:{"content-type":"application/json"},body:JSON.stringify({key:k,value:T.pac[k]})});
  var d=await js("/api/artifacts/"+ID+"/kv");d=d.kv||d;return Object.keys(T.pac).map(function(k){return !!d[k]&&d[k].p===T.pac[k].p})};
T.publica=async function(msg){var r=await js("/api/artifacts/"+ID+"/versions",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({code:T.novo,base:T.ver,message:msg})});
  var a=await js("/api/artifacts/"+ID);return{numero:r.version.number,noAr:a.artifact.versionCount,igual:a.code===T.novo}};
})();
