/* Prévia segura, numa aba /teste do site: abre uma cópia do Painel no ar com pesquisa.css e pesquisa.js de outro commit.
   Nada é gravado: as gravações da cópia são recusadas. PREVIA(novo, antigo) deixa em window.NOVO o código pronto para publicar. */
window.PREVIA=async function(N,A,semCopia){
 var ID='83e308e8-60d2-4734-a853-4109091b4da8',R='https://raw.githubusercontent.com/alinesielskismelo-png/claude-code-/',P='paineis/pesquisa/';
 var G=async function(r,p){var x=await fetch(R+r+'/'+p,{cache:'no-store'});if(!x.ok)throw new Error(p+' '+x.status);return x.text()};
 var f=await Promise.all([G(A,P+'pesquisa.css'),G(N,P+'pesquisa.css'),G(A,P+'pesquisa.js'),G(N,P+'pesquisa.js'),G(N,P+'publica.js'),G('claude/project-thread-79uifr','lib/runner/shim.ts')]);
 if(!window.PZPUB)(0,eval)(f[4]);
 var J=await(await fetch('/api/artifacts/'+ID,{cache:'no-store'})).json(),m=J.code.match(/(<script type="text\/plain" id="pz-gz">)([\s\S]*?)(<\/script>)/),t=await PZPUB.desc(m[2].trim());
 [[0,1],[2,3]].forEach(function(k){if(t.split(f[k[0]]).length!==2)throw new Error('O arquivo antigo não aparece uma vez só');t=t.split(f[k[0]]).join(f[k[1]])});
 new Function(t.split('\n/*PZ-CORTE*/\n')[1]);
 var g=await PZPUB.comp(t);if(await PZPUB.desc(g)!==t)throw new Error('O pacote não voltou igual');
 var i=J.code.indexOf(m[0]),code=J.code.slice(0,i)+m[1]+g+m[3]+J.code.slice(i+m[0].length);
 window.NOVO={v:J.version.number,code:code,N:N};if(semCopia)return{v:J.version.number,bytes:new Blob([code]).size};
 var kv=(await(await fetch('/api/artifacts/'+ID+'/kv',{cache:'no-store'})).json()).kv;
 var s=f[5],a=s.indexOf('String.raw`')+11,h=code.match(/<head(\s[^>]*)?>/i),at=h.index+h[0].length,html=code.slice(0,at)+'<script>'+s.slice(a,s.lastIndexOf('`'))+'<\/script>'+code.slice(at);
 document.body.innerHTML='';document.body.style.margin='0';
 var q=document.createElement('iframe');q.setAttribute('sandbox','allow-scripts');q.style.cssText='position:fixed;left:0;top:0;border:0;background:#fff;width:100vw;height:100vh';
 q.srcdoc="<!doctype html><script>addEventListener('message',function g(e){if(!e.data||!e.data.html)return;removeEventListener('message',g);window.__ART_BOOT={kv:e.data.kv,port:e.ports[0]};document.open();document.write(e.data.html);document.close()})<\/script>";
 q.onload=function(){q.onload=null;var c=new MessageChannel();c.port1.onmessage=function(e){var m=e.data||{};if(m.type!=='rpc')return;c.port1.postMessage(m.method==='site:menu'?{type:'rpc:result',id:m.id,result:{versao:J.version.number}}:{type:'rpc:result',id:m.id,error:{code:'not_granted',message:'prévia'}})};q.contentWindow.postMessage({html:html,kv:kv},'*',[c.port2])};
 document.body.appendChild(q);return{v:J.version.number,bytes:new Blob([code]).size}};
