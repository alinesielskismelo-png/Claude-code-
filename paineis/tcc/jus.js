/* texto corrido sempre justificado, sem buracos: as palavras longas ganham pontos de divisão por sílaba só na tela (nunca no que fica guardado, copiado ou baixado) */
(function(){"use strict";
var V='aeiouáéíóúâêôãõàüy',R=new RegExp('(['+V+'])([^'+V+'\u00AD]+)(?=['+V+'])','gi'),
 FORA='[contenteditable],.tg-pa,.tm-p,.tr-pg,svg,script,style,option,h1,h2,h3,h4,h5,h6,b,strong,button.wx-bt,.wx-tg,[data-nj]',
 BL={block:1,'list-item':1,'flow-root':1,'-webkit-box':1,grid:1,flex:1},MIN=60;
function sil(w){return w.length<5?w:w.replace(R,function(x,v,c,i){var k=/([bcdfgkptv][lr]|[cln]h|[qg]u)$/i.test(c)?c.length-2:c.length-1,j=i+1+k;return j<2||w.length-j<3?x:v+c.slice(0,k)+'\u00AD'+c.slice(k)})}
function div(t){return t.replace(/https?:\S+|[A-Za-zÀ-ÿ\u00AD]+/g,function(w){return /^https?:|\u00AD/.test(w)||/^[A-ZÀ-Þ]{2,}$/.test(w)?w:sil(w)})}
function passa(raiz){var w=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT),n,l=[],vis=new Set();
 while(n=w.nextNode()){if(n.data.length<12)continue;var e=n.parentElement;while(e&&e!==raiz&&!BL[getComputedStyle(e).display])e=e.parentElement;if(!e||vis.has(e))continue;vis.add(e);if(e.closest(FORA)||e.textContent.trim().length<MIN)continue;var cs=getComputedStyle(e);if(cs.textAlign==='center'||cs.whiteSpace==='nowrap'||cs.textAlign==='right')continue;var f=parseFloat(cs.fontSize);if(!e.clientWidth||e.clientWidth/f<11||f>=22)continue;l.push(e)}
 l.forEach(function(e){e.classList.add('tj-j');var q=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),x;while(x=q.nextNode()){if(x.parentElement.closest('svg,textarea,[contenteditable]'))continue;var d=div(x.data);if(d!==x.data)x.data=d}
  /* a última palavra não se divide, para o parágrafo não terminar num pedaço de palavra */
  var z=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),u=null;while(x=z.nextNode())if(x.data.trim())u=x;if(u){var c=u.data.replace(/\S+\s*$/,function(w){return w.replace(/\u00AD/g,'')});if(c!==u.data)u.data=c}});
 function abre(e){var m=buraco(e);return m[0]>(m[1]>3?1.3:.95)?m[0]:0}
 /* abriu vão: tenta sem dividir as palavras de cinco letras e fica com o melhor dos dois; só solta a justificação se o vão ainda for grande */
 l.map(function(e){return[e,abre(e)]}).filter(function(x){return x[1]}).forEach(function(x){var e=x[0],q=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),n,v=[];while(n=q.nextNode()){var d=n.data.replace(/[A-Za-zÀ-ÿ\u00AD]+/g,function(w){var c=w.replace(/\u00AD/g,'');return c.length===5?c:w});if(d!==n.data){v.push([n,n.data]);n.data=d}}
  var g=buraco(e);if(g[0]>=x[1])v.forEach(function(y){y[0].data=y[1]});if(Math.min(g[0],x[1])>(g[1]>3?1.9:.95))e.classList.remove('tj-j')})}
/* maior vão entre duas palavras (em letras) e quantas linhas: texto curto que abriria buraco fica como estava */
function buraco(e){var f=parseFloat(getComputedStyle(e).fontSize),w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),r=document.createRange(),n,a=null,g=0,ln={},t=0;while(n=w.nextNode()){var re=/[^\s\u00AD]+/g,m;while((m=re.exec(n.data))&&t++<160){r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);var q=r.getClientRects(),i=q[0],z=q[q.length-1];if(!i)continue;ln[Math.round(i.top)]=1;if(a&&Math.abs(a.top-i.top)<4)g=Math.max(g,(i.left-a.right)/f);a=z}}return[g,Object.keys(ln).length]}
var fila=new Set(),ag=0;
function roda(){ag=0;if(ob)ob.disconnect();fila.forEach(function(r){if(r.isConnected)try{passa(r)}catch(e){}});fila.clear();liga()}
function vale(x){return x&&x.closest&&(x.closest('.tz')||x.closest('.tr-dl,#tb-dl,#tr-fb'))&&!x.closest('[contenteditable],.tg-pa')}
var ob=window.MutationObserver&&new MutationObserver(function(ms){var a=false;ms.forEach(function(m){var x=m.target.nodeType===1?m.target:m.target.parentElement;if(vale(x)){fila.add(x);a=true}});if(a&&!ag){ag=1;Promise.resolve().then(roda)}});
function liga(){ob&&ob.observe(document.body,{childList:true,subtree:true})}
/* o que ela copia sai sem os pontos de divisão */
document.addEventListener('copy',function(e){if(e.defaultPrevented)return;var s=getSelection(),n=s&&s.rangeCount&&s.anchorNode,p=n&&(n.nodeType===1?n:n.parentElement);if(!p||!p.closest('.tz')||String(s).indexOf('\u00AD')<0)return;var d=document.createElement('div');d.appendChild(s.getRangeAt(0).cloneContents());e.clipboardData.setData('text/plain',String(s).replace(/\u00AD/g,''));e.clipboardData.setData('text/html',d.innerHTML.replace(/\u00AD/g,''));e.preventDefault()});
if(document.body){[].forEach.call(document.querySelectorAll('.tz'),function(x){fila.add(x)});roda()}else document.addEventListener('DOMContentLoaded',liga);
window.TCC_JUS={sil:sil,div:div,passa:passa};
})();
