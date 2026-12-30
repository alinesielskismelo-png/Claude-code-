/* Monta o bloco da Pesquisa comprimido (o Painel tem limite de 5 MB por versão).
   Fica no lugar do <style id="pz-style"> e do <script> da Pesquisa; dados.js, imagens e desenhos não mudam.
   PZPUB.monta(codigoNoAr, antigos, novos, particulares) devolve o Painel inteiro com o bloco novo.
   antigos/novos: {'pesquisa.css','leitor.css','pesquisa.js','logos.js','leitor.js'}; particulares: texto a entrar antes de pesquisa.js.
   Se o bloco no ar já for comprimido, antigos não é usado. */
(function(g){
var I='<!--PESQUISA2:INICIO-->',F='<!--PESQUISA2:FIM-->',CORTE='\n/*PZ-CORTE*/\n';
function um(t,p,n){var i=t.indexOf(p);if(i<0||t.indexOf(p,i+1)>=0)throw new Error('Não aparece uma vez só: '+n);return i}
function b64(u){var s='',i;for(i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}
function comp(t){return new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer().then(function(a){return b64(new Uint8Array(a))})}
function desc(b){return new Response(new Blob([Uint8Array.from(atob(b),function(c){return c.charCodeAt(0)})]).stream().pipeThrough(new DecompressionStream('gzip'))).text()}
/* o que roda no Painel: esconde o conteúdo antigo da aba, abre o pacote e monta a página */
function carga(){
var v=document.getElementById("view-pesquisa");if(!v)return;
Array.prototype.forEach.call(v.children,function(n){n.style.display="none"});
var n=document.createElement("div");n.id="pz";v.appendChild(n);
var antigo=window.renderPesquisa;
window.renderPesquisa=function(){try{if(antigo)antigo.apply(this,arguments)}catch(e){}if(window.PESQUISA2)window.PESQUISA2.desenhar()};
var b=document.getElementById("pz-gz").textContent.trim();
new Response(new Blob([Uint8Array.from(atob(b),function(c){return c.charCodeAt(0)})]).stream().pipeThrough(new DecompressionStream("gzip"))).text().then(function(t){
var i=t.indexOf("\n/*PZ-CORTE*/\n"),s=document.createElement("script");document.getElementById("pz-style").textContent=t.slice(0,i);s.textContent=t.slice(i+14);document.body.appendChild(s);s.remove();
if(!window.PESQUISA2)throw new Error("pacote");window.PESQUISA2.montar(n)}).catch(function(e){console.error(e);if(!n.firstChild)n.textContent="Não consegui abrir a Pesquisa. Recarregue a página."});
}
function monta(code,ant,nov,part){
 var a=um(code,I,'início do bloco'),z=um(code,F,'fim do bloco'),b=code.slice(a,z+F.length),L=['leitor.css','leitor.js'],fx='';
 var js=function(p){return p+(part?part+'\n':'')+nov['pesquisa.js']+'\n'+nov['logos.js']+'\n'+nov['leitor.js']},css=nov['pesquisa.css']+'\n'+nov['leitor.css'];
 var s0=um(b,'<style id="pz-style">','estilo')+21,s1=b.indexOf('</style>',s0),est=b.slice(s0,s1),j0,j1,m0,m1;
 if(b.indexOf('id="pz-gz"')<0){
  ['pesquisa.css','leitor.css'].forEach(function(k){um(b,ant[k],k);est=est.replace(ant[k],function(){return ''})});if(est.trim())throw new Error('Sobrou estilo: '+est.trim().slice(0,80));
  um(b,ant['pesquisa.js'],'pesquisa.js');var p=b.indexOf(ant['pesquisa.js']);j0=b.lastIndexOf('<script>',p);j1=b.indexOf('</script>',p)+9;fx=b.slice(j0+8,j1-9);
  ['pesquisa.js','logos.js','leitor.js'].forEach(function(k){um(b,ant[k],k);if(fx.indexOf(ant[k])<0)throw new Error('Fora do lugar: '+k);fx=fx.replace(ant[k],function(){return ''})});fx=fx.trim()+'\n';
  m0=b.lastIndexOf('<script>',um(b,'window.PESQUISA2.montar(n);','montagem'));m1=b.indexOf('</script>',m0)+9;if(m0<j1)throw new Error('Montagem fora do lugar');
  return fim(css+CORTE+js(fx),function(g){return b.slice(0,s0)+b.slice(s1,j0)+g+b.slice(j1,m0)+'<script>\n('+carga+')();\n</script>'+b.slice(m1)},fx)}
 var q0=um(b,'<script type="text/plain" id="pz-gz">','pacote'),q1=b.indexOf('</script>',q0)+9;
 return fim(css+CORTE+js(''),function(g){return b.slice(0,q0)+g+b.slice(q1)},'');
 function fim(txt,f,fx){return comp(txt).then(function(g){return desc(g).then(function(v){if(v!==txt)throw new Error('O pacote não voltou igual');var nb=f('<script type="text/plain" id="pz-gz">'+g+'</script>');return{code:code.slice(0,a)+nb+code.slice(z+F.length),bloco:nb,velho:b,texto:txt,fixo:fx}})})}
}
g.PZPUB={monta:monta,comp:comp,desc:desc};
})(typeof window==='undefined'?globalThis:window);
