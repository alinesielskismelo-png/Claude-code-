/* Arrasto de seleção em PDF: sempre preso à linha de texto mais próxima, sem saltar no espaço entre linhas */
var AR;
function linhas(p){var b=p.el.getBoundingClientRect(),k=AR.k[p.i];if(k&&k.w===b.width&&k.l.length)return{b:b,l:k.l};var l=[];p.tx.querySelectorAll('span').forEach(function(s){var n=s.firstChild;if(!n||n.nodeType!==3||!n.data.trim())return;var r=s.getBoundingClientRect();if(r.width<1||r.height<2)return;l.push({n:n,x:r.left-b.left,y:r.top-b.top,X:r.right-b.left,Y:r.bottom-b.top})});AR.k[p.i]={w:b.width,l:l};return{b:b,l:l}}
function ponto(x,y){var m=1e9,g=null;L.P.forEach(function(p){if(!p.vis||p.html)return;var b=p.el.getBoundingClientRect(),d=Math.max(b.top-y,y-b.bottom,0);if(d<m&&linhas(p).l.length){m=d;g=p}});if(!g)return null;
 var q=linhas(g),px=x-q.b.left,py=y-q.b.top,N=null,nd=1e9,A=null,ad=1e9,V=null,vd=1e9;
 q.l.forEach(function(s){var dx=Math.max(s.x-px,px-s.X,0),dy=Math.max(s.y-py,py-s.Y,0);if(!dx&&dy<nd){nd=dy;N=s}if(dy*3+dx<vd){vd=dy*3+dx;V=s}});
 if(!N||nd)q.l.forEach(function(s){if(py<s.y||py>s.Y||(N&&(s.X<N.x||s.x>N.X)))return;var dx=Math.max(s.x-px,px-s.X,0);if(dx<ad){ad=dx;A=s}});
 var s=N&&!nd?N:A||N||V;if(!s)return null;var n=s.n,T=n.data.length;if(px<=s.x)return[n,0];if(px>=s.X)return[n,T];
 var a=0,z=T,r=document.createRange(),X=x;while(a<z){var c=(a+z)>>1;r.setStart(n,c);r.setEnd(n,c+1);var w=r.getBoundingClientRect();if(w.left+w.width/2<X)a=c+1;else z=c}return[n,a]}
function estica(){if(!AR||!L||!AR.a)return;var f=ponto(AR.x,AR.y);if(f&&f[0].isConnected&&AR.a[0].isConnected)getSelection().setBaseAndExtent(AR.a[0],AR.a[1],f[0],f[1])}
function anda(){if(!AR||!L||!box)return;var m=box.querySelector('.tl-m'),b=m.getBoundingClientRect(),v=AR.y>b.bottom-26?Math.min(18,(AR.y-b.bottom+26)/2+3):AR.y<b.top+26?-Math.min(18,(b.top+26-AR.y)/2+3):0;if(v&&AR.on){var t=m.scrollTop;m.scrollTop+=v;if(m.scrollTop!==t)estica()}AR.f=requestAnimationFrame(anda)}
function largaAr(){if(AR)cancelAnimationFrame(AR.f);AR=null}
document.addEventListener('mousedown',function(e){largaAr();if(!L||!L.pronto||L.edt||e.button||e.detail>1||e.shiftKey||['sel','hl','ul','st'].indexOf(L.fe)<0)return;var g=e.target.closest&&e.target.closest('.tl-pg');if(!g||!box.contains(g)||e.target.closest('.tl-hh,.tl-tx.w,button,a,input,textarea'))return;AR={k:{},x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY};AR.a=ponto(AR.x,AR.y);if(!AR.a){AR=null;return}e.preventDefault();var f=document.activeElement;if(f&&f!==document.body&&f.blur&&/INPUT|TEXTAREA|SELECT/.test(f.nodeName))f.blur();getSelection().removeAllRanges();AR.f=requestAnimationFrame(anda)},true);
document.addEventListener('mousemove',function(e){if(!AR)return;if(!(e.buttons&1)){largaAr();return}AR.x=e.clientX;AR.y=e.clientY;if(!AR.on&&Math.abs(AR.x-AR.x0)+Math.abs(AR.y-AR.y0)<4)return;AR.on=1;estica()},true);
document.addEventListener('mouseup',function(e){if(AR&&AR.on){AR.x=e.clientX;AR.y=e.clientY;estica()}largaAr()},true);
