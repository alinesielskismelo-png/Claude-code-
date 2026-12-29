(function(){
"use strict";
if(window.TAREFASDIA)return;window.TAREFASDIA=true;
var home=document.querySelector('.home3'),sem=document.getElementById('myWeek');if(!home||!sem)return;
var R=document.createElement('section');R.className='tfd';R.setAttribute('aria-label','Tarefas de hoje');
var W=document.createElement('section');W.className='smn';W.setAttribute('aria-label','Focos da semana');
home.appendChild(R);home.classList.add('tfd-on');sem.before(W);
function S(d,c){return '<svg class="'+(c||'')+'" viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>'}
var V='<path d="m5 12.5 4.5 4.5L19 7.5"/>',MAIS='<path d="M12 5v14M5 12h14"/>',XIS='<path d="M6 6l12 12M18 6L6 18"/>',
I={mv:S('<circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/>'),ck:S(V),ex:S('<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 12.5h9l1-12.5M10 11v5M14 11v5"/>'),bd:S('<path d="M6 21V4M6 4.5h11.5L15 9l2.5 4.5H6"/>','tfd-bd'),ch:S('<path d="m6 9.5 6 6 6-6"/>','tfd-ch')},
P=['Prioridade','Baixa','Média','Alta'],MES='janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' '),SEM=['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'],AR=['Faculdade','Pesquisa','TCC','Estágio','Estudos','Pessoal','Saúde','Casa'];
function E(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function dk(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function hoje(){return dk(new Date())}
function nid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
/* ---------- dados: as tarefas são as mesmas do Painel (coleção tarefas) ---------- */
var T=[],F={},db=null,pronto=false,voo={};
function ler(k,v){try{return JSON.parse(localStorage.getItem(k))||v}catch(e){return v}}
function aviso(){W.dispatchEvent(new CustomEvent('tfd:erro'));msg='Não consegui salvar agora. Tente de novo.';desfaz=null;tira();des()}
function grava(col,id,obj){
  if(!db){try{localStorage.setItem(col==='tarefas'?'painel:tarefas':'painel:focos',JSON.stringify(col==='tarefas'?T:F))}catch(e){}return}
  var k=col+'/'+id,ref=db.collection(col).doc(id);voo[k]={n:((voo[k]||{}).n||0)+1,v:obj};
  var p=obj?ref.set(JSON.parse(JSON.stringify(obj))):ref.delete();
  Promise.resolve(p).catch(aviso).then(function(){var x=voo[k];if(x&&--x.n<=0)delete voo[k]});
}
function junta(col,docs){var r=[];docs.forEach(function(d){var k=col+'/'+d.id;if(voo[k]){if(voo[k].v)r.push(voo[k].v)}else r.push(Object.assign({},d.data(),{id:d.id}))});
  Object.keys(voo).forEach(function(k){var id=k.slice(col.length+1);if(k.indexOf(col+'/')===0&&voo[k].v&&!r.some(function(x){return x.id===id}))r.push(voo[k].v)});return r}
function local(){T=ler('painel:tarefas',[]);F=ler('painel:focos',{});pronto=true;des();desW()}
function iniciar(){
  var c=window.claude;if(!c||typeof c.use!=='function'){local();return}
  c.use('db').then(function(d){if(!d){local();return}db=d;
    d.collection('tarefas').onSnapshot(function(s){T=junta('tarefas',s.docs).filter(function(x){return x.titulo});pronto=true;if(!arrasta)des();if(!ocupada())desW()},function(){});
    d.collection('focos').onSnapshot(function(s){F={};junta('focos',s.docs).forEach(function(x){F[x.id]=x});if(!ocupada())desW()},function(){});
  }).catch(local);
}
/* ---------- tarefas de hoje ---------- */
var np=0,arrasta=false,desfaz=null,msg='',tmp=0;
function cmp(a,b){var x=a.ordem==null?(a.criada||0)+1e6:a.ordem,y=b.ordem==null?(b.criada||0)+1e6:b.ordem;return x-y}
/* abertas: as de hoje, as que ficaram de outros dias e as sem data; feitas: as concluídas hoje */
function lista(){var h=hoje();return T.filter(function(t){return !t.feita&&(!t.data||t.data<=h)}).sort(cmp).concat(T.filter(function(t){return t.feita&&t.feitaEm&&dk(new Date(t.feitaEm))===h}).sort(cmp))}
function salvaT(t){var i=T.findIndex(function(x){return x.id===t.id});if(i<0)T.push(t);else T[i]=t;grava('tarefas',t.id,t)}
function pr(p,id){return '<button type="button" class="tfd-pr tfd-p'+p+'" data-p="'+E(id)+'" aria-haspopup="menu" aria-label="Prioridade: '+(p?P[p]:'sem')+'">'+I.bd+'<span>'+P[p]+'</span>'+I.ch+'</button>'}
R.innerHTML='<p class="tfd-dt"></p><h2>Tarefas de <em>hoje</em></h2><form class="tfd-ad" autocomplete="off"><div class="tfd-cp"><input maxlength="200" placeholder="Nova tarefa" aria-label="Nova tarefa"><span class="tfd-np" style="display:contents"></span></div><button class="tfd-go">Adicionar</button></form><ul class="tfd-ls"></ul><div class="tfd-un" role="status" hidden></div>';
var U=R.querySelector('ul'),N=R.querySelector('.tfd-np'),inp=R.querySelector('input'),D=R.querySelector('.tfd-dt'),B=R.querySelector('.tfd-un');
function des(){
  var h=new Date(),o=lista();D.textContent=SEM[h.getDay()]+', '+h.getDate()+' de '+MES[h.getMonth()];N.innerHTML=pr(np,'novo');var y=U.scrollTop;
  U.innerHTML=o.map(function(t){var n=E(t.titulo);return '<li class="tfd-it'+(t.feita?' tfd-ok':'')+'" data-id="'+E(t.id)+'"><button type="button" class="tfd-mv" aria-label="Mudar a ordem: '+n+'">'+I.mv+'</button><button type="button" class="tfd-ck" role="checkbox" aria-checked="'+!!t.feita+'" aria-label="'+n+'"><i>'+I.ck+'</i></button><div class="tfd-tx">'+n+'</div>'+pr(t.prio||0,t.id)+'<button type="button" class="tfd-ex" aria-label="Excluir: '+n+'">'+I.ex+'</button></li>'}).join('')||'<li class="tfd-vz">'+(pronto?'Nada para hoje. Escreva a primeira tarefa acima.':'Carregando…')+'</li>';
  U.scrollTop=y;B.hidden=!msg;B.innerHTML=msg?'<span>'+E(msg)+'</span>'+(desfaz?'<button type="button" class="tfd-dz">Desfazer</button>':''):'';
}
function tira(){clearTimeout(tmp);tmp=setTimeout(function(){msg='';desfaz=null;des()},7000)}
function fecha(){var m=R.querySelector('.tfd-mn');if(m)m.remove()}
function cria(titulo,p,x){var t=Object.assign({id:nid(),titulo:titulo,data:hoje(),feita:false,feitaEm:0,criada:Date.now(),prio:p||0},x||{});salvaT(t);return t}
function conclui(t,v){salvaT(Object.assign({},t,{feita:v,feitaEm:v?Date.now():0}));if(t.focoSem&&F[t.focoSem]){var f=F[t.focoSem],m=false;(f.focos||[]).forEach(function(a){a.passos.forEach(function(q){if(q.id===t.focoPasso&&!!q.ok!==v){q.ok=v;m=true}})});if(m)grava('focos',f.id,f)}}
R.addEventListener('submit',function(e){e.preventDefault();var t=inp.value.trim();if(!t)return;var p=np;inp.value='';np=0;cria(t,p);des();inp.focus();U.scrollTop=U.scrollHeight});
R.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b){fecha();return}
  if(b.classList.contains('tfd-dz')){if(desfaz)desfaz();msg='';desfaz=null;clearTimeout(tmp);des();desW();return}
  var li=b.closest('li'),t=li&&T.find(function(x){return x.id===li.dataset.id});
  if(b.dataset.v!=null){var id=b.dataset.id,v=+b.dataset.v;if(id==='novo')np=v;else{var q=T.find(function(x){return x.id===id});if(q)salvaT(Object.assign({},q,{prio:v}))}fecha();des();return}
  var m0=R.querySelector('.tfd-mn'),ab=m0&&m0.dataset.id;fecha();
  if(b.classList.contains('tfd-ck')&&t){conclui(t,!t.feita);des();if(!ocupada())desW()}
  else if(b.classList.contains('tfd-ex')&&t){T=T.filter(function(x){return x.id!==t.id});grava('tarefas',t.id,null);msg='Tarefa excluída.';desfaz=function(){salvaT(t)};tira();des();if(!ocupada())desW()}
  else if(b.dataset.p&&ab!==b.dataset.p)menu(b);
});
function menu(b){var id=b.dataset.p,t=T.find(function(x){return x.id===id}),v=id==='novo'?np:(t&&t.prio)||0,q=b.getBoundingClientRect(),r=R.getBoundingClientRect(),z=r.width/R.offsetWidth||1,m=document.createElement('div');
  m.className='tfd-mn';m.dataset.id=id;m.setAttribute('role','menu');
  m.innerHTML=[3,2,1,0].map(function(p){return '<button type="button" role="menuitemradio" aria-checked="'+(p===v)+'" class="'+(p===v?'tfd-at':'')+'" data-v="'+p+'" data-id="'+E(id)+'"><i class="tfd-p'+p+'"></i>'+(p?P[p]:'Sem etiqueta')+(p===v?S(V,'tfd-mk'):'')+'</button>'}).join('');
  m.style.top=(q.bottom-r.top)/z+6+'px';m.style.right=Math.max(12,(r.right-q.right)/z-1)+'px';R.appendChild(m)}
document.addEventListener('click',function(e){if(!R.contains(e.target))fecha()});
R.addEventListener('keydown',function(e){if(e.key==='Escape')fecha()});
function ordena(ids){ids.forEach(function(id,i){var t=T.find(function(x){return x.id===id});if(t&&!t.feita&&t.ordem!==i+1)salvaT(Object.assign({},t,{ordem:i+1}))})}
U.addEventListener('pointerdown',function(e){var g=e.target.closest('.tfd-mv');if(!g)return;e.preventDefault();var li=g.closest('li'),y=e.clientY;arrasta=true;li.classList.add('tfd-mvd');g.setPointerCapture(e.pointerId);
  function mv(v){var d=v.clientY-y,a=li.previousElementSibling,b=li.nextElementSibling,h;if(a&&d<-a.offsetHeight/2){h=a.offsetHeight;a.before(li);y-=h;d+=h}else if(b&&!b.classList.contains('tfd-ok')&&d>b.offsetHeight/2){h=b.offsetHeight;b.after(li);y+=h;d-=h}li.style.transform='translateY('+d+'px)'}
  function up(){g.removeEventListener('pointermove',mv);g.removeEventListener('pointerup',up);g.removeEventListener('pointercancel',up);arrasta=false;ordena([].map.call(U.children,function(x){return x.dataset.id}));des()}
  g.addEventListener('pointermove',mv);g.addEventListener('pointerup',up);g.addEventListener('pointercancel',up)});
U.addEventListener('keydown',function(e){var g=e.target.closest('.tfd-mv');if(!g||!/ArrowUp|ArrowDown/.test(e.key))return;e.preventDefault();var id=g.closest('li').dataset.id,o=lista().filter(function(t){return !t.feita}).map(function(t){return t.id}),i=o.indexOf(id),j=i+(e.key==='ArrowUp'?-1:1);if(j<0||j>=o.length)return;o[i]=o[j];o[j]=id;ordena(o);des();[].some.call(U.children,function(l){if(l.dataset.id===id){l.querySelector('.tfd-mv').focus();return true}})});
/* ---------- focos da semana ---------- */
var off=0,edit=null,add=null,abt=0;
function seg(n){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7+7*n);return d}
function chave(n){return dk(seg(n==null?off:n))}
function focos(k){var x=F[k];return x&&x.focos||[]}
function salvaF(k,a){var x={id:k,focos:a};F[k]=x;grava('focos',k,x)}
function ocupada(){return edit!==null||add!==null&&!!(W.querySelector('.smn-ap input')||{}).value}
function liga(q){return T.find(function(t){return t.focoPasso===q.id&&!t.feita})}
function faixa(){var a=seg(off),b=new Date(a);b.setDate(b.getDate()+6);return a.getMonth()===b.getMonth()?a.getDate()+' a '+b.getDate()+' de '+MES[b.getMonth()]:a.getDate()+' de '+MES[a.getMonth()]+' a '+b.getDate()+' de '+MES[b.getMonth()]}
function form(f,i){var ar=AR.slice();if(f.area&&ar.indexOf(f.area)<0)ar.unshift(f.area);
  return '<article class="smn-f smn-k'+i+' smn-abt" data-i="'+i+'"><form class="smn-bx" autocomplete="off"><div class="smn-c1"><label>Área<select name="area">'+ar.map(function(a){return '<option'+(a===f.area?' selected':'')+'>'+a+'</option>'}).join('')+'</select></label><label>Foco<input name="titulo" maxlength="80" value="'+E(f.titulo)+'" placeholder="O que importa nesta semana"></label></div>'+(f.passos.length?'<div class="smn-c2"><label>Passos</label><div class="smn-ps">'+f.passos.map(function(q){return '<div class="smn-pe" data-q="'+E(q.id)+'"><input maxlength="120" aria-label="Passo" value="'+E(q.t)+'"><button type="button" class="smn-xp" aria-label="Excluir passo">'+S(XIS,'smn-ic')+'</button></div>'}).join('')+'</div></div>':'')+'<div class="smn-bt">'+(edit.novo?'':'<button type="button" class="smn-del">Excluir</button>')+'<button type="button" class="smn-cl">Cancelar</button><button class="smn-gd">Guardar</button></div></form></article>'}
function desW(){
  var k=chave(),L=focos(k),h='';
  L.forEach(function(f,i){
    if(edit){if(edit.i===i)h+=form(edit.f,i);return}
    var n=f.passos.filter(function(q){return q.ok}).length,px=f.passos.find(function(q){return !q.ok}),ja=px&&liga(px);
    h+='<article class="smn-f smn-k'+i+(abt===i?' smn-abt':'')+'" data-i="'+i+'"><header class="smn-cb"><span class="smn-ar">'+E(f.area)+'</span><button type="button" class="smn-ed" aria-label="Editar foco: '+E(f.titulo)+'">'+S('<path d="M5 19l1-4L16.5 4.5l3 3L9 18z"/>','smn-ic')+'</button><h3>'+E(f.titulo)+'</h3><div class="smn-tr" role="img" aria-label="'+n+' de '+f.passos.length+' passos feitos">'+(f.passos.length?f.passos.map(function(q,j){return '<i class="'+(j<n?'smn-ok':'')+'"></i>'}).join(''):'<i></i>')+'</div></header><ul class="smn-ls">'
    +f.passos.map(function(q){return '<li><button type="button" class="smn-ps1'+(q.ok?' smn-fe':'')+'" role="checkbox" aria-checked="'+!!q.ok+'" data-q="'+E(q.id)+'"><i>'+S(V)+'</i>'+E(q.t)+'</button></li>'}).join('')
    +'<li>'+(add===i?'<form class="smn-ap" autocomplete="off"><input maxlength="120" placeholder="Escreva e aperte Enter" aria-label="Novo passo"></form>':'<button type="button" class="smn-ms">'+S(MAIS,'smn-ic')+'Adicionar passo</button>')+'</li></ul>'
    +(f.passos.length?'<button type="button" class="smn-lv'+(ja?' smn-ja':'')+'"'+(ja||!px?' disabled':'')+'>'+(px?ja?S(V,'smn-ic')+'Já está em hoje':S('<path d="M12 19V6M6 11.5 12 5.5l6 6"/>','smn-ic')+'Levar para hoje':S(V,'smn-ic')+'Foco concluído')+'</button>':'')+'</article>'});
  if(edit){if(edit.novo)h+=form(edit.f,L.length)}
  else for(var i=L.length;i<3;i++)h+='<article class="smn-f smn-novo"'+(i>L.length?' data-extra':'')+'><button type="button" class="smn-nf">'+S(MAIS)+'Adicionar foco</button></article>';
  var ant=focos(chave(off-1)).filter(function(f){return !f.passos.length||f.passos.some(function(q){return !q.ok})});
  W.innerHTML='<div class="smn-tp"><div><p>'+faixa()+'</p><h2>Focos da <em>semana</em></h2></div><div class="smn-nv"><button type="button" class="smn-an" aria-label="Semana anterior">'+S('<path d="m14.5 6-6 6 6 6"/>','smn-ic')+'</button><button type="button" class="smn-px" aria-label="Próxima semana">'+S('<path d="m9.5 6 6 6-6 6"/>','smn-ic')+'</button></div></div><div class="smn-fs">'+h+'</div>'+(!L.length&&!edit&&ant.length?'<button type="button" class="smn-tz">Trazer o que ficou da semana anterior</button>':'');
}
function lerForm(){var a=W.querySelector('.smn-bx');if(!a||!edit)return;edit.f.area=a.elements.area.value;edit.f.titulo=a.elements.titulo.value;a.querySelectorAll('.smn-pe').forEach(function(l){var q=edit.f.passos.find(function(x){return x.id===l.dataset.q});if(q)q.t=l.querySelector('input').value})}
function foca(s){var x=W.querySelector(s);if(x)x.focus({preventScroll:true})}
function copia(x){return JSON.parse(JSON.stringify(x))}
W.addEventListener('input',lerForm);
W.addEventListener('submit',function(e){e.preventDefault();var k=chave(),L=copia(focos(k));
  if(e.target.classList.contains('smn-ap')){var i=+e.target.closest('.smn-f').dataset.i,v=e.target.querySelector('input').value.trim();if(!v){add=null;desW();return}L[i].passos.push({id:nid(),t:v,ok:false});salvaF(k,L);desW();foca('.smn-ap input');return}
  lerForm();var f=edit.f;f.titulo=f.titulo.trim();if(!f.titulo){foca('[name=titulo]');return}f.passos.forEach(function(q){q.t=q.t.trim()});f.passos=f.passos.filter(function(q){return q.t});
  if(edit.novo){L.push(f);add=abt=L.length-1}else L[edit.i]=f;edit=null;salvaF(k,L);desW();if(add!==null)foca('.smn-ap input')});
W.addEventListener('click',function(e){
  var b=e.target.closest('button'),c=e.target.closest('.smn-f'),i=c&&c.dataset.i!=null?+c.dataset.i:-1,k=chave(),L=copia(focos(k)),q;
  if(!b){if(i>=0&&!edit&&!e.target.closest('input')&&abt!==i){abt=i;desW()}return}
  var h=function(n){return b.classList.contains(n)};
  if(h('smn-gd'))return;
  if(h('smn-an')||h('smn-px')){off+=h('smn-px')?1:-1;edit=add=null;abt=0;desW();foca(h('smn-px')?'.smn-px':'.smn-an')}
  else if(h('smn-nf')){edit={novo:true,i:-1,f:{id:nid(),area:AR[0],titulo:'',passos:[]}};add=null;desW();foca('[name=titulo]')}
  else if(h('smn-ed')){edit={i:i,f:L[i]};add=null;desW();foca('[name=titulo]')}
  else if(h('smn-cl')){edit=null;desW()}
  else if(h('smn-xp')){lerForm();var id=b.closest('.smn-pe').dataset.q;edit.f.passos=edit.f.passos.filter(function(x){return x.id!==id});desW()}
  else if(h('smn-del')){var velho=copia(focos(k));L.splice(edit.i,1);edit=null;salvaF(k,L);desW();msg='Foco excluído.';desfaz=function(){salvaF(k,velho)};tira();des()}
  else if(h('smn-ms')){add=i;abt=i;desW();foca('.smn-ap input')}
  else if(h('smn-tz')){salvaF(k,focos(chave(off-1)).map(function(f){var g=copia(f);g.passos=g.passos.filter(function(x){return !x.ok});return g}).filter(function(g,j){var o=focos(chave(off-1))[j];return !o.passos.length||g.passos.length}));desW()}
  else if(h('smn-lv')){q=L[i].passos.find(function(x){return !x.ok});if(q&&!liga(q)){cria(q.t,0,{focoSem:k,focoPasso:q.id});des();desW()}}
  else if(b.dataset.q){q=L[i].passos.find(function(x){return x.id===b.dataset.q});q.ok=!q.ok;salvaF(k,L);var t=T.find(function(x){return x.focoPasso===q.id&&!!x.feita!==q.ok});if(t)salvaT(Object.assign({},t,{feita:q.ok,feitaEm:q.ok?Date.now():0}));des();desW()}
});
/* atalhos do Painel que levavam ao campo antigo */
var velho=document.getElementById('tNew');if(velho){velho.focus=function(){inp.focus({preventScroll:true})};velho.scrollIntoView=function(o){R.scrollIntoView(o)}}
des();desW();iniciar();
var dia=hoje();setInterval(function(){if(hoje()!==dia){dia=hoje();des();if(!ocupada())desW()}},30000);
})();
