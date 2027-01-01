/* Prévia segura: abre uma CÓPIA do Painel no ar com o bloco, na página /teste do site. Nada é gravado:
   a cópia roda isolada, as gravações são descartadas e os conectores ficam desligados. */
(async function(){
  var REF="claudinho/project-thread-dfizal", ID="83e308e8-60d2-4734-a853-4109091b4da8";
  var gh=function(p){return fetch("https://api.github.com/repos/alinesielskismelo-png/claude-code-/contents/"+p+"?ref="+REF,{headers:{accept:"application/vnd.github.raw"},cache:"no-store"}).then(function(r){if(!r.ok)throw new Error(p+" "+r.status);return r.text()})};
  var r=await Promise.all([gh("lib/runner/shim.ts"),gh("paineis/menu-site/bloco.html"),fetch("/api/artifacts/"+ID).then(function(x){return x.json()}),fetch("/api/artifacts/"+ID+"/kv").then(function(x){return x.json()})]);
  var ts=r[0],a=ts.indexOf("String.raw`")+11,shim=ts.slice(a,ts.lastIndexOf("`")),code=r[2].code,kv=r[3].kv||r[3];
  var I="<!--MENUSITE:INICIO-->",F="<!--MENUSITE:FIM-->",i=code.indexOf(I),j=code.indexOf(F);
  if(i>=0&&j>i)code=code.slice(0,i)+r[1].trim()+code.slice(j+F.length);
  else{i=code.lastIndexOf("</body>");code=code.slice(0,i)+r[1]+code.slice(i)}
  var h=code.match(/<head(\s[^>]*)?>/i),at=h?h.index+h[0].length:0;
  var html=code.slice(0,at)+"<script>"+shim+"<\/script>"+code.slice(at);
  document.body.innerHTML="";document.body.style.margin="0";
  var f=document.createElement("iframe");f.id="copia";f.setAttribute("sandbox","allow-scripts");
  f.style.cssText="position:fixed;left:0;top:0;border:0;background:#fff;width:100vw;height:100vh";
  f.srcdoc="<!doctype html><script>addEventListener('message',function g(e){if(!e.data||!e.data.html)return;removeEventListener('message',g);window.__ART_BOOT={kv:e.data.kv,port:e.ports[0]};document.open();document.write(e.data.html);document.close()})<\/script>";
  f.onload=function(){f.onload=null;var ch=new MessageChannel();window.__pedidos=[];
    ch.port1.onmessage=function(e){var m=e.data||{};if(m.type!=="rpc")return;
      if(m.method==="site:menu")ch.port1.postMessage({type:"rpc:result",id:m.id,result:{versao:r[2].artifact.versionCount}});
      else if(m.method==="site:abrir"){window.__pedidos.push(m.args[0]);ch.port1.postMessage({type:"rpc:result",id:m.id,result:true})}
      else if(m.method==="site:sair"){window.__pedidos.push("sair");setTimeout(function(){ch.port1.postMessage({type:"rpc:result",id:m.id,error:{code:"server_unavailable",message:"prévia"}})},window.__demora||4000)}
      else ch.port1.postMessage({type:"rpc:result",id:m.id,error:{code:"not_granted",message:"prévia"}})};
    f.contentWindow.postMessage({html:html,kv:kv},"*",[ch.port2])};
  document.body.appendChild(f);
})();
