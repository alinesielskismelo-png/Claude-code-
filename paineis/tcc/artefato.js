/* Artefato do TCC: Folha, Proposta, Mapa e Leitura, cada um com o seu próprio visual e código, lado a lado em abas.
   As páginas vêm prontas em window.TC_ORI (arquivo particular). Aqui ficam só a moldura, a gravação e as ligações entre elas.
   Funciona dentro do Painel (com window.TCC) e sozinho (window.TCC_SO). */
(function(){
"use strict";
var O=window.TC_ORI,N=window.TC_UNI,T=window.TCC||null,SO=!!window.TCC_SO,D=document;
var ABAS=[['folha','Folha'],['proposta','Proposta'],['mapa','Mapa'],['leitura','Versão única']];
var DE={x1:'Avaliação da V11',x2:'Atividade da hipótese',x3:'Parecer da V10',rev:'Revisão do texto'};
var NV={ok:'Já está na V11',parte:'Em parte na V11',nao:'Fora da V11'};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function copia(o){return JSON.parse(JSON.stringify(o))}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null}

/* ---------- gravação: cada coleção tem a base (texto da V11, fontes) e, por cima, só o que a pessoa mudou ---------- */
var C={},DB=null,LIM={historico:8,versoes:8};
function cole(n){if(C[n])return C[n];var c=C[n]={n:n,base:{},ov:{s:{},x:{}},q:0,ls:[],sujo:false,leu:false};(O.seed[n]||[]).forEach(function(d){c.base[d.id]=d});
 try{var g=JSON.parse(ls('painel:tccart:'+n)||'null');if(g&&g.ov){c.ov=g.ov;c.q=g.q||0}}catch(e){}
 if(DB)escuta(c);return c}
function docs(c){var r=[],k;for(k in c.base)if(!c.ov.x[k]&&!c.ov.s[k])r.push(c.base[k]);for(k in c.ov.s)r.push(Object.assign({id:k},c.ov.s[k]));return r}
function umDoc(c,i){return c.ov.s[i]||(!c.ov.x[i]&&c.base[i])||null}
function avisa(c){c.ls.forEach(function(f){f()})}
function mudou(c){c.sujo=true;c.q=Date.now();var l=LIM[c.n],ks=Object.keys(c.ov.s);if(l&&ks.length>l)ks.sort(function(a,b){return (c.ov.s[a].em||0)-(c.ov.s[b].em||0)}).slice(0,ks.length-l).forEach(function(k){delete c.ov.s[k]});
 ls('painel:tccart:'+c.n,JSON.stringify({ov:c.ov,q:c.q}));clearTimeout(c.t);c.t=setTimeout(function(){manda(c)},500);clearTimeout(c.a);c.a=setTimeout(function(){avisa(c)},0)}
function manda(c){if(!DB||!c.leu||!c.sujo)return;c.sujo=false;Promise.resolve(DB.doc('tccart/'+c.n).set({quando:c.q,dados:JSON.stringify(c.ov)})).catch(function(){c.sujo=true;clearTimeout(c.t);c.t=setTimeout(function(){manda(c)},8000)})}
function escuta(c){if(c.on)return;c.on=1;try{DB.doc('tccart/'+c.n).onSnapshot(function(d){var v=d&&(typeof d.exists==='function'?d.exists():d.exists)!==false&&d.data&&d.data(),o=null;if(!v&&d&&d.metadata&&d.metadata.fromCache)return;try{o=v&&v.dados?JSON.parse(v.dados):null}catch(e){}
 var pri=!c.leu;c.leu=true;if(!o){if(c.q){c.sujo=true;manda(c)}return}
 if((v.quando||0)>c.q){if(pri&&c.sujo){var s=Object.assign({},o.s,c.ov.s),x=Object.assign({},o.x,c.ov.x);for(var k in c.ov.s)delete x[k];for(k in c.ov.x)delete s[k];c.ov={s:s,x:x};mudou(c);return}
  c.ov=o;c.q=v.quando;c.sujo=false;ls('painel:tccart:'+c.n,JSON.stringify({ov:c.ov,q:c.q}));avisa(c)}
 else if((v.quando||0)<c.q){c.sujo=true;manda(c)}},function(){c.on=0})}catch(e){c.on=0}}
if(window.claude&&window.claude.use)Promise.resolve().then(function(){return window.claude.use('db')}).then(function(x){if(!x)return;DB=x;Object.keys(C).forEach(function(k){escuta(C[k])})}).catch(function(){});
addEventListener('pagehide',function(){Object.keys(C).forEach(function(k){manda(C[k])})});
function foto(d){return{id:d.id,data:function(){var o=copia(d);delete o.id;return o}}}
function consulta(n,f){return{orderBy:function(g){return consulta(n,g)},onSnapshot:function(cb){var c=cole(n);function v(){var l=docs(c);if(f)l.sort(function(a,b){return (a[f]||0)-(b[f]||0)});cb({docs:l.map(foto)})}c.ls.push(v);v();return function(){c.ls=c.ls.filter(function(x){return x!==v})}},
 add:function(d){var i='n'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);return consulta(n).doc(i).set(d).then(function(){return{id:i}})},
 doc:function(i){return{set:function(d){var c=cole(n);d=copia(d);delete d.id;c.ov.s[i]=d;delete c.ov.x[i];mudou(c);return Promise.resolve()},update:function(d){var c=cole(n),a=umDoc(c,i);if(!a)return Promise.reject(new Error('este item não existe mais'));return this.set(Object.assign({},a,d))},delete:function(){var c=cole(n);delete c.ov.s[i];if(c.base[i])c.ov.x[i]=1;mudou(c);return Promise.resolve()}}}}}
var banco={collection:function(n){return consulta(n)}};

/* ---------- comentários de quem avaliou ---------- */
function cor(i){return i&&T&&T.correcoes?T.correcoes().find(function(c){return c.id===i}):null}
function sit(c){if(c.st==='merito')return 'merito';var m=(umDoc(cole('coments'),c.id)||{}).st,k=cor(c.co);if(!k)return m||c.st;return k.st===2?'ok':m&&m!=='ok'?m:c.st==='ok'?'falta':c.st}
function vC(c){return{id:c.id,de:DE[c.x],t:c.t,n:c.n,st:sit(c),b:c.b,x:c.x}}
function resolve(i){var c=N.c.find(function(c){return c.id===i}),ab=sit(c)!=='ok';banco.collection('coments').doc(i).set({st:ab?'ok':c.st==='ok'?'falta':c.st});if(c.co&&T&&T.mudaC)T.mudaC(c.co,{st:ab?2:0});setTimeout(function(){if(P.folha)P.folha.redesenha()},0)}

/* ---------- Claude: responde na própria página quando pode; quando não pode, o pedido vai e volta por copiar e colar ---------- */
var IA;function ia(){if(IA!==undefined)return Promise.resolve(IA);return Promise.resolve().then(function(){return window.claude&&window.claude.use?window.claude.use('sample'):null}).then(function(s){return IA=s&&s.json?s:null}).catch(function(){return IA=null})}
var fila=[],dj=null;
function mao(p,rot){return new Promise(function(ok,no){fila.push({p:p,rot:rot||'Pedido ao Claude',ok:ok,no:no});if(!dj)proximo()})}
function lerJ(t){var a=t.indexOf('{'),z=t.lastIndexOf('}');if(a<0||z<a)return null;t=t.slice(a,z+1);try{return JSON.parse(t)}catch(e){}try{return JSON.parse(t.replace(/[\u201c\u201d](?=\s*[:,}\]])|([{\[,:]\s*)[\u201c\u201d]/g,'$1"'))}catch(e){return null}}
function fecha(){if(dj){dj.close();dj.remove();dj=null}}
function proximo(){var x=fila[0];if(!x)return;dj=D.createElement('dialog');dj.className='mao';dj.setAttribute('aria-labelledby','mt');
 dj.innerHTML='<form method="dialog"><h2 id="mt">'+esc(x.rot)+'</h2><p>Aqui o Claude não responde sozinho. O pedido já está escrito, com o seu texto e as suas marcações.</p><ol><li><b>Copie o pedido</b><div class="ln"><button type="button" class="b1" data-m="cop">Copiar pedido</button><button type="button" data-m="ver" aria-expanded="false">Ver pedido</button></div><textarea class="pd" readonly hidden aria-label="Pedido"></textarea></li><li><b>Cole em uma conversa com o Claude</b><div class="ln"><a href="https://claude.ai/new" target="_blank" rel="noopener">Abrir o Claude</a></div></li><li><b>Traga a resposta inteira</b><textarea class="rs" rows="5" aria-label="Resposta do Claude" placeholder="Cole aqui o que o Claude respondeu"></textarea><p class="er" role="alert" hidden></p></li></ol><div class="ln fim"><button type="button" data-m="no">Cancelar</button><button type="button" class="b1" data-m="ok">Usar resposta</button></div></form>';
 raizC.appendChild(dj);var q=function(s){return dj.querySelector(s)};q('.pd').value=x.p;
 dj.addEventListener('cancel',function(e){e.preventDefault();cancela()});
 dj.addEventListener('click',function(e){var b=e.target.closest('[data-m]');if(!b)return;var m=b.dataset.m;
  if(m==='cop')texto(x.p).then(function(r){b.textContent=r?'Pedido copiado':'Selecione e copie abaixo';if(!r){q('.pd').hidden=false;q('.pd').select()}});
  if(m==='ver'){q('.pd').hidden=!q('.pd').hidden;b.setAttribute('aria-expanded',String(!q('.pd').hidden));b.textContent=q('.pd').hidden?'Ver pedido':'Esconder pedido'}
  if(m==='no')cancela();
  if(m==='ok'){var r=lerJ(q('.rs').value);if(!r){q('.er').hidden=false;q('.er').textContent=q('.rs').value.trim()?'Não consegui ler a resposta. Copie a mensagem inteira, do primeiro { ao último }.':'Cole a resposta do Claude antes de continuar.';q('.rs').focus();return}fecha();fila.shift();x.ok(r);setTimeout(function(){if(!dj)proximo()},30)}});
 dj.showModal()}
function cancela(){fecha();var l=fila;fila=[];l.forEach(function(x){x.no({code:'cancelado',message:'pedido cancelado'})})}
function texto(s){function v(){var a=D.createElement('textarea');a.value=s;a.style.cssText='position:fixed;opacity:0';(dj||D.body).appendChild(a);a.select();var r=false;try{r=D.execCommand('copy')}catch(e){}a.remove();return r}
 if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(s).then(function(){return true},v);return Promise.resolve(v())}

/* ---------- Proposta: os cartões de antes, a situação na V11, os textos novos, os comentários e as ideias ---------- */
function linhaV(p){return '<b>'+NV[p.st]+'.</b> '+esc(p.n)+(p.al?'<span>'+esc(p.al)+'</span>':'')}
var SUB={h:'A resposta provisória à pergunta central.',m:'Como a pesquisa será feita.',f:'Referências e acabamento.',c:'O que as avaliações da V11 e da V10 pediram e o que você decide sobre cada ponto.',v:'O que ainda falta conferir no texto.',d:'O que você escreveu no primeiro projeto e o que já entrou na V11.'};
function grupos(G){var g={},r;G.forEach(function(x){g[x.k]=x;x.items.forEach(function(i){var p=N.p[i.id];if(p){i.v=linhaV(p);i.b=(p.b||[])[0]}})});
 ['h','m','f'].forEach(function(k){g[k]={k:k,s:SUB[k],items:[]}});Object.keys(g).forEach(function(k){if(N.g[k]&&k!=='a')g[k].t=N.g[k]});
 N.pn.forEach(function(p){(g[p.g]||g.a).items.push({id:p.id,t:p.t,w:p.w,d:p.d,r:p.r||'',b:(p.b||[])[0],v:'<b>Texto novo.</b> Ainda não está na V11.'})});
 function cs(f){return N.c.filter(f).map(function(c){var s=sit(c);return{id:c.id,t:c.t,w:c.n,d:'',r:DE[c.x],b:c.b[0],v:'<b>'+{ok:'Resolvido na V11',parte:'Atendido em parte',falta:'Falta atender',merito:'Ponto forte do trabalho'}[s]+'.</b>'}})}
 g.c={k:'c',t:'Comentários das avaliações',s:SUB.c,items:cs(function(c){return c.x!=='rev'})};g.v={k:'v',t:'Revisão do texto',s:SUB.v,items:cs(function(c){return c.x==='rev'})};
 var al=(O.seed.fontes.find(function(f){return f.id==='aline'})||{itens:[]}).itens;
 g.d={k:'d',t:'Suas ideias',s:SUB.d,items:N.id.map(function(i){var a=al[+i.k.split(':')[1]]||{};return{id:i.id,t:a.d||'',w:a.u||'',d:a.c||'',r:'seu 1º projeto',b:i.b[0],v:linhaV(i)}})};
 r=['a','i','p','h','o','j','r','m','f','c','v','d'].map(function(k){return g[k]}).filter(function(x){return x&&x.items.length});return r}
function quadro(x){var l=x.split('\n'),r=l.slice(1).map(function(y){return y.split(' | ')});return '<div class="quadro" tabindex="0"><table><caption>'+esc(l[0])+'</caption><thead><tr>'+(r[0]||[]).map(function(y){return '<th scope="col">'+esc(y)+'</th>'}).join('')+'</tr></thead><tbody>'+r.slice(1).map(function(q){return '<tr>'+q.map(function(y){return '<td>'+esc(y)+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>'}

/* ---------- o que as páginas pedem à moldura ---------- */
var P={topicos:N.s,refs:O.seed.refs,leitura:O.seed.leitura,quadro:quadro,grupos:grupos,resolve:resolve,ia:ia,ir:ir,rola:function(n){if(n)n.scrollIntoView({block:'center',behavior:'instant'})},temIA:function(){return !!IA},
 nome:function(s){var i=N.s.indexOf(s);return i<0?s:N.n[i]},coment:function(b){return N.c.filter(function(c){return c.b.indexOf(b)>=0}).map(vC)},umC:function(i){return N.c.find(function(c){return c.id===i})},
 orfaos:function(sec,bl){var i=N.s.indexOf(sec),tem={},era={};bl.forEach(function(b){tem[b.id]=1});N.b.forEach(function(b){if(b.s===i)era[b.id]=1});return N.c.filter(function(c){return c.b.length&&c.b.some(function(b){return era[b]})&&!c.b.some(function(b){return tem[b]})}).map(vC)},
 sample:function(){return ia().then(function(s){return s?{json:function(p,o){return s.json(p,o)}}:{json:function(p,o,rot){return mao(p,rot)}}})},
 le:function(n,k){var d=umDoc(cole(n),k);return d?copia(d.v||d):null},grava:function(n,k,v){var c=cole(n);c.eu=1;banco.collection(n).doc(k).set({v:v})},ouve:function(n,k,f){var c=cole(n);c.ls.push(function(){if(c.eu){c.eu=0;return}f(P.le(n,k))})}};

/* ---------- moldura ---------- */
var CSS='*{box-sizing:border-box}[hidden]{display:none!important}:host{display:block}.q{display:grid;grid-template-rows:auto minmax(0,1fr);height:max(560px,calc(100dvh - 32px));border-radius:20px;overflow:hidden;background:#0b1633;font-family:"Atkinson Hyperlegible",system-ui,-apple-system,"Segoe UI",sans-serif;border:1px solid #0b1633}.q.so{height:100dvh;border-radius:0;border:0}'+
 '@media (max-width:480px){.nv.nv{gap:5px;padding:12px 10px}.nv.nv button{padding:8px 12px;font-size:15.5px;flex:1 0 auto}}'+'.nv{display:flex;gap:8px;padding:12px max(16px,env(safe-area-inset-left,0px));overflow-x:auto;scrollbar-width:none;background:#0b1633;border-bottom:1px solid rgba(246,243,255,.18)}.nv button{flex:none;font:700 16px/1.3 inherit;font-family:inherit;color:#f6f3ff;background:none;border:1.5px solid rgba(246,243,255,.35);border-radius:999px;min-height:42px;padding:8px 18px;cursor:pointer}.nv button:hover{background:rgba(246,243,255,.12)}.nv button[aria-selected="true"]{background:#f6f3ff;color:#0b1633;border-color:#f6f3ff}.nv button:focus-visible{outline:3px solid #f6a8cc;outline-offset:2px}'+
 '.pg{min-height:0;position:relative}.pg>div{height:100%}'+
 '.mao{width:min(620px,calc(100vw - 32px));max-height:calc(100dvh - 48px);overflow:auto;border:0;border-radius:18px;padding:24px;background:#fdfcff;color:#0f1a3a;font:17px/1.5 "Atkinson Hyperlegible",system-ui,sans-serif;box-shadow:0 24px 60px -20px rgba(11,22,51,.6)}.mao::backdrop{background:rgba(11,22,51,.55)}.mao h2{font:700 26px/1.2 Literata,Georgia,serif;color:#17295a;margin:0 0 8px}.mao p{margin:0 0 14px;color:#46506f}.mao ol{margin:0;padding:0 0 0 24px;display:grid;gap:16px}.mao li::marker{font-weight:700;color:#c4377a}.mao textarea{width:100%;margin-top:8px;font:16px/1.45 inherit;font-family:inherit;color:#0f1a3a;background:#fff;border:1.5px solid #dcd7ea;border-radius:12px;padding:10px 12px;resize:vertical}.mao .pd{height:160px}.ln{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px}.ln.fim{justify-content:flex-end;margin-top:20px}.ln button,.ln a{font:700 16px/1.3 inherit;font-family:inherit;min-height:44px;display:inline-flex;align-items:center;border-radius:999px;padding:8px 18px;border:2px solid #17295a;background:none;color:#17295a;text-decoration:none;cursor:pointer}.ln .b1{background:#c4377a;border-color:#c4377a;color:#fff}.mao :focus-visible{outline:3px solid #c4377a;outline-offset:2px}.mao .er{color:#b0275e;font-weight:700;margin:8px 0 0}@media(max-width:560px){.nv{padding:10px 12px;gap:6px}.nv button{padding:8px 13px;font-size:15px}.mao{padding:18px}}';
var casa=null,raizC,PG={},aba=ls('tccart-aba')||'folha',tema=ls('tccart-tema')==='dark'?'dark':'light',ROL=[];
if(!O.p[aba])aba='folha';
function fontes(){if(D.getElementById('tq-fontes'))return;var l=D.createElement('link');l.id='tq-fontes';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;0,7..72,700;1,7..72,500&family=Tinos:ital,wght@0,400;0,700;1,400&display=swap';D.head.appendChild(l)}
function monta(){fontes();casa=D.createElement('div');casa.id='tq-casa';raizC=casa.attachShadow({mode:'open'});raizC.innerHTML='<style>'+CSS+'</style><div class="q'+(SO?' so':'')+'"><div class="nv" role="tablist" aria-label="Partes do artefato">'+ABAS.map(function(a){return '<button type="button" role="tab" data-a="'+a[0]+'" aria-selected="false">'+a[1]+'</button>'}).join('')+'</div><div class="pg"></div></div>';
 raizC.querySelector('.nv').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;ir(b.dataset.a)});
 raizC.querySelector('.nv').addEventListener('keydown',function(e){var i=ABAS.findIndex(function(a){return a[0]===aba}),n=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:-1;if(n<0||n>=ABAS.length||!e.target.dataset.a)return;ir(ABAS[n][0]);raizC.querySelector('[data-a="'+ABAS[n][0]+'"]').focus()})}
function muda(){tema=tema==='dark'?'light':'dark';ls('tccart-tema',tema);Object.keys(PG).forEach(function(k){PG[k].raiz.dataset.theme=tema})}
/* cada página roda como rodava: recebe o próprio documento, que é só o pedaço dela */
function pagina1(k){if(PG[k])return PG[k];var f=O.p[k],h=D.createElement('div'),r=h.attachShadow({mode:'open'});
 r.innerHTML='<style>:host{display:block;height:100%}[hidden]:not([hidden=until-found i]){display:none!important}.tl{height:100%;position:relative;overflow:hidden;contain:layout paint;container:tela/size}.tela{height:100%;overflow:auto;overflow-x:clip}.raiz{min-height:100%;text-align:left}\n'+f.css+'</style><div class="tl"><div class="tela" tabindex="-1"><div class="raiz" data-theme="'+tema+'">'+f.html+'</div></div></div>';
 raizC.querySelector('.pg').appendChild(h);var tl=r.querySelector('.tl'),te=r.querySelector('.tela'),rz=r.querySelector('.raiz'),x=PG[k]={h:h,r:r,tela:te,raiz:rz};
 function sel(){var s=window.getSelection(),v={isCollapsed:true,rangeCount:0,toString:function(){return ''},removeAllRanges:function(){try{s.removeAllRanges()}catch(e){}}},g=null;if(!s)return v;
  try{if(r.getSelection){var q=r.getSelection();if(q&&q.rangeCount&&!q.isCollapsed)g=q.getRangeAt(0)}
   if(!g&&s.getComposedRanges){var c;try{c=s.getComposedRanges({shadowRoots:[r]})}catch(e){c=s.getComposedRanges(r)}if(c&&c[0]&&!c[0].collapsed)g=c[0]}
   if(!g&&s.rangeCount&&!s.isCollapsed)g=s.getRangeAt(0);
   if(g&&!(g instanceof Range)){var n=D.createRange();n.setStart(g.startContainer,g.startOffset);n.setEnd(g.endContainer,g.endOffset);g=n}}catch(e){g=null}
  if(!g||g.collapsed||!r.contains(g.startContainer)||!r.contains(g.endContainer))return v;v.isCollapsed=false;v.rangeCount=1;v.getRangeAt=function(){return g};v.toString=function(){return g.toString()};return v}
 var doc={querySelector:function(s){return r.querySelector(s)},querySelectorAll:function(s){return r.querySelectorAll(s)},getElementById:function(i){return r.getElementById(i)},createElement:function(t){return D.createElement(t)},addEventListener:function(t,f,o){(t==='selectionchange'?D:r).addEventListener(t,f,o)},get activeElement(){return r.activeElement},
  documentElement:{style:rz.style,getAttribute:function(a){return rz.getAttribute(a)},setAttribute:function(a,v){if(a==='data-theme'){if(v!==tema)muda()}else rz.setAttribute(a,v)},get scrollHeight(){return te.scrollHeight}}};
 var win={claude:{use:function(n){return Promise.resolve(n==='db'?banco:null)}},getSelection:sel,get innerWidth(){return tl.clientWidth},get innerHeight(){return te.clientHeight},get scrollY(){return te.scrollTop},scrollTo:function(o){te.scrollTo(o)},addEventListener:function(t,f,o){(t==='scroll'?te:window).addEventListener(t,f,o)}};
 var p=Object.create(P);p.topo=function(){return tl.getBoundingClientRect().top};p.ret=function(g){var a=g.getBoundingClientRect(),b=tl.getBoundingClientRect();return{top:a.top-b.top,bottom:a.bottom-b.top,left:a.left-b.left,width:a.width}};p.aoSelecionar=function(f){['mouseup','keyup','touchend'].forEach(function(t){r.addEventListener(t,f)})};
 var lsv={getItem:function(i){return ls(i)},setItem:function(i,v){ls(i,v)}},nav={clipboard:{writeText:function(s){return texto(s).then(function(q){if(!q)throw new Error('copiar')})}}};
 /* links internos rolam dentro da página */
 r.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();var n=r.getElementById(a.getAttribute('href').slice(1));if(n)n.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})});
 r.addEventListener('scroll',function(e){var n=e.target;if(n.nodeType!==1)return;var q=ROL.find(function(y){return y[0]===n});if(q)q[1]=n.scrollTop;else ROL.push([n,n.scrollTop])},true);
 f.js(doc,win,lsv,nav,p);['folha','proposta'].forEach(function(z){if(Object.prototype.hasOwnProperty.call(p,z))P[z]=p[z]});return x}
function mostra(){var x=pagina1(aba);Object.keys(PG).forEach(function(k){PG[k].h.hidden=k!==aba});raizC.querySelectorAll('[data-a]').forEach(function(b){var on=b.dataset.a===aba;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;if(on&&b.offsetLeft)b.scrollIntoView&&0});return x}
function ir(a,bl){aba=a;ls('tccart-aba',a);if(!casa)return;mostra();volta();if(a==='folha'&&bl)P.folha.bloco(bl);if(a==='folha'&&!bl&&P.folha)P.folha.redesenha()}
function volta(){ROL=ROL.filter(function(y){return y[0].isConnected||!casa.isConnected});ROL.forEach(function(y){if(y[0].scrollTop!==y[1])y[0].scrollTop=y[1]})}
/* a moldura é uma só: quando o Painel redesenha a página, ela volta para o lugar com tudo como estava */
function encaixa(n){if(!casa)monta();if(casa.parentNode!==n){n.appendChild(casa)}mostra();volta()}
ia();

window.TCC_G=function(){return PG};
if(SO){var alvo=D.querySelector('main');alvo.textContent='';encaixa(alvo);return}

var A=T.A;function abre(a,bl){T._U.sub='art';T._U.gq='';aba=a;ls('tccart-aba',a);T.redesenha();ir(a,bl);casa.scrollIntoView({block:'start'})}
A.qbl=function(v){abre('folha',v)};A.qpr=function(v){abre('proposta');P.proposta.item(v)};A.qda=function(v){v=v.split(':');abre('folha');P.folha.fonte(v[0],+v[1])};
A.mfonte=function(v){var l=(O.lig[v]||[])[0];if(l)A.qda(l)};
function poe(s,tx){var c=T.cap(s)||T.caps()[0];return T.capAbre(c.id).then(function(){var an=T.capTexto(c.id),no=(an.trim()?an.replace(/\s+$/,'')+'\n\n':'')+tx;T.capGrava(c.id,no);T.redesenha();T.toast('Entrou em '+T.curto(c)+'.',function(){T.capGrava(c.id,an);T.redesenha()})})}
function acha(ok){var f=docs(cole('blocos')).sort(function(a,b){return a.ordem-b.ordem});return[['Folha do TCC',f.filter(function(b){return ok(b.tema+' '+b.texto)}).map(function(b){return[b.tema,P.nome(b.secao),'qbl',b.id]})],['Dados das fontes',O.seed.fontes.reduce(function(a,x){(x.itens||[]).forEach(function(d,i){if(ok(d.d+' '+(d.c||'')))a.push([d.d,x.titulo.replace(' · ',', '),'qda',x.id+':'+i])});return a},[])]]}
window.TCC_MAPA={poe:poe,acha:acha,pagina:function(){return '<div class="tq" data-tq></div>'},prog:function(){var n=T.el.querySelector('[data-tq]');if(n)encaixa(n)},nDados:function(i){return (O.lig[i]||[]).length},_c:C,_p:P,_g:PG};
})();
