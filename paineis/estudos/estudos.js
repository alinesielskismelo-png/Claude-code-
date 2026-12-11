/* Estudos · planejador, cronômetro e timer (Painel da Aline)
   Banco (window.claude db):
   estudomat/<id>     {nome, cat:'fac'|'pes', cor, criado}
   estudoplano/<id>   {data:'AAAA-MM-DD', mat, assunto, tipo, feito, criado}
   estudoreg/<id>     {data, mat, matNome, assunto, modo, seg, inicio, fim, fontes[], fez, qt, ac, dif, obs, estrelas, planoId}
   estudoconfig/ativo {sessao: {...} | null}   (cronômetro/timer em andamento, sobrevive ao recarregar) */
(function(){
"use strict";
var I={
 play:'<path d="M7 5v14l11-7z"/>',pause:'<path d="M8 5v14M16 5v14"/>',stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
 exp:'<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>',shrink:'<path d="M4 14h6v6M20 10h-6V4M10 14l-7 7M14 10l7-7"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',chk:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',timer:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V10M9.5 2.5h5M18.5 6.5l1.5-1.5"/>',
 cal:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 list:'<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4"/>',
 left:'<path d="M15 6l-6 6 6 6"/>',right:'<path d="M9 6l6 6-6 6"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',move:'<path d="M5 12h14M13 6l6 6-6 6M5 5v14"/>',
 chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
 trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',sound:'<path d="M4 9.5h4L13 5v14l-5-4.5H4zM16.5 8.5a5 5 0 0 1 0 7"/>',
 undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',pen:'<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
 rep:'<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',fire:'<path d="M12 22c4 0 7-2.7 7-6.8 0-3.7-2.6-6.2-4.4-8.4-.3 2.1-1.3 3.3-2.6 3.9C12.3 7.4 10.8 4.6 8.6 2.5 8.5 6.6 5 9.3 5 15.2 5 19.3 8 22 12 22z"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',cafe:'<path d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 2.5v3M12 2.5v3"/>',
 alvo:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
 star:'M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8 6.8 19.5l1-5.8L3.6 9.6l5.8-.8z'
};
function ic(n){return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+I[n]+'</svg>'}
function st_(f,s,cor){s=s||14;return '<svg viewBox="0 0 24 24" width="'+s+'" height="'+s+'" style="flex:none" aria-hidden="true"><path d="'+I.star+'" fill="'+(f?'currentColor':'none')+'" stroke="'+(cor||'currentColor')+'" stroke-width="1.6" stroke-linejoin="round"/></svg>'}
var CORES={fac:['#3E5BA9','#7A5BC0','#2E86A0','#24357F','#4C7BC4','#5B6FD6','#1F6F8B','#6A4C93','#3A7CA5','#8C7AE6','#2B4C7E','#4F5D95','#7FA3D9','#9B8FD8','#3C9DB5'],pes:['#D24F86','#8E3E8C','#D9775A','#C2477A','#B05FA8','#E07AA0','#E6006F','#9E1F55','#F08AB4','#C06C84','#A05195','#D96BA0','#B5739D','#F2A1A8','#7B2D6B']};
var TIPOS=['Leitura','Videoaula','Aula','Lei seca','Revisão','Questões','Resumo','Escrita','Simulado','Prova ou entrega'];
var FONTES=['Livro','Apostila','Videoaula','Aula','Lei seca','Resumo','Mapa mental','Questões','Podcast','Artigo'];
var SONS={sino:'Sino suave',campainha:'Campainha',gotas:'Gotas'};
var SEMANA=['DOM','SEG','TER','QUA','QUI','SEX','SÁB'];
var SEMANA_L=['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];
var MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];

/* ---------- utilidades ---------- */
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function p2(n){return String(n).padStart(2,'0')}
function iso(d){return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
function dt(s){var a=s.split('-');return new Date(+a[0],+a[1]-1,+a[2])}
function hoje(){return iso(new Date())}
function soma(s,n){var d=dt(s);d.setDate(d.getDate()+n);return iso(d)}
function iniSemana(s){var d=dt(s);d.setDate(d.getDate()-d.getDay());return iso(d)}
function hms(sec){sec=Math.max(0,Math.floor(sec));return p2(Math.floor(sec/3600))+':'+p2(Math.floor(sec%3600/60))+':'+p2(sec%60)}
function hm(sec){sec=Math.round(sec/60);return Math.floor(sec/60)+'h'+p2(sec%60)}
function hc(sec){sec=Math.round(sec/60);return Math.floor(sec/60)+':'+p2(sec%60)}
function numSemana(s){var d=dt(s);var t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));var dn=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-dn);var y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return Math.ceil(((t-y)/864e5+1)/7)}
function dataLonga(s){var d=dt(s);return SEMANA_L[d.getDay()]+', '+d.getDate()+' de '+MESES[d.getMonth()]}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function estrelas(sec){return Math.floor(sec/1800)}

/* ---------- dados ---------- */
var DB={mat:[],plano:[],reg:[]};
var S=null; /* sessão ativa */
var Store={db:null,modo:'?',subs:[],pronto:false,
 iniciar:function(){
  var c=window.claude;
  if(!c||typeof c.use!=='function'){Store.local();return}
  c.use('db').then(function(db){Store.db=db;Store.modo='db';
   function vigiar(col,k){return db.collection(col).onSnapshot(function(s){var arr=[];s.docs.forEach(function(d){var v=d.data();if(v)arr.push(Object.assign({},v,{id:d.id}))});DB[k]=arr;Store.pronto=true;render()},function(){toast('O banco do Painel não respondeu.')})}
   Store.subs=[vigiar('estudomat','mat'),vigiar('estudoplano','plano'),vigiar('estudoreg','reg')];
   var primeira=true;
   Store.subs.push(db.doc('estudoconfig/ativo').onSnapshot(function(d){if(!primeira)return;primeira=false;var v=d&&d.exists?(d.data()||{}):{};if(v.sessao&&!S){S=v.sessao;render();renderOv()}},function(){}));
  }).catch(function(){Store.local()});
 },
 local:function(){Store.modo='local';var d={};try{d=JSON.parse(localStorage.getItem('painel:estudos')||'{}')||{}}catch(e){}
  DB.mat=d.mat||[];DB.plano=d.plano||[];DB.reg=d.reg||[];S=d.sessao||null;Store.pronto=true;render();renderOv()},
 gravarLocal:function(){try{localStorage.setItem('painel:estudos',JSON.stringify({mat:DB.mat,plano:DB.plano,reg:DB.reg,sessao:S}))}catch(e){toast('Não consegui guardar neste navegador.')}},
 colk:{estudomat:'mat',estudoplano:'plano',estudoreg:'reg'},
 put:function(col,obj){var k=Store.colk[col],arr=DB[k],i=-1;arr.forEach(function(x,j){if(x.id===obj.id)i=j});if(i>-1)arr[i]=obj;else arr.push(obj);
  if(Store.modo==='db'){var c=JSON.parse(JSON.stringify(obj));delete c.id;return Store.db.collection(col).doc(obj.id).set(c).catch(function(){toast('Não consegui salvar. Tente de novo.')})}
  Store.gravarLocal();return Promise.resolve()},
 del:function(col,id){var k=Store.colk[col];DB[k]=DB[k].filter(function(x){return x.id!==id});
  if(Store.modo==='db')return Store.db.collection(col).doc(id).delete().catch(function(){toast('Não consegui apagar. Tente de novo.')});
  Store.gravarLocal();return Promise.resolve()},
 sessaoT:null,
 salvarSessao:function(){clearTimeout(Store.sessaoT);Store.sessaoT=setTimeout(function(){
  if(Store.modo==='db')Store.db.doc('estudoconfig/ativo').set({sessao:S?JSON.parse(JSON.stringify(S)):null}).catch(function(){});
  else Store.gravarLocal();
  try{localStorage.setItem('painel:estudos:sessao',JSON.stringify(S))}catch(e){}},400)}
};
function mat(id){for(var i=0;i<DB.mat.length;i++)if(DB.mat[i].id===id)return DB.mat[i];return null}
function matNome(id,r){var m=mat(id);return m?m.nome:(r&&r.matNome)||'Disciplina apagada'}
function matCor(id){var m=mat(id);return m?m.cor:'#A8A08C'}
function matCat(id){var m=mat(id);return m?m.cat:'pes'}
function dot(id,sz){return '<span class="es-dot" style="background:'+matCor(id)+(sz?';width:'+sz+'px;height:'+sz+'px':'')+'"></span>'}
function curto(n){return n.replace(/^Direito /,'').replace(/ · .*$/,'')}
function mats(){return DB.mat.slice().sort(function(a,b){return a.cat===b.cat?a.nome.localeCompare(b.nome):(a.cat==='fac'?-1:1)})}
function passa(id){return st.filtro==='tudo'||matCat(id)===st.filtro}
function regsDia(d){return DB.reg.filter(function(r){return r.data===d&&passa(r.mat)}).sort(function(a,b){return (a.inicio||0)-(b.inicio||0)})}
function planoDia(d){return DB.plano.filter(function(p){return p.data===d&&passa(p.mat)&&(!st.tipoF||p.tipo===st.tipoF)}).sort(function(a,b){return (a.criado||0)-(b.criado||0)})}
function regsEntre(a,b){return DB.reg.filter(function(r){return r.data>=a&&r.data<=b})}

/* ---------- estado ---------- */
var st={tab:'sem',sem:iniSemana(hoje()),filtro:'tudo',tipoF:'',dia:null,regAberto:null,mover:null,apagar:null,
 modo:'cro',dig:[0,45,0],alarme:true,som:'sino',matSel:'',assunto:'',nova:{nome:'',cat:'fac',cor:CORES.fac[0]},
 foco:false,folha:false,fim:null,descartar:false,verMais:{},matFoco:null,qPer:'mes',verObs:false,editMat:null,novaMatAberta:false,
 mes:hoje().slice(0,7),diaHist:hoje(),histF:'tudo',outro:'',mobOpen:{},pz:0,busca:'',cancelar:null};
try{var pref=JSON.parse(localStorage.getItem('painel:estudos:pref')||'{}');if(pref.som)st.som=pref.som;if(pref.alarme===false)st.alarme=false;if(pref.dig)st.dig=pref.dig;if(pref.pz)st.pz=+pref.pz}catch(e){}
function salvarPref(){try{localStorage.setItem('painel:estudos:pref',JSON.stringify({som:st.som,alarme:st.alarme,dig:st.dig,pz:st.pz}))}catch(e){}}

var root=null,ov=null;
function $(s,el){return (el||document).querySelector(s)}
function toast(t){var o=document.createElement('div');o.className='es-toast es-ov';o.textContent=t;document.body.appendChild(o);setTimeout(function(){o.remove()},2600)}
function toastAcao(t,rot,fn,ms){document.querySelectorAll('.es-toast.acao').forEach(function(x){x.remove()});var o=document.createElement('div');o.className='es-toast es-ov acao';o.setAttribute('role','status');o.innerHTML='<span>'+esc(t)+'</span><button type="button">'+ic('undo')+esc(rot)+'</button>';var tm=setTimeout(function(){o.remove()},ms||10000);o.querySelector('button').onclick=function(){clearTimeout(tm);o.remove();fn()};document.body.appendChild(o)}
function sequencia(){var dias={};DB.reg.forEach(function(r){dias[r.data]=1});var d=hoje();if(!dias[d])d=soma(d,-1);var n=0;while(dias[d]){n++;d=soma(d,-1)}return n}
function metaTotal(){return DB.mat.filter(passa_).reduce(function(x,m){return x+(+m.meta||0)},0)}
function passa_(m){return st.filtro==='tudo'||m.cat===st.filtro}
function pendentes(){var h=hoje(),de=soma(h,-14);return DB.plano.filter(function(p){return !p.feito&&p.data<h&&p.data>=de})}
function estreito(){return (root&&root.clientWidth||innerWidth)<760}

/* ---------- sessão (cronômetro/timer) ---------- */
function decorrido(){if(!S)return 0;return (S.acum||0)+(S.rodando?(Date.now()-S.desde)/1000:0)}
function restante(){return S?Math.max(0,S.alvo-decorrido()):0}
function comecar(o){
 if(S){toast('Já tem um estudo rolando. Finalize ou pause antes.');abrirFoco();return}
 if(!o.mat){toast('Escolha a disciplina primeiro.');return}
 audio();
 S={id:uid(),modo:o.modo||'cro',alvo:o.alvo||0,mat:o.mat,assunto:o.assunto||'',planoId:o.planoId||null,data:hoje(),inicio:Date.now(),desde:Date.now(),acum:0,rodando:true,
   alarme:st.alarme,som:st.som,tocou:false,fontes:[],fez:null,qt:'',ac:'',dif:'',obs:'',pz:st.pz||0,pzUlt:0,aviso:false,desc:null};
 if(S.modo==='tim'&&!(S.alvo>0)){S=null;toast('Digite quanto tempo o timer deve contar.');return}
 Store.salvarSessao();abrirFoco();render();
}
function pausar(){if(!S)return;if(S.desc){voltarDesc();return}if(S.rodando){S.acum=decorrido();S.rodando=false}else{S.desde=Date.now();S.rodando=true;audio()}Store.salvarSessao();renderOv();render()}
function cancelarSessao(){
 if(!S)return;
 if(st.cancelar!==S.id){st.cancelar=S.id;clearTimeout(st.cancT);st.cancT=setTimeout(function(){st.cancelar=null;tudo()},5000);tudo();return}
 clearTimeout(st.cancT);st.cancelar=null;var bk=JSON.parse(JSON.stringify(S));S=null;st.fim=null;st.descartar=false;fecharFoco();Store.salvarSessao();tudo();
 toastAcao('Estudo cancelado. Nada foi registrado.','Desfazer',function(){if(S){toast('Já tem outro estudo rolando.');return}S=bk;Store.salvarSessao();tudo()});
}
function pausaCurta(){if(!S)return;if(S.rodando){S.acum=decorrido();S.rodando=false}S.aviso=false;S.pzUlt=S.acum;S.desc={ate:Date.now()+300000,acabou:false};Store.salvarSessao();tudo()}
function agoraNao(){if(!S)return;S.aviso=false;S.pzUlt=decorrido();Store.salvarSessao();tudo()}
function voltarDesc(){if(!S)return;S.desc=null;S.aviso=false;if(!(S.modo==='tim'&&S.tocou)){S.desde=Date.now();S.rodando=true}audio();Store.salvarSessao();tudo()}
function lancar(d){if(!DB.mat.length){toast('Crie uma disciplina primeiro.');return}st.fim={novo:false,manual:true,id:uid(),data:d||hoje(),mat:st.matSel||mats()[0].id,assunto:'',modo:'manual',seg:0,min:'',fontes:[],fez:null,qt:'',ac:'',dif:'',obs:'',planoId:null,marcar:false,rev:[]};st.outro='';st.dia=null;renderOv();var n=ov.querySelector('[data-fim="min"]');if(n)n.focus()}
function abrirFoco(){st.foco=true;renderOv();var f=$('.es-focus');if(f&&f.requestFullscreen&&!document.fullscreenElement){try{var p=f.requestFullscreen();if(p&&p.catch)p.catch(function(){})}catch(e){}}}
function fecharFoco(){st.foco=false;st.folha=false;if(document.fullscreenElement&&document.exitFullscreen){try{document.exitFullscreen()}catch(e){}}renderOv()}
function finalizar(){
 if(!S)return;if(S.rodando){S.acum=decorrido();S.rodando=false}
 var sec=Math.round(S.acum);
 var pl=S.planoId?DB.plano.filter(function(p){return p.id===S.planoId})[0]:null;
 if(!pl){var a=(S.assunto||'').trim().toLowerCase();pl=DB.plano.filter(function(p){return p.data===S.data&&p.mat===S.mat&&!p.feito&&a&&(p.assunto||'').trim().toLowerCase()===a})[0]}
 st.fim={novo:true,id:S.id,data:S.data,mat:S.mat,assunto:S.assunto,modo:S.modo,seg:sec,inicio:S.inicio,fontes:(S.fontes||[]).slice(),fez:S.fez,qt:S.qt,ac:S.ac,dif:S.dif,obs:S.obs,planoId:pl?pl.id:null,marcar:!!pl,min:Math.round(sec/60),rev:[]};
 st.descartar=false;if(document.fullscreenElement&&document.exitFullscreen){try{document.exitFullscreen()}catch(e){}}
 st.foco=false;st.folha=false;Store.salvarSessao();renderOv();
}
function salvarFim(){
 var f=st.fim;if(!f)return;
 if(!f.mat){toast('Escolha a disciplina.');return}
 if(f.manual&&!(+f.min>0)){toast('Digite quantos minutos você estudou.');return}
 if(!f.data){toast('Escolha o dia.');return}
 var sec=f.novo?f.seg:Math.max(0,(+f.min||0)*60);
 if(!f.novo&&Math.round(f.seg/60)===(+f.min||0))sec=f.seg;
 var r={id:f.id,data:f.data,mat:f.mat,matNome:matNome(f.mat),assunto:(f.assunto||'').trim(),modo:f.modo,seg:sec,inicio:f.inicio||Date.now(),fim:Date.now(),
  fontes:f.fontes||[],fez:f.fez===true,qt:f.fez===true?(+f.qt||0):0,ac:f.fez===true?Math.min(+f.ac||0,+f.qt||0):0,dif:f.dif||'',obs:(f.obs||'').trim(),estrelas:estrelas(sec),planoId:f.planoId||null};
 if(!f.novo){var old=DB.reg.filter(function(x){return x.id===f.id})[0];if(old){r.inicio=old.inicio;r.fim=old.fim}else{r.inicio=dt(f.data).getTime()+12*3600e3;r.fim=r.inicio+sec*1000}}
 if(f.manual)r.modo='manual';
 Store.put('estudoreg',r);
 if(f.planoId&&f.marcar){var p=DB.plano.filter(function(x){return x.id===f.planoId})[0];if(p&&!p.feito){p=Object.assign({},p,{feito:true});Store.put('estudoplano',p)}}
 var rv=(f.rev||[]).slice().sort(function(a,b){return a-b});
 rv.forEach(function(n,k){Store.put('estudoplano',{id:uid(),data:soma(r.data,n),mat:r.mat,assunto:r.assunto,tipo:'Revisão',feito:false,criado:Date.now()+k,origem:r.id})});
 var extra=rv.length?' e '+rv.length+(rv.length>1?' revisões agendadas':' revisão agendada'):'';
 if(f.novo){S=null;Store.salvarSessao();toast((r.estrelas?('Registro salvo com '+r.estrelas+(r.estrelas>1?' estrelas':' estrela')):'Registro salvo')+extra)}else toast((f.manual?'Estudo lançado':'Registro atualizado')+extra);
 st.fim=null;render();renderOv();
}

/* ---------- som ---------- */
var AC=null;
function audio(){try{if(!AC){var A=window.AudioContext||window.webkitAudioContext;if(A)AC=new A()}if(AC&&AC.state==='suspended')AC.resume()}catch(e){}}
function tom(f,ini,dur,tipo,vol){var o=AC.createOscillator(),g=AC.createGain();o.type=tipo||'sine';o.frequency.value=f;g.gain.setValueAtTime(0,ini);g.gain.linearRampToValueAtTime(vol||.25,ini+.02);g.gain.exponentialRampToValueAtTime(.0001,ini+dur);o.connect(g);g.connect(AC.destination);o.start(ini);o.stop(ini+dur+.05)}
function tocar(som,vezes){audio();if(!AC)return;var t=AC.currentTime+.05;vezes=vezes||3;
 for(var k=0;k<vezes;k++){var b=t+k*1.6;
  if(som==='campainha'){tom(880,b,.35,'triangle',.22);tom(880,b+.45,.35,'triangle',.22)}
  else if(som==='gotas'){tom(1320,b,.18,'sine',.2);tom(990,b+.22,.18,'sine',.2);tom(1180,b+.44,.22,'sine',.2)}
  else{tom(660,b,1.4,'sine',.22);tom(990,b,1.2,'sine',.12);tom(1320,b+.02,.9,'sine',.06)}}}

/* ---------- relógio ---------- */
function relogio(){
 if(!S)return;
 var sec=S.modo==='tim'?restante():decorrido();
 var el=decorrido();
 if(S.modo==='tim'&&S.rodando&&restante()<=0&&!S.tocou){S.tocou=true;S.acum=S.alvo;S.rodando=false;S.aviso=false;if(S.alarme)tocar(S.som,4);Store.salvarSessao();renderOv();render();return}
 if(S.desc){var rd=Math.max(0,(S.desc.ate-Date.now())/1000);if(rd<=0&&!S.desc.acabou){S.desc.acabou=true;tocar('sino',2);Store.salvarSessao();tudo();return}sec=rd}
 else if(S.pz&&S.rodando&&!S.aviso&&el-(S.pzUlt||0)>=S.pz*60){S.aviso=true;tocar('gotas',1);Store.salvarSessao();tudo();return}
 var t=hms(sec),p=t.split(':');
 document.querySelectorAll('[data-es-num]').forEach(function(n){n.innerHTML=p[0]+'<span class="s">:</span>'+p[1]+'<span class="s">:</span>'+p[2]});
 document.querySelectorAll('[data-es-clock]').forEach(function(n){n.textContent=t});
 var e=estrelas(el);
 document.querySelectorAll('[data-es-stars]').forEach(function(n){if(+n.dataset.v!==e){n.dataset.v=e;n.innerHTML=fileiraEstrelas(e,+n.dataset.sz||26)}});
 document.querySelectorAll('[data-es-prox]').forEach(function(n){var f=1800-(el%1800);n.textContent='próxima estrela em '+hms(f).replace(/^00:/,'')});
 document.querySelectorAll('[data-es-bar]').forEach(function(n){n.style.width=Math.min(100,el/S.alvo*100)+'%'});
}
function fileiraEstrelas(n,sz){var h='';for(var i=0;i<n;i++)h+=st_(true,sz);return h+st_(false,sz,'#FFFFFF66')}
setInterval(relogio,500);
document.addEventListener('visibilitychange',relogio);

/* ---------- telas ---------- */
function cabecalho(){
 var t=[['sem','Semana','cal'],['cro','Cronômetro','clock'],['mat','Matérias','tag'],['his','Histórico','chart']];
 var h=hoje();
 return '<div class="es-top"><div><div class="es-eyebrow">'+dataLonga(h)+' · semana '+numSemana(h)+'</div><h1 class="es-h1">Meus <em>estudos</em></h1></div>'
  +'<div class="es-row" style="flex-wrap:wrap"><button class="es-btn" data-a="planejar">'+ic('plus')+'Planejar</button><button class="es-btn" data-a="lancar" title="Registrar um estudo que você fez sem o cronômetro">'+ic('pen')+'Lançar estudo</button><button class="es-btn pri" data-a="estudar">'+ic('play')+(S?'Voltar ao estudo':'Estudar agora')+'</button></div></div>'
  +(Store.modo==='local'?'<p class="es-aviso">O banco do Painel não respondeu, então por enquanto o que você registrar fica só neste navegador.</p>':'')
  +'<div class="es-tabs" role="tablist">'+t.map(function(x){return '<button class="es-tab" data-tab="'+x[0]+'" aria-pressed="'+(st.tab===x[0])+'">'+ic(x[2])+x[1]+'</button>'}).join('')+'</div>';
}
function regPill(r){return '<button class="es-reg" data-dia="'+r.data+'" data-reg="'+r.id+'" title="'+esc(matNome(r.mat,r)+(r.assunto?' · '+r.assunto:''))+'">'+dot(r.mat)+'<span class="nm">'+esc(curto(matNome(r.mat,r)))+'</span><span class="t">'+hc(r.seg)+'</span>'+(r.estrelas?'<span class="s">'+st_(true,11)+r.estrelas+'</span>':'')+'</button>'}
function plItem(p){return '<div class="es-pl '+matCat(p.mat)+(p.feito?' feito':'')+'" title="'+esc(matNome(p.mat)+(p.assunto?' · '+p.assunto:''))+'" style="border-left:4px solid '+matCor(p.mat)+'"><button class="es-ck" data-feito="'+p.id+'" aria-label="'+(p.feito?'Desmarcar':'Marcar como feito')+'">'+(p.feito?ic('chk'):'')+'</button><span class="tx"><span class="m">'+esc(matNome(p.mat))+'</span>'+(p.assunto?'<span class="a">'+esc(p.assunto)+'</span>':'')+(p.tipo?'<span class="tg">'+ic('tag')+esc(p.tipo)+'</span>':'')+'</span></div>'}
function resumo(){
 var seq=sequencia(),mt=metaTotal();
 var a=st.sem,b=soma(a,6),rs=regsEntre(a,b).filter(function(r){return passa(r.mat)});
 var tot=0,fac=0,est=0,pm={};rs.forEach(function(r){tot+=r.seg;est+=r.estrelas||0;if(matCat(r.mat)==='fac')fac+=r.seg;pm[r.mat]=(pm[r.mat]||0)+r.seg});
 var pl=DB.plano.filter(function(p){return p.data>=a&&p.data<=b&&passa(p.mat)}),pf=pl.filter(function(p){return p.feito}).length;
 var split=Object.keys(pm).map(function(k){return '<i style="width:'+(pm[k]/tot*100)+'%;background:'+matCor(k)+'"></i>'}).join('');
 var pf_=tot?Math.round(fac/tot*100):0;
 if(estreito())return '<div class="es-sum" style="grid-template-columns:1fr 1fr 1fr"><div class="es-card"><div class="es-k">Semana</div><div class="es-v">'+hm(tot)+'</div>'+(mt?'<div class="es-split"><i style="width:'+Math.min(100,tot/(mt*36))+'%;background:var(--es-mar)"></i></div>':'')+'</div><div class="es-card"><div class="es-k">Estrelas</div><div class="es-v" style="color:var(--es-mag)">'+st_(true,20)+'<span style="color:var(--es-tit)">'+est+'</span></div></div><div class="es-card"><div class="es-k">Seguidos</div><div class="es-v"><span class="es-fogo">'+ic('fire')+'</span>'+seq+'<small>'+(seq===1?'dia':'dias')+'</small></div></div></div>';
 return '<div class="es-sum">'
 +'<div class="es-card"><div class="es-k">Nesta semana</div><div class="es-v">'+hm(tot)+(mt?'<small>de '+mt+'h de meta</small>':'')+'</div>'+(mt?'<div class="es-split"><i style="width:'+Math.min(100,tot/(mt*36))+'%;background:var(--es-mar)"></i></div>':'<div class="es-split">'+split+'</div>')+(tot?'<div class="es-fp">'+(pf_?'<span><i style="background:#9FB4E6"></i>Faculdade '+pf_+'%</span>':'')+(100-pf_?'<span><i style="background:#F2A9C6"></i>Pessoal '+(100-pf_)+'%</span>':'')+'</div>':'')+'</div>'
 +'<div class="es-card"><div class="es-k">Estrelas da semana</div><div class="es-v" style="color:var(--es-mag)">'+st_(true,22)+'<span style="color:var(--es-tit)">'+est+'</span><small>uma a cada 30 min</small></div></div>'
 +'<div class="es-card"><div class="es-k">Dias seguidos estudando</div><div class="es-v"><span class="es-fogo">'+ic('fire')+'</span>'+seq+'<small>'+(seq===1?'dia':'dias')+'</small></div>'+(seq&&!DB.reg.some(function(r){return r.data===hoje()})?'<div class="es-muted" style="margin-top:6px">Estude hoje para manter a sequência.</div>':seq?'<div class="es-muted" style="margin-top:6px">Hoje já conta.</div>':'<div class="es-muted" style="margin-top:6px">Um estudo hoje começa a sequência.</div>')+'</div>'
 +'<div class="es-card"><div class="es-k">Planejado feito</div><div class="es-v">'+pf+'<small>de '+pl.length+(pl.length===1?' item':' itens')+'</small></div><div class="es-split">'+(pl.length?'<i style="width:'+(pf/pl.length*100)+'%;background:var(--es-verde)"></i>':'')+'</div></div></div>';
}
function filtros(){
 return '<div class="es-row" style="flex-wrap:wrap"><button class="es-chip" data-filtro="tudo" aria-pressed="'+(st.filtro==='tudo')+'">Tudo</button><button class="es-chip fac" data-filtro="fac" aria-pressed="'+(st.filtro==='fac')+'"><span class="es-dot" style="background:#3E5BA9"></span>Faculdade</button><button class="es-chip pes" data-filtro="pes" aria-pressed="'+(st.filtro==='pes')+'"><span class="es-dot" style="background:#D24F86"></span>Pessoal</button>'
 +(estreito()?'':'<select class="es-inp" data-tipof style="width:auto;min-height:30px;padding:3px 8px;font-size:13px;border-radius:20px"><option value="">Todos os tipos</option>'+TIPOS.map(function(t){return '<option'+(st.tipoF===t?' selected':'')+'>'+t+'</option>'}).join('')+'</select>')+'</div>';
}
function telaSemana(){
 var a=st.sem,b=soma(a,6),da=dt(a),db_=dt(b),h=hoje();
 var rot=da.getMonth()===db_.getMonth()?da.getDate()+' – '+db_.getDate()+' de '+MESES[db_.getMonth()]:da.getDate()+' de '+MESES[da.getMonth()].slice(0,3)+' – '+db_.getDate()+' de '+MESES[db_.getMonth()].slice(0,3);
 var tb='<div class="es-toolbar"><div class="es-row"><button class="es-btn sm" data-a="semhoje">Hoje</button><button class="es-btn sm ghost" data-a="semant" aria-label="Semana anterior">'+ic('left')+'</button><b style="color:var(--es-tit)">'+rot+'</b><button class="es-btn sm ghost" data-a="semprox" aria-label="Próxima semana">'+ic('right')+'</button></div>'+filtros()+'</div>';
 var pn=pendentes().length;if(pn)tb+='<div class="es-pend">'+ic('rep')+'<span>'+(pn===1?'Ficou 1 item planejado sem fazer':'Ficaram '+pn+' itens planejados sem fazer')+' nos últimos dias.</span><button class="es-btn sm" data-a="pendentes">Trazer para hoje</button></div>';
 var vaz=!DB.mat.length?'<div class="es-card es-vazio-card" style="margin-bottom:12px"><b style="color:var(--es-tit)">Comece criando as suas disciplinas.</b><br>Você digita o nome uma vez, escolhe se é da Faculdade ou Pessoal e a cor.<div style="margin-top:10px"><button class="es-btn pri" data-a="irnova">'+ic('plus')+'Criar disciplina</button></div></div>':'';
 var dias=[];for(var i=0;i<7;i++)dias.push(soma(a,i));
 if(estreito()){
  return resumo()+tb+vaz+dias.map(function(d){var rs=regsDia(d),ps=planoDia(d),ehh=d===h,ab=st.mobOpen[d]!==undefined?st.mobOpen[d]:ehh,es=rs.reduce(function(x,r){return x+(r.estrelas||0)},0);
   return '<div class="es-mday'+(ehh?' hoje':'')+'"><button class="es-mh" data-mob="'+d+'"><span class="n">'+dt(d).getDate()+'</span><span class="w">'+SEMANA[dt(d).getDay()].toLowerCase()+(ehh?' · hoje':'')+'</span><span class="r">'+(es?'<span class="es-stars">'+st_(true)+es+'</span>':'')+(ps.length?'<span class="es-muted">'+ps.filter(function(p){return p.feito}).length+'/'+ps.length+'</span>':'')+ic(ab?'shrink':'exp')+'</span></button>'
   +(ab?'<div class="es-mbody"><div class="es-lbl">Estudado</div>'+(rs.length?rs.map(regPill).join(''):'<div class="es-vazio">nada ainda</div>')+'<div class="es-lbl">Planejado</div>'+ps.map(plItem).join('')+'<button class="es-add" data-dia="'+d+'" data-addfoco="1">+ planejar</button><button class="es-btn sm ghost" data-dia="'+d+'">'+ic('exp')+'Abrir o dia</button></div>'
     :(ps.length||rs.length?'<div class="es-mchips">'+ps.map(function(p){return '<span class="es-chip '+matCat(p.mat)+'" style="font-size:11.5px;padding:2px 8px">'+dot(p.mat)+esc(curto(matNome(p.mat)))+'</span>'}).join('')+'</div>':''))+'</div>'}).join('');
 }
 return resumo()+tb+vaz+'<div class="es-week">'+dias.map(function(d){var rs=regsDia(d),ps=planoDia(d),ehh=d===h;
  return '<div class="es-day'+(ehh?' hoje':'')+'"><div class="es-dh"><span class="w">'+(ehh?'<span class="es-hj">HOJE</span>':SEMANA[dt(d).getDay()])+'</span><span class="es-row" style="gap:6px"><span class="n">'+dt(d).getDate()+'</span><button class="es-exp" data-dia="'+d+'" aria-label="Abrir o dia">'+ic('exp')+'</button></span></div>'
  +'<div class="es-lbl">Estudado</div>'+(rs.length?rs.map(regPill).join(''):'<div class="es-vazio">nada ainda</div>')
  +'<div class="es-lbl">Planejado</div>'+ps.map(plItem).join('')+'<button class="es-add" data-dia="'+d+'" data-addfoco="1">+ planejar</button></div>'}).join('')+'</div>';
}
function opcoesMat(sel,vazio){var h=vazio?'<option value="">'+vazio+'</option>':'';var g={fac:'Faculdade',pes:'Pessoal'};['fac','pes'].forEach(function(c){var l=mats().filter(function(m){return m.cat===c});if(l.length)h+='<optgroup label="'+g[c]+'">'+l.map(function(m){return '<option value="'+m.id+'"'+(m.id===sel?' selected':'')+'>'+esc(m.nome)+'</option>'}).join('')+'</optgroup>'});return h}
function corLivre(at,cor,lista){var fora=lista.indexOf(cor)<0;return '<label class="es-cust'+(fora?' on':'')+'" title="Escolher outra cor" style="'+(fora?'background:'+cor:'')+'"><input type="color" data-'+at+' value="'+esc(cor||'#3E5BA9')+'" aria-label="Escolher outra cor">'+(fora?'':'<span>+</span>')+'</label>'}
function formNova(){var n=st.nova;
 return '<div class="es-card"><h2 style="font-size:15px;margin-bottom:6px">Nova disciplina</h2><div class="es-muted" style="margin-bottom:8px">Digite uma vez e salve. Depois ela aparece na lista.</div>'
 +'<input class="es-inp" data-nova="nome" placeholder="Ex.: Direito Tributário" value="'+esc(n.nome)+'" maxlength="60">'
 +'<span class="es-fl">É de</span><div class="es-seg"><button data-novacat="fac" aria-pressed="'+(n.cat==='fac')+'">Faculdade</button><button data-novacat="pes" aria-pressed="'+(n.cat==='pes')+'">Pessoal</button></div>'
 +'<span class="es-fl">Cor</span><div class="es-sw">'+CORES[n.cat].map(function(c){return '<button data-novacor="'+c+'" style="background:'+c+'" aria-label="Cor '+c+'" aria-pressed="'+(n.cor===c)+'"></button>'}).join('')+corLivre('novacorx',n.cor,CORES[n.cat])+'</div>'
 +'<span class="es-fl">Meta por semana <span class="es-muted" style="font-weight:500">(horas, se quiser)</span></span><input class="es-inp" data-nova="meta" inputmode="decimal" placeholder="Ex.: 4" value="'+esc(n.meta||'')+'" style="max-width:120px;display:block">'
 +'<button class="es-btn pri sm" data-a="salvarmat" style="margin-top:12px">Salvar disciplina</button></div>'}
function ultimos(){var l=DB.reg.slice().sort(function(a,b){return (b.inicio||0)-(a.inicio||0)}),n=st.verMais.ult?20:5;
 return '<div class="es-card"><h2 style="font-size:15px;margin-bottom:4px">Últimos registros</h2>'+(l.length?l.slice(0,n).map(function(r){return '<button class="es-li" style="width:100%;text-align:left" data-dia="'+r.data+'" data-reg="'+r.id+'">'+dot(r.mat)+'<span class="nm">'+esc(curto(matNome(r.mat,r)))+(r.assunto?' · '+esc(r.assunto):'')+'</span><span class="t">'+hc(r.seg)+'</span><span class="es-stars">'+st_(true)+(r.estrelas||0)+'</span></button>'}).join('')
 +(l.length>n?'<button class="es-more" data-mais="ult">ver anteriores '+ic('right')+'</button>':''):'<div class="es-muted" style="padding:8px 0">Seus estudos registrados aparecem aqui.</div>')+'</div>'}
function telaCro(){
 var esq;
 if(S){var e=decorrido();
  esq='<div class="es-card" style="text-align:center"><div class="es-eyebrow">'+(S.modo==='tim'?'timer · faltam':'cronômetro')+'</div><div class="es-row" style="justify-content:center;margin:6px 0">'+dot(S.mat)+'<b style="color:var(--es-tit)">'+esc(matNome(S.mat))+'</b>'+(S.assunto?'<span class="es-muted">· '+esc(S.assunto)+'</span>':'')+'</div>'
  +'<div class="es-big" data-es-clock style="margin:14px 0 8px">'+hms(S.modo==='tim'?restante():e)+'</div><div class="es-stars" style="justify-content:center;display:flex" data-es-stars data-sz="18" data-v="-1"></div>'
  +(S.modo==='tim'&&S.tocou?'<div style="margin-top:10px;font-weight:700;color:var(--es-vinho)">Tempo concluído</div>':'')
  +'<div class="es-row" style="justify-content:center;margin-top:16px;flex-wrap:wrap"><button class="es-btn" data-a="foco">'+ic('exp')+'Tela cheia</button>'+(S.modo==='tim'&&S.tocou?'':'<button class="es-btn" data-a="pausar">'+ic(S.rodando?'pause':'play')+(S.rodando?'Pausar':'Continuar')+'</button>')+'<button class="es-btn pri" data-a="finalizar">'+ic('stop')+'Finalizar e registrar</button></div>'+avisoPz(false)+'<button class="es-btn sm ghost perigo" data-a="cancelar" style="margin-top:12px">'+ic('x')+(st.cancelar===S.id?'Cancelar mesmo? Toque de novo':'Cancelar estudo sem registrar')+'</button></div>';
 }else{
  var tim=st.modo==='tim';
  esq='<div class="es-card"><div class="es-mode"><button data-modo="cro" aria-pressed="'+!tim+'"><b>'+ic('clock')+'Cronômetro</b><span>conta pra frente, sem limite</span></button><button data-modo="tim" aria-pressed="'+tim+'"><b>'+ic('timer')+'Timer</b><span>você digita o tempo e ele avisa</span></button></div>'
  +(tim?'<div class="es-dig"><label><input inputmode="numeric" maxlength="2" data-dig="0" value="'+p2(st.dig[0])+'" aria-label="Horas"><small>horas</small></label><span class="sep">:</span><label><input inputmode="numeric" maxlength="2" data-dig="1" value="'+p2(st.dig[1])+'" aria-label="Minutos"><small>minutos</small></label><span class="sep">:</span><label><input inputmode="numeric" maxlength="2" data-dig="2" value="'+p2(st.dig[2])+'" aria-label="Segundos"><small>segundos</small></label></div>'
   +'<div class="es-quick">'+[[15,'15 min'],[25,'25 min'],[45,'45 min'],[60,'1 h'],[90,'1h30']].map(function(q){var on=st.dig[0]*60+st.dig[1]===q[0]&&!st.dig[2];return '<button class="es-chip'+(on?' on':'')+'" data-quick="'+q[0]+'">'+q[1]+'</button>'}).join('')+'</div>'
   +'<div class="es-row" style="justify-content:center;margin:8px 0 2px;gap:10px;flex-wrap:wrap"><button class="es-tog" data-a="alarme" aria-pressed="'+st.alarme+'" aria-label="Alarme ao terminar"></button><span style="font-size:13.5px;font-weight:600">Alarme ao terminar</span><select class="es-inp" data-som style="width:auto;min-height:30px;padding:3px 8px;font-size:13px;border-radius:20px">'+Object.keys(SONS).map(function(k){return '<option value="'+k+'"'+(st.som===k?' selected':'')+'>'+SONS[k]+'</option>'}).join('')+'</select><button class="es-btn sm ghost" data-a="ouvir">'+ic('sound')+'ouvir</button></div>'
   :'<div class="es-big" style="margin:18px 0 6px">00:00:00</div><div class="es-muted" style="text-align:center">horas · minutos · segundos, sem tempo definido</div>')
  +'<div class="es-row" style="justify-content:center;margin:12px 0 0;gap:8px;flex-wrap:wrap"><span class="es-row" style="gap:6px;font-size:13.5px;font-weight:600">'+ic('cafe')+'Lembrete de pausa</span><select class="es-inp" data-pz style="width:auto;min-height:30px;padding:3px 8px;font-size:13px;border-radius:20px">'+[[0,'desligado'],[25,'a cada 25 min'],[45,'a cada 45 min'],[50,'a cada 50 min'],[60,'a cada 1 hora']].map(function(o){return '<option value="'+o[0]+'"'+(+st.pz===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></div>'
  +'<span class="es-fl">Disciplina</span>'+(DB.mat.length?'<select class="es-inp" data-matsel>'+opcoesMat(st.matSel,'Escolha a disciplina')+'</select>':'<div class="es-muted">Crie a primeira disciplina no quadro ao lado.</div>')
  +'<span class="es-fl">Assunto</span><input class="es-inp" data-assunto placeholder="O que você vai estudar agora" value="'+esc(st.assunto)+'" maxlength="120">'
  +'<div class="es-row" style="margin-top:14px;gap:8px"><button class="es-btn pri" data-a="comecar" style="flex:1;justify-content:center;padding:11px!important">'+ic('play')+'Começar</button></div></div>';
 }
 var ph=DB.plano.filter(function(p){return p.data===hoje()&&!p.feito}).sort(function(a,b){return (a.criado||0)-(b.criado||0)});
 if(!S&&ph.length)esq+='<div class="es-card"><h2 style="font-size:15px;margin-bottom:8px">Planejado para hoje</h2>'+ph.slice(0,st.verMais.ph?30:5).map(function(p){return '<div class="es-pli '+matCat(p.mat)+'" style="border-left:4px solid '+matCor(p.mat)+'"><span class="tx"><b>'+esc(matNome(p.mat))+'</b><span>'+esc([p.assunto,p.tipo].filter(Boolean).join(' · '))+'</span></span><span class="ac"><button class="es-ab go" data-play="'+p.id+'" aria-label="Começar agora" title="Começar agora">'+ic('play')+'</button></span></div>'}).join('')+(ph.length>5&&!st.verMais.ph?'<button class="es-more" data-mais="ph">ver mais '+ic('right')+'</button>':'')+'</div>';
 esq+='<button class="es-btn ghost es-lanca" data-a="lancar">'+ic('pen')+'Esqueceu de ligar o cronômetro? Lance o estudo aqui</button>';
 return '<div class="es-cgrid"><div class="es-col">'+esq+'</div><div class="es-col">'+formNova()+ultimos()+'</div></div>';
}
function avisoPz(esc_){if(!S)return '';
 if(S.desc)return '<div class="es-pzav'+(esc_?' esc':'')+'">'+ic('cafe')+'<span>'+(S.desc.acabou?'A pausa acabou. Bora voltar?':'Pausa de 5 minutos. Levante, beba água, olhe para longe.')+'</span><button class="es-btn sm pri" data-a="voltardesc">'+(S.desc.acabou?'Voltar a estudar':'Voltar agora')+'</button></div>';
 if(S.aviso)return '<div class="es-pzav'+(esc_?' esc':'')+'">'+ic('cafe')+'<span>Você está estudando há '+Math.round((decorrido()-(S.pzUlt||0))/60)+' min. Que tal uma pausa curta?</span><button class="es-btn sm pri" data-a="pausacurta">Pausa de 5 min</button><button class="es-btn sm" data-a="agoranao">Agora não</button></div>';
 return ''}
function telaMat(){
 var h=hoje(),a=iniSemana(h),b=soma(a,6),mi=h.slice(0,7);
 var lista=mats();
 if(!st.matFoco&&lista.length)st.matFoco=lista[0].id;
 var dados=lista.map(function(m){var sw=DB.reg.filter(function(r){return r.mat===m.id&&r.data>=a&&r.data<=b}),sm=DB.reg.filter(function(r){return r.mat===m.id&&r.data.slice(0,7)===mi});return {m:m,sw:sw,ts:sw.reduce(function(x,r){return x+r.seg},0),tm:sm.reduce(function(x,r){return x+r.seg},0)}});
 var maxS=Math.max(3600*3,Math.max.apply(null,dados.map(function(d){return Math.max(d.ts,(+d.m.meta||0)*3600)}).concat([0]))),maxM=Math.max(3600*6,Math.max.apply(null,dados.map(function(d){return d.tm}).concat([0])));
 var esq='<div class="es-card"><div class="es-row" style="justify-content:space-between;margin-bottom:6px"><h2>Disciplinas</h2><button class="es-btn sm" data-a="novamat">'+ic('plus')+'Nova</button></div>'
  +(st.novaMatAberta?formNova().replace('es-card','es-edit'):'')
  +(lista.length?'<div class="es-mat hdr-only" style="padding:4px"><span></span><span class="es-colh">disciplina</span><span class="es-colh">semana</span><span class="es-colh">mês</span><span></span></div>':'<div class="es-muted" style="padding:10px 0">Nenhuma disciplina ainda.</div>')
  +dados.map(function(d){var m=d.m;
   if(st.editMat===m.id)return '<div class="es-edit"><input class="es-inp" data-ed="nome" value="'+esc(m.nome)+'" maxlength="60"><span class="es-fl">É de</span><div class="es-seg"><button data-edcat="fac" aria-pressed="'+(m.cat==='fac')+'">Faculdade</button><button data-edcat="pes" aria-pressed="'+(m.cat==='pes')+'">Pessoal</button></div><span class="es-fl">Cor</span><div class="es-sw">'+CORES[m.cat==='fac'?'fac':'pes'].map(function(c){return '<button data-edcor="'+c+'" style="background:'+c+'" aria-pressed="'+(m.cor===c)+'" aria-label="Cor"></button>'}).join('')+corLivre('edcorx',m.cor,CORES[m.cat==='fac'?'fac':'pes'])+'</div><span class="es-fl">Meta por semana <span class="es-muted" style="font-weight:500">(horas, deixe vazio para não ter)</span></span><input class="es-inp" data-ed="meta" inputmode="decimal" value="'+esc(m.meta||'')+'" style="max-width:120px;display:block"><div class="es-row" style="margin-top:12px;justify-content:space-between;flex-wrap:wrap"><button class="es-btn sm ghost perigo" data-a="apagarmat">'+ic('trash')+(st.apagar==='mat'+m.id?'Apagar mesmo? (os registros ficam)':'Apagar disciplina')+'</button><span class="es-row"><button class="es-btn sm" data-a="cancelarmat">Cancelar</button><button class="es-btn sm pri" data-a="okmat">Salvar</button></span></div></div>';
   var segs=d.sw.sort(function(x,y){return x.data<y.data?-1:1}).map(function(r){return '<i style="width:calc('+(r.seg/maxS*100)+'% - 2px);background:'+m.cor+'"></i>'}).join('');
   return '<div class="es-mat'+(st.matFoco===m.id?' sel':'')+'" role="button" tabindex="0" data-matfoco="'+m.id+'">'+'<span class="es-dot" style="background:'+m.cor+';width:14px;height:14px"></span><span class="nm"><b>'+esc(m.nome)+'</b><span class="es-chip '+m.cat+'" style="font-size:11px;padding:1px 8px">'+(m.cat==='fac'?'Faculdade':'Pessoal')+'</span></span>'
   +'<span class="es-hb hbw"><span class="tr" title="semana">'+segs+(m.meta?'<em class="es-meta" style="left:'+Math.min(100,m.meta*3600/maxS*100)+'%" title="meta"></em>':'')+'</span><b class="es-hn">'+hm(d.ts)+(m.meta?'<small> / '+m.meta+'h</small>':'')+'</b></span><span class="es-hb hbw"><span class="tr" title="mês"><i style="width:'+(d.tm/maxM*100)+'%;background:'+m.cor+'99"></i></span><b class="es-hn">'+hm(d.tm)+'</b></span>'
   +'<button class="es-ab" data-editmat="'+m.id+'" aria-label="Editar disciplina">'+ic('edit')+'</button></div>'}).join('')
  +(lista.length?'<div class="es-muted" style="margin-top:8px">Cada pedacinho da barra da semana é um registro. Toque numa disciplina para ver os assuntos.</div>':'')+'</div>';
 var dir='';
 var m=mat(st.matFoco);
 if(m){var rs=DB.reg.filter(function(r){return r.mat===m.id&&(st.qPer==='tudo'||r.data.slice(0,7)===mi)});
  var q=rs.filter(function(r){return r.fez&&r.qt>0}),qt=0,ac=0,por={};
  q.forEach(function(r){qt+=r.qt;ac+=r.ac;var k=(r.assunto||'Sem assunto').trim(),kk=k.toLowerCase();if(!por[kk])por[kk]={n:k,qt:0,ac:0};por[kk].qt+=r.qt;por[kk].ac+=r.ac});
  var ks=Object.keys(por).sort(function(x,y){return por[x].ac/por[x].qt-por[y].ac/por[y].qt});
  var obs=rs.filter(function(r){return r.obs}).sort(function(x,y){return (y.inicio||0)-(x.inicio||0)}),no=st.verMais.obs?30:5;
  dir='<div class="es-card"><div class="es-row" style="justify-content:space-between;align-items:flex-start"><div><div class="es-eyebrow">questões por assunto</div><h2 class="es-row">'+dot(m.id)+esc(m.nome)+'</h2></div><select class="es-inp" data-qper style="width:auto;min-height:30px;padding:3px 8px;font-size:13px;border-radius:20px"><option value="mes"'+(st.qPer==='mes'?' selected':'')+'>Este mês</option><option value="tudo"'+(st.qPer==='tudo'?' selected':'')+'>Desde o começo</option></select></div>'
  +'<div class="es-kv"><div><small>Feitas</small><b>'+qt+'</b></div><div><small>Certas</small><b>'+ac+'</b></div><div><small>Aproveitamento</small><b>'+(qt?Math.round(ac/qt*100)+'%':'–')+'</b></div></div>'
  +(ks.length?'<div class="es-qa" style="padding:2px 0"><span class="es-colh">assunto</span><span class="es-colh">acertos</span><span></span></div>'+ks.map(function(k){var x=por[k],pc=x.ac/x.qt;return '<div class="es-qa"><span><b>'+esc(x.n)+'</b>'+(pc<.6?'<span class="es-rever">rever</span>':'')+'<br><span class="es-muted">'+x.ac+' de '+x.qt+'</span></span><span class="tr"><i style="width:'+(pc*100)+'%;background:'+(pc<.6?'#E79AB9':m.cor)+'"></i></span><b style="text-align:right">'+Math.round(pc*100)+'%</b></div>'}).join(''):'<div class="es-muted" style="padding:6px 0">Ainda sem questões registradas'+(st.qPer==='mes'?' neste mês':'')+'.</div>')
  +(obs.length?'<button class="es-more" data-a="verobs">'+(st.verObs?'esconder observações':'ver observações dos erros e acertos')+' '+ic('right')+'</button>'+(st.verObs?obs.slice(0,no).map(function(r){return '<div class="es-obs" style="margin-top:8px"><b style="color:var(--es-vinho)">'+dt(r.data).getDate()+'/'+p2(dt(r.data).getMonth()+1)+(r.assunto?' · '+esc(r.assunto):'')+':</b> '+esc(r.obs)+'</div>'}).join('')+(obs.length>no?'<button class="es-more" data-mais="obs">ver anteriores '+ic('right')+'</button>':''):''):'')+'</div>';
 }
 return '<div class="es-mgrid"><div class="es-col">'+esq+'</div><div class="es-col">'+(dir||formNova())+'</div></div>';
}
function telaHist(){
 var a=st.mes.split('-'),y=+a[0],mo=+a[1]-1,pri=new Date(y,mo,1),ult=new Date(y,mo+1,0).getDate(),h=hoje();
 function ok(r){return st.histF==='tudo'||matCat(r.mat)===st.histF}
 var cells=SEMANA.map(function(w){return '<div class="wd">'+(estreito()?w.charAt(0):w)+'</div>'}).join('');
 for(var i=0;i<pri.getDay();i++)cells+='<div class="es-cd out"></div>';
 var totM=0,estM=0,diasCom=0;
 for(var d=1;d<=ult;d++){var ds=y+'-'+p2(mo+1)+'-'+p2(d),rs=DB.reg.filter(function(r){return r.data===ds&&ok(r)}),tot=rs.reduce(function(x,r){return x+r.seg},0),es=rs.reduce(function(x,r){return x+(r.estrelas||0)},0);
  totM+=tot;estM+=es;if(tot)diasCom++;var pm={};rs.forEach(function(r){pm[r.mat]=(pm[r.mat]||0)+r.seg});
  cells+='<button class="es-cd'+(ds===st.diaHist?' sel':'')+(ds===h?' hj':'')+'" data-hdia="'+ds+'"><span class="n"><span>'+d+'</span>'+(es?'<span class="s">'+st_(true,11)+es+'</span>':'')+'</span>'+(tot?'<span class="h">'+hm(tot)+'</span><span class="bars">'+Object.keys(pm).map(function(k){return '<i style="flex:'+pm[k]+';background:'+matCor(k)+'"></i>'}).join('')+'</span>':'')+'</button>'}
 var usadas={};DB.reg.forEach(function(r){if(r.data.slice(0,7)===st.mes&&ok(r))usadas[r.mat]=1});
 var esq='<div class="es-card"><div class="es-row" style="justify-content:space-between;margin-bottom:10px;flex-wrap:wrap"><div class="es-row"><button class="es-btn sm ghost" data-a="mesant" aria-label="Mês anterior">'+ic('left')+'</button><h2>'+cap(MESES[mo])+' de '+y+'</h2><button class="es-btn sm ghost" data-a="mesprox" aria-label="Próximo mês">'+ic('right')+'</button></div><div class="es-row"><button class="es-chip" data-histf="tudo" aria-pressed="'+(st.histF==='tudo')+'">Tudo</button><button class="es-chip fac" data-histf="fac" aria-pressed="'+(st.histF==='fac')+'">Faculdade</button><button class="es-chip pes" data-histf="pes" aria-pressed="'+(st.histF==='pes')+'">Pessoal</button></div></div>'
  +'<div class="es-cal">'+cells+'</div><div class="es-legend">'+Object.keys(usadas).map(function(k){return '<span class="es-row" style="gap:5px">'+dot(k)+esc(matNome(k))+'</span>'}).join('')+'</div></div>';
 var busca='<div class="es-busca">'+ic('search')+'<input class="es-inp" data-busca placeholder="Buscar assunto, disciplina ou observação" value="'+esc(st.busca)+'">'+(st.busca?'<button class="es-ab" data-a="limparbusca" aria-label="Limpar busca">'+ic('x')+'</button>':'')+'</div>';
 if(st.busca.trim()){var qb=st.busca.trim().toLowerCase(),res=DB.reg.filter(function(r){return ok(r)&&[matNome(r.mat,r),r.assunto,r.obs,(r.fontes||[]).join(' ')].join(' ').toLowerCase().indexOf(qb)>-1}).sort(function(x,z){return x.data<z.data?1:x.data>z.data?-1:(z.inicio||0)-(x.inicio||0)}),nb=st.verMais.busca?60:8,tb_=res.reduce(function(x,r){return x+r.seg},0);
  return '<div class="es-hgrid"><div class="es-col">'+esq+'</div><div class="es-col"><div class="es-card">'+busca+'<div class="es-muted" style="margin:10px 0 8px">'+(res.length?res.length+(res.length>1?' registros':' registro')+' · '+hm(tb_)+' no total':'Nada encontrado.')+'</div>'
  +res.slice(0,nb).map(function(r){return '<button class="es-rc" style="display:block;width:100%;text-align:left" data-dia="'+r.data+'" data-reg="'+r.id+'"><span class="r1">'+dot(r.mat)+'<b>'+esc(curto(matNome(r.mat,r)))+'</b><span class="es-muted">'+dt(r.data).getDate()+'/'+p2(dt(r.data).getMonth()+1)+'/'+r.data.slice(2,4)+'</span><span class="t">'+hc(r.seg)+'</span></span><span class="es-muted" style="display:block;padding:0 11px 9px">'+esc([r.assunto,r.obs].filter(Boolean).join(' · ').slice(0,140))+'</span></button>'}).join('')
  +(res.length>nb?'<button class="es-more" data-mais="busca">ver mais '+ic('right')+'</button>':'')+'</div></div></div>'}
 var sel=st.diaHist,rs=DB.reg.filter(function(r){return r.data===sel&&ok(r)}).sort(function(x,z){return (x.inicio||0)-(z.inicio||0)}),tot=rs.reduce(function(x,r){return x+r.seg},0),es=rs.reduce(function(x,r){return x+(r.estrelas||0)},0),n=st.verMais.hist?50:5;
 var dir='<div class="es-card">'+busca+'<div class="es-eyebrow" style="margin-top:12px">dia selecionado</div><h2>'+cap(dataLonga(sel))+'</h2><div class="es-row" style="margin:4px 0 10px;flex-wrap:wrap">'+(es?'<span class="es-stars">'+st_(true)+es+'</span>':'')+'<span class="es-muted">'+(tot?hm(tot)+' estudadas':'sem registros')+'</span></div>'
  +rs.slice(0,n).map(function(r){return '<button class="es-rc" style="display:block;width:100%;text-align:left" data-dia="'+r.data+'" data-reg="'+r.id+'"><span class="r1">'+dot(r.mat)+'<b>'+esc(matNome(r.mat,r))+'</b><span class="t">'+hms(r.seg)+'</span></span><span class="es-muted" style="display:block;padding:0 11px 9px">'+[r.assunto,(r.fontes||[]).join(', '),r.fez?r.qt+' questões, '+r.ac+' certas':''].filter(Boolean).map(esc).join(' · ')+'</span></button>'}).join('')
  +(rs.length>n?'<button class="es-more" data-mais="hist">ver anteriores '+ic('right')+'</button>':'')
  +'<div class="es-sec" style="margin:12px 0 0;background:var(--es-dest)"><div class="es-eyebrow" style="margin-bottom:6px">'+(st.mes===h.slice(0,7)?'mês até agora':'no mês')+'</div><div class="es-row" style="justify-content:space-between;font-size:13.5px"><span>Total</span><b style="color:var(--es-tit)">'+hm(totM)+'</b></div><div class="es-row" style="justify-content:space-between;font-size:13.5px;margin-top:4px"><span>Estrelas</span><b style="color:var(--es-mag)">'+estM+'</b></div><div class="es-row" style="justify-content:space-between;font-size:13.5px;margin-top:4px"><span>Dias com estudo</span><b style="color:var(--es-tit)">'+diasCom+'</b></div></div></div>';
 return '<div class="es-hgrid"><div class="es-col">'+esq+'</div><div class="es-col">'+dir+'</div></div>';
}
function render(){
 if(!root)return;
 var ae=document.activeElement,keep=ae&&root.contains(ae)&&ae.matches('input,textarea')?{sel:Object.keys(ae.dataset).map(function(k){return '[data-'+k.replace(/[A-Z]/g,function(c){return '-'+c.toLowerCase()})+(ae.dataset[k]?'="'+ae.dataset[k]+'"':'')+']'}).join(''),s:ae.selectionStart}:null;
 var corpo=!Store.pronto?'<div class="es-card es-vazio-card" style="margin-top:14px">Carregando seus estudos…</div>':st.tab==='cro'?telaCro():st.tab==='mat'?telaMat():st.tab==='his'?telaHist():telaSemana();
 root.innerHTML='<div class="es">'+cabecalho()+corpo+'</div>';
 if(keep&&keep.sel){var n=root.querySelector(keep.sel);if(n){n.focus();try{n.setSelectionRange(keep.s,keep.s)}catch(e){}}}
 relogio();
}

/* ---------- camadas por cima (dia, foco, finalizar, mini) ---------- */
function telaDia(){var d=st.dia,rs=DB.reg.filter(function(r){return r.data===d}).sort(function(a,b){return (a.inicio||0)-(b.inicio||0)}),ps=DB.plano.filter(function(p){return p.data===d}).sort(function(a,b){return (a.criado||0)-(b.criado||0)});
 var tot=rs.reduce(function(x,r){return x+r.seg},0),es=rs.reduce(function(x,r){return x+(r.estrelas||0)},0),pf=ps.filter(function(p){return p.feito}).length;
 var h='<div class="es-veil" data-a="fechardia"></div><div class="es-drawer" role="dialog" aria-label="Dia aberto"><div class="es-hd"><div><div class="es-eyebrow">dia aberto</div><h2 style="font-size:22px">'+cap(dataLonga(d))+'</h2><div class="es-row" style="margin-top:6px;flex-wrap:wrap">'+(es?'<span class="es-stars">'+st_(true)+es+(es>1?' estrelas':' estrela')+'</span>':'')+'<span class="es-muted">'+(tot?hm(tot)+' estudada':'nada estudado ainda')+(ps.length?' · '+pf+' de '+ps.length+' feitos':'')+'</span></div></div><button class="es-close" data-a="fechardia" aria-label="Fechar">'+ic('x')+'</button></div>';
 h+='<div class="es-sec"><div class="es-sh"><h3>'+ic('clock')+'Registros do dia</h3><button class="es-btn sm ghost" data-a="lancar" data-d="'+d+'">'+ic('pen')+'Lançar estudo</button></div>'+(rs.length?rs.map(function(r){var ab=st.regAberto===r.id;
  return '<div class="es-rc"><button class="r1" data-regab="'+r.id+'">'+dot(r.mat)+'<b>'+esc(matNome(r.mat,r))+'</b>'+(r.assunto?'<span class="es-muted">· '+esc(r.assunto)+'</span>':'')+'<span class="t">'+hms(r.seg)+'</span>'+(r.estrelas?'<span class="es-stars">'+st_(true)+r.estrelas+'</span>':'')+'</button>'
  +(ab?'<div class="es-det"><div><div class="k">Como estudei</div>'+((r.fontes||[]).length?'<div class="es-row" style="flex-wrap:wrap;gap:4px">'+r.fontes.map(function(f){return '<span class="es-chip">'+esc(f)+'</span>'}).join('')+'</div>':'<span class="es-muted">não marcado</span>')+'</div>'
   +'<div><div class="k">Questões</div>'+(r.fez?'<b style="color:var(--es-tit)">'+r.qt+' feitas · '+r.ac+' certas</b> <span class="es-muted">('+(r.qt?Math.round(r.ac/r.qt*100):0)+'%)'+(r.dif?' · '+r.dif.toLowerCase():'')+'</span>':'<span class="es-muted">não fiz'+(r.dif?' · '+r.dif.toLowerCase():'')+'</span>')+'</div>'
   +(r.obs?'<div class="es-obs"><b style="color:var(--es-vinho)">Obs.:</b> '+esc(r.obs)+'</div>':'')
   +'<div class="acts"><button class="es-btn sm ghost perigo" data-apagarreg="'+r.id+'">'+ic('trash')+(st.apagar==='reg'+r.id?'Apagar mesmo?':'Apagar')+'</button><button class="es-btn sm" data-editreg="'+r.id+'">'+ic('edit')+'Editar</button></div></div>':'')+'</div>'}).join(''):'<div class="es-vazio">Quando você finalizar um estudo, ele aparece aqui.</div>')+'</div>';
 h+='<div class="es-sec"><div class="es-sh"><h3>'+ic('list')+'Planejado</h3></div>'+ps.map(function(p){var mv=st.mover===p.id;
  return '<div class="es-pli '+matCat(p.mat)+(p.feito?' feito':'')+'" style="border-left:4px solid '+matCor(p.mat)+'"><button class="es-ck" data-feito="'+p.id+'" aria-label="Marcar como feito">'+(p.feito?ic('chk'):'')+'</button><span class="tx"><b>'+esc(matNome(p.mat))+'</b><span>'+esc([p.assunto,p.tipo].filter(Boolean).join(' · '))+'</span></span>'
  +'<span class="ac">'+(p.feito?'':'<button class="es-ab go" data-play="'+p.id+'" aria-label="Estudar agora com cronômetro" title="Começar agora">'+ic('play')+'</button>')+'<button class="es-ab" data-mover="'+p.id+'" aria-label="Levar para outro dia" title="Levar para outro dia">'+ic('move')+'</button><button class="es-ab" data-apagarpl="'+p.id+'" aria-label="Apagar" title="'+(st.apagar==='pl'+p.id?'Toque de novo para apagar':'Apagar')+'" style="'+(st.apagar==='pl'+p.id?'background:#FCE3EC!important;color:#B3261E':'')+'">'+ic('trash')+'</button></span>'
  +(mv?'<div class="es-mover"><button class="es-btn sm" data-moverpara="'+soma(d,1)+'">Para o dia seguinte</button><input type="date" class="es-inp" data-moverdata style="width:auto" value="'+soma(d,1)+'"><button class="es-btn sm pri" data-a="moverok">Levar</button></div>':'')+'</div>'}).join('')
  +(DB.mat.length?'<div class="es-form"><select class="es-inp" data-pmat>'+opcoesMat(st.pmat||'', 'Disciplina')+'</select><input class="es-inp" data-passunto placeholder="Assunto" maxlength="120" value="'+esc(st.passunto||'')+'"><select class="es-inp" data-ptipo><option value="">Tipo</option>'+TIPOS.map(function(t){return '<option'+(st.ptipo===t?' selected':'')+'>'+t+'</option>'}).join('')+'</select><button class="es-btn pri" data-a="addplano" style="justify-content:center" aria-label="Adicionar">'+ic('plus')+'</button></div><div class="es-muted" style="margin-top:8px;display:flex;gap:6px;align-items:center;flex-wrap:wrap">'+ic('play')+'começa o cronômetro já com a disciplina e o assunto · '+ic('move')+'leva para outro dia</div>'
   :'<div class="es-muted">Crie uma disciplina primeiro, na aba Matérias ou Cronômetro.</div>')+'</div></div>';
 return h;
}
function telaFoco(){
 var tim=S.modo==='tim',e=decorrido(),fim=tim&&S.tocou,ds=S.desc;
 var t=hms(ds?Math.max(0,(ds.ate-Date.now())/1000):tim?restante():e).split(':');
 var h='<div class="es-focus'+(st.folha?' ws':'')+'" role="dialog" aria-label="Modo foco"><div class="es-arc" style="width:900px;height:900px;right:-640px;top:-560px"></div><div class="es-arc" style="width:620px;height:620px;left:-300px;bottom:-330px"></div>'
 +'<div class="es-ftp"><div class="es-who"><span class="es-dot" style="background:'+matCor(S.mat)+';width:11px;height:11px;box-shadow:0 0 0 2px #FFFFFF40"></span><div><b>'+esc(matNome(S.mat))+'</b>'+(S.assunto?'<br>'+esc(S.assunto):'')+'</div></div><span class="es-row" style="gap:10px"><button class="es-fcan'+(st.cancelar===S.id?' on':'')+'" data-a="cancelar" title="Cancelar sem registrar">'+ic('x')+'<span>'+(st.cancelar===S.id?'Cancelar mesmo? Toque de novo':'Cancelar estudo')+'</span></button><button class="es-fic" data-a="minimizar" aria-label="Sair da tela cheia" title="Sair da tela cheia">'+ic('shrink')+'</button></span></div>'
 +'<div class="es-ctr'+(ds?' pz':'')+'"><div class="es-kind">'+(ds?(ds.acabou?'PAUSA ACABOU':'PAUSA · VOLTA EM'):(tim?(fim?'TIMER · TEMPO CONCLUÍDO':'TIMER · FALTAM'):'CRONÔMETRO')+(S.rodando||fim?'':' · PAUSADO'))+'</div><div class="es-num" data-es-num>'+t[0]+'<span class="s">:</span>'+t[1]+'<span class="s">:</span>'+t[2]+'</div>'
 +'<div class="es-unit"><span>HORAS</span><span>MINUTOS</span><span>SEGUNDOS</span></div>'
 +(tim?'<div class="es-bar"><div data-es-bar style="width:'+Math.min(100,e/S.alvo*100)+'%"></div></div>'+(S.alarme?'<div class="es-alarm">'+ic('bell')+(fim?'Alarme tocou':'Alarme '+(S.rodando?'às '+horaFim():'quando terminar'))+' · '+SONS[S.som].toLowerCase()+'</div>':''):'')
 +(S.aviso&&!ds?avisoPz(true):ds?'<div class="es-sr"><span class="nx">'+(ds.acabou?'Seu estudo está pausado em '+hms(e)+'. Quando quiser, volte.':'Levante, beba água, olhe para longe. O estudo está guardado em '+hms(e)+'.')+'</span></div>':'<div class="es-sr" data-es-stars data-sz="26" data-v="-1"></div><div class="es-sr" style="margin-top:6px"><span class="nx" data-es-prox></span></div>')+'</div>'
 +'<div class="es-fbt">'+(ds?'<button class="es-fb end" data-a="voltardesc">'+ic('play')+'Voltar a estudar</button>':fim?'<button class="es-fb" data-a="continuarcro">'+ic('clock')+'Continuar no cronômetro</button>':'<button class="es-fb" data-a="pausar">'+ic(S.rodando?'pause':'play')+(S.rodando?'Pausar':'Continuar')+'</button>')+(ds?'':'<button class="es-fb end" data-a="finalizar">'+ic('stop')+'Finalizar e registrar</button>')+'</div>'
 +'<button class="es-plus" data-a="folha" aria-label="'+(st.folha?'Fechar detalhes':'Detalhes do estudo')+'" title="Detalhes do estudo">'+ic(st.folha?'x':'plus')+'</button>'
 +(st.folha?folha(S,'s'):'')+'</div>';
 return h;
}
function horaFim(){var d=new Date(Date.now()+restante()*1000);return p2(d.getHours())+'h'+p2(d.getMinutes())}
function folha(o,ctx){
 var fontes=FONTES.slice();(o.fontes||[]).forEach(function(f){if(fontes.indexOf(f)<0)fontes.push(f)});
 var pc=o.fez===true&&+o.qt>0?Math.round(Math.min(+o.ac||0,+o.qt)/+o.qt*100)+'%':'–';
 return (ctx==='s'?'<div class="es-sheet" role="dialog" aria-label="Detalhes do estudo"><h3>Detalhes do estudo <span class="es-muted" style="font-weight:500">salva sozinho</span></h3>':'')
 +'<span class="es-fl">Como estudei <span class="es-muted" style="font-weight:500">(pode marcar vários)</span></span><div class="es-row" style="flex-wrap:wrap;gap:5px">'+fontes.map(function(f){return '<button class="es-chip" data-fonte="'+esc(f)+'" data-ctx="'+ctx+'" aria-pressed="'+((o.fontes||[]).indexOf(f)>-1)+'">'+esc(f)+'</button>'}).join('')+'</div>'
 +'<div class="es-row" style="margin-top:6px"><input class="es-inp" data-outro="'+ctx+'" placeholder="Outro (ex.: aula do cursinho)" style="min-height:32px;padding:5px 10px" maxlength="40" value="'+esc(st.outro)+'"><button class="es-btn sm" data-addfonte="'+ctx+'">'+ic('plus')+'</button></div>'
 +'<span class="es-fl">Fiz questões?</span><div class="es-seg"><button data-fez="sim" data-ctx="'+ctx+'" aria-pressed="'+(o.fez===true)+'">Sim</button><button data-fez="nao" data-ctx="'+ctx+'" aria-pressed="'+(o.fez===false)+'">Não</button></div>'
 +(o.fez===true?'<div class="es-nums" style="margin-top:6px"><label><small>quantas</small><input inputmode="numeric" data-campo="qt" data-ctx="'+ctx+'" value="'+esc(o.qt)+'" maxlength="4"></label><label><small>acertos</small><input inputmode="numeric" data-campo="ac" data-ctx="'+ctx+'" value="'+esc(o.ac)+'" maxlength="4"></label><label class="calc"><small>aproveitamento</small><b data-pc="'+ctx+'">'+pc+'</b></label></div>':'')
 +'<span class="es-fl">Dificuldade</span><div class="es-diff">'+['Fácil','Média','Difícil'].map(function(d){return '<button data-dif="'+d+'" data-ctx="'+ctx+'" aria-pressed="'+(o.dif===d)+'">'+d+'</button>'}).join('')+'</div>'
 +'<span class="es-fl">Observações dos erros e acertos</span><textarea class="es-inp" data-campo="obs" data-ctx="'+ctx+'" placeholder="O que você errou, por quê, e o que acertou com segurança" maxlength="2000">'+esc(o.obs)+'</textarea>'
 +(ctx==='s'?'</div>':'');
}
function fimTopo(f){var sec=f.novo?f.seg:(+f.min||0)*60,e=estrelas(sec),falta=1800-(sec%1800);
 var stars='';for(var i=0;i<e;i++)stars+=st_(true,34);
 return '<h2 style="text-align:center;font-size:23px;margin-top:2px">'+(f.manual&&!sec?'Quanto tempo você estudou?':'Você estudou <em style="color:var(--es-mag)">'+(sec>=3600?Math.floor(sec/3600)+'h ':'')+Math.floor(sec%3600/60)+'min</em>')+'</h2>'
 +(f.manual&&!sec?'':e?'<div class="es-bigstars">'+stars+'</div><div class="es-muted" style="text-align:center">'+e+(e>1?' estrelas':' estrela')+(f.novo?' · faltavam '+Math.ceil(falta/60)+' min para a próxima':'')+'</div>':'<div class="es-muted" style="text-align:center;margin-top:8px">A primeira estrela vem aos 30 minutos. Faltavam '+Math.ceil(falta/60)+' min.</div>')}
function telaFim(){var f=st.fim;
 var pl=f.planoId?DB.plano.filter(function(p){return p.id===f.planoId})[0]:null;
 return '<div class="es-veil es-modal-veil"'+(f.novo?'':' data-a="fecharfim"')+'></div><div class="es-modal" role="dialog" aria-label="Finalizar registro">'
 +(f.novo?'':'<button class="es-close" data-a="fecharfim" aria-label="Fechar sem salvar" style="position:absolute;right:16px;top:16px">'+ic('x')+'</button>')
 +'<div class="es-eyebrow" style="text-align:center">'+(f.novo?'registro finalizado':f.manual?'lançar estudo feito sem cronômetro':'editar registro')+'</div><div data-fimtopo>'+fimTopo(f)+'</div>'
 +(f.novo?'':'<div class="es-row" style="gap:12px;flex-wrap:wrap;align-items:flex-end"><label><span class="es-fl">Tempo (minutos)</span><input class="es-inp" inputmode="numeric" data-fim="min" value="'+esc(f.min)+'" placeholder="Ex.: 50" style="width:140px"></label><label><span class="es-fl">Dia</span><input class="es-inp" type="date" data-fim="data" value="'+esc(f.data)+'" max="'+hoje()+'" style="width:170px"></label></div>')
 +'<span class="es-fl">Disciplina</span><select class="es-inp" data-fim="mat">'+opcoesMat(f.mat)+'</select>'
 +'<span class="es-fl">Assunto</span><input class="es-inp" data-fim="assunto" value="'+esc(f.assunto)+'" maxlength="120" placeholder="Assunto">'
 +folha(f,'f')
 +(f.novo||f.manual?'<span class="es-fl">Agendar revisão <span class="es-muted" style="font-weight:500">(entra no planejado como Revisão)</span></span><div class="es-row" style="flex-wrap:wrap;gap:5px">'+[[1,'amanhã'],[7,'em 7 dias'],[30,'em 30 dias']].map(function(x){return '<button class="es-chip" data-rev="'+x[0]+'" aria-pressed="'+((f.rev||[]).indexOf(x[0])>-1)+'">'+ic('rep')+x[1]+'</button>'}).join('')+'</div>':'')
 +(pl?'<button class="es-okplan" data-a="marcarplano" aria-pressed="'+f.marcar+'">'+ic('chk')+(f.marcar?'Marca como feito':'Não marcar')+' “'+esc(pl.assunto||matNome(pl.mat))+'” no planejado</button>':'')
 +'<div class="es-row" style="justify-content:space-between;margin-top:14px;flex-wrap:wrap"><span class="es-row">'+(f.novo?'<button class="es-btn ghost perigo" data-a="cancelar">'+ic('x')+(S&&st.cancelar===S.id?'Cancelar mesmo? Toque de novo':'Cancelar registro')+'</button>':'')+'</span><span class="es-row">'+(f.novo?'<button class="es-btn" data-a="voltarfoco">Voltar a estudar</button>':'<button class="es-btn" data-a="fecharfim">Fechar sem salvar</button>')+'<button class="es-btn pri" data-a="salvarfim">'+(f.manual?'Lançar estudo':'Salvar registro')+'</button></span></div></div>';
}
function telaMini(){var ds=S.desc,arm=st.cancelar===S.id;if(arm)return '<div class="es-mini pz" role="status"><span class="nm">Cancelar sem registrar?</span><span class="es-row" style="gap:6px"><button class="ib txt" data-a="cancelar">Sim, cancelar</button><button class="ib txt" data-a="naocancelar">Não</button></span></div>';
 return '<div class="es-mini'+(S.aviso||ds?' pz':'')+'" role="status">'+dot(S.mat)+'<span class="nm">'+(ds?'Pausa · '+(ds.acabou?'acabou':'volta em'):S.aviso?'Hora de uma pausa?':esc(curto(matNome(S.mat)))+(S.assunto&&!estreito()?' · '+esc(S.assunto):''))+'</span><b data-es-clock>'+hms(ds?Math.max(0,(ds.ate-Date.now())/1000):S.modo==='tim'?restante():decorrido())+'</b><span class="es-row" style="gap:6px">'+(S.aviso&&!ds?'<button class="ib" data-a="pausacurta" aria-label="Pausa de 5 min" title="Pausa de 5 min">'+ic('cafe')+'</button>':'')+(S.modo==='tim'&&S.tocou&&!ds?'':'<button class="ib" data-a="pausar" aria-label="'+(ds?'Voltar a estudar':S.rodando?'Pausar':'Continuar')+'">'+ic(S.rodando&&!ds?'pause':'play')+'</button>')+'<button class="ib" data-a="finalizar" aria-label="Finalizar e registrar" title="Finalizar e registrar">'+ic('stop')+'</button><button class="ib" data-a="cancelar" aria-label="Cancelar estudo" title="Cancelar sem registrar">'+ic('x')+'</button><button class="ib" data-a="foco" aria-label="Tela cheia">'+ic('exp')+'</button></span></div>'}
function visivel(){return !!(root&&root.offsetParent!==null)}
function renderOv(){
 if(!ov)return;
 var h='';
 if(st.fim)h=telaFim();
 else if(S&&st.foco)h=telaFoco();
 else{if(st.dia&&visivel())h+=telaDia();if(S)h+=telaMini()}
 var ae=document.activeElement,keep=ae&&ov.contains(ae)&&ae.matches('input,textarea')?{sel:Object.keys(ae.dataset).map(function(k){return '[data-'+k.replace(/[A-Z]/g,function(c){return '-'+c.toLowerCase()})+(ae.dataset[k]?'="'+ae.dataset[k]+'"':'')+']'}).join(''),s:ae.selectionStart}:null;
 var scrollEl=ov.querySelector('.es-drawer,.es-modal,.es-sheet'),sc=scrollEl?scrollEl.scrollTop:0;
 ov.innerHTML=h;
 var ns=ov.querySelector('.es-drawer,.es-modal,.es-sheet');if(ns)ns.scrollTop=sc;
 if(keep&&keep.sel){var n=ov.querySelector(keep.sel);if(n){n.focus();try{n.setSelectionRange(keep.s,keep.s)}catch(e){}}}
 relogio();
}
function tudo(){render();renderOv()}

/* ---------- ações ---------- */
function alvo(ctx){return ctx==='f'?st.fim:S}
function aoMudarSessao(ctx){if(ctx==='s')Store.salvarSessao()}
function clique(e){
 var t=e.target,b;
 if(b=t.closest('[data-tab]')){st.tab=b.dataset.tab;st.verMais={};render();return}
 if(b=t.closest('[data-filtro]')){st.filtro=b.dataset.filtro;render();return}
 if(b=t.closest('[data-histf]')){st.histF=b.dataset.histf;render();return}
 if(b=t.closest('[data-mob]')){var d=b.dataset.mob,cur=st.mobOpen[d]!==undefined?st.mobOpen[d]:d===hoje();st.mobOpen[d]=!cur;render();return}
 if(b=t.closest('[data-feito]')){var p=DB.plano.filter(function(x){return x.id===b.dataset.feito})[0];if(p){Store.put('estudoplano',Object.assign({},p,{feito:!p.feito}));tudo()}return}
 if(b=t.closest('[data-regab]')){st.regAberto=st.regAberto===b.dataset.regab?null:b.dataset.regab;st.apagar=null;renderOv();return}
 if(b=t.closest('[data-dia]')){st.dia=b.dataset.dia;st.regAberto=b.dataset.reg||null;st.mover=null;st.apagar=null;renderOv();if(b.dataset.addfoco){var s=ov.querySelector('[data-passunto]');if(s){s.focus();var dr=ov.querySelector('.es-drawer');if(dr)dr.scrollTop=dr.scrollHeight}}return}
 if(b=t.closest('[data-play]')){var p2_=DB.plano.filter(function(x){return x.id===b.dataset.play})[0];if(p2_){st.dia=null;comecar({modo:'cro',mat:p2_.mat,assunto:p2_.assunto,planoId:p2_.id})}return}
 if(b=t.closest('[data-mover]')){st.mover=st.mover===b.dataset.mover?null:b.dataset.mover;renderOv();return}
 if(b=t.closest('[data-moverpara]')){moverPara(b.dataset.moverpara);return}
 if(b=t.closest('[data-apagarpl]')){var id=b.dataset.apagarpl;if(st.apagar==='pl'+id){var bp=DB.plano.filter(function(x){return x.id===id})[0];Store.del('estudoplano',id);st.apagar=null;tudo();if(bp)toastAcao('Item do planejado apagado','Desfazer',function(){Store.put('estudoplano',bp);tudo()})}else{st.apagar='pl'+id;renderOv()}return}
 if(b=t.closest('[data-apagarreg]')){var rid=b.dataset.apagarreg;if(st.apagar==='reg'+rid){var br=DB.reg.filter(function(x){return x.id===rid})[0];Store.del('estudoreg',rid);st.apagar=null;tudo();if(br)toastAcao('Registro apagado','Desfazer',function(){Store.put('estudoreg',br);tudo()})}else{st.apagar='reg'+rid;renderOv()}return}
 if(b=t.closest('[data-rev]')){var f_=st.fim;if(f_){var nr=+b.dataset.rev;f_.rev=f_.rev||[];var ir=f_.rev.indexOf(nr);if(ir>-1)f_.rev.splice(ir,1);else f_.rev.push(nr);renderOv()}return}
 if(b=t.closest('[data-editreg]')){var r=DB.reg.filter(function(x){return x.id===b.dataset.editreg})[0];if(r){st.fim=Object.assign({},r,{novo:false,fontes:(r.fontes||[]).slice(),fez:r.fez?true:(r.qt===0&&!r.fez?false:null),qt:r.fez?r.qt:'',ac:r.fez?r.ac:'',min:Math.round(r.seg/60),marcar:false});st.outro='';renderOv()}return}
 if(b=t.closest('[data-modo]')){st.modo=b.dataset.modo;render();return}
 if(b=t.closest('[data-quick]')){var q=+b.dataset.quick;st.dig=[Math.floor(q/60),q%60,0];salvarPref();render();return}
 if(b=t.closest('[data-novacat]')){st.nova.cat=b.dataset.novacat;st.nova.cor=CORES[st.nova.cat][DB.mat.filter(function(m){return m.cat===st.nova.cat}).length%CORES.fac.length];render();return}
 if(b=t.closest('[data-novacor]')){st.nova.cor=b.dataset.novacor;render();return}
 if(!t.closest('[data-editmat]')&&(b=t.closest('[data-matfoco]'))){st.matFoco=b.dataset.matfoco;st.verObs=false;st.verMais={};render();return}
 if(b=t.closest('[data-editmat]')){st.editMat=b.dataset.editmat;var mm=mat(st.editMat);st.edit=mm?{nome:mm.nome,cat:mm.cat,cor:mm.cor}:null;st.apagar=null;render();return}
 if(b=t.closest('[data-edcat]')){var m1=mat(st.editMat);if(m1){m1.cat=b.dataset.edcat;render()}return}
 if(b=t.closest('[data-edcor]')){var m2=mat(st.editMat);if(m2){m2.cor=b.dataset.edcor;render()}return}
 if(b=t.closest('[data-hdia]')){st.diaHist=b.dataset.hdia;st.verMais.hist=false;render();return}
 if(b=t.closest('[data-mais]')){st.verMais[b.dataset.mais]=true;tudo();return}
 if(b=t.closest('[data-fonte]')){var o=alvo(b.dataset.ctx);if(!o)return;o.fontes=o.fontes||[];var f=b.dataset.fonte,i=o.fontes.indexOf(f);if(i>-1)o.fontes.splice(i,1);else o.fontes.push(f);aoMudarSessao(b.dataset.ctx);renderOv();return}
 if(b=t.closest('[data-addfonte]')){var o2=alvo(b.dataset.addfonte),v=(st.outro||'').trim();if(o2&&v){o2.fontes=o2.fontes||[];if(o2.fontes.indexOf(v)<0)o2.fontes.push(v);st.outro='';aoMudarSessao(b.dataset.addfonte);renderOv()}return}
 if(b=t.closest('[data-fez]')){var o3=alvo(b.dataset.ctx);if(o3){o3.fez=b.dataset.fez==='sim';aoMudarSessao(b.dataset.ctx);renderOv()}return}
 if(b=t.closest('[data-dif]')){var o4=alvo(b.dataset.ctx);if(o4){o4.dif=o4.dif===b.dataset.dif?'':b.dataset.dif;aoMudarSessao(b.dataset.ctx);renderOv()}return}
 if(!(b=t.closest('[data-a]')))return;
 var a=b.dataset.a;
 if(a==='planejar'){st.dia=hoje();st.mover=null;renderOv();var s2=ov.querySelector('[data-passunto]');if(s2)s2.focus();return}
 if(a==='estudar'){if(S){abrirFoco()}else{st.tab='cro';render()}return}
 if(a==='irnova'){st.tab='cro';render();var nn=root.querySelector('[data-nova="nome"]');if(nn)nn.focus();return}
 if(a==='semhoje'){st.sem=iniSemana(hoje());render();return}
 if(a==='semant'){st.sem=soma(st.sem,-7);render();return}
 if(a==='semprox'){st.sem=soma(st.sem,7);render();return}
 if(a==='mesant'||a==='mesprox'){var pp=st.mes.split('-'),dd=new Date(+pp[0],+pp[1]-1+(a==='mesant'?-1:1),1);st.mes=dd.getFullYear()+'-'+p2(dd.getMonth()+1);st.diaHist=st.mes===hoje().slice(0,7)?hoje():st.mes+'-01';render();return}
 if(a==='fechardia'){st.dia=null;st.mover=null;st.apagar=null;renderOv();return}
 if(a==='addplano'){addPlano();return}
 if(a==='moverok'){var di=ov.querySelector('[data-moverdata]');if(di&&di.value)moverPara(di.value);return}
 if(a==='alarme'){st.alarme=!st.alarme;salvarPref();render();return}
 if(a==='ouvir'){tocar(st.som,1);return}
 if(a==='comecar'){lerDig();if(!st.matSel){toast('Escolha a disciplina primeiro.');return}comecar({modo:st.modo,mat:st.matSel,assunto:st.assunto.trim(),alvo:st.modo==='tim'?st.dig[0]*3600+st.dig[1]*60+st.dig[2]:0});st.assunto='';return}
 if(a==='salvarmat'){var nome=(st.nova.nome||'').trim(),meta=parseFloat(String(st.nova.meta||'').replace(',','.'));if(!nome){toast('Digite o nome da disciplina.');return}if(DB.mat.some(function(m){return m.nome.toLowerCase()===nome.toLowerCase()})){toast('Essa disciplina já existe.');return}var nm={id:uid(),nome:nome,cat:st.nova.cat,cor:st.nova.cor,meta:meta>0?Math.round(meta*2)/2:0,criado:Date.now()};Store.put('estudomat',nm);st.matSel=nm.id;st.matFoco=nm.id;st.nova={nome:'',cat:st.nova.cat,cor:CORES[st.nova.cat][DB.mat.filter(function(m){return m.cat===st.nova.cat}).length%CORES.fac.length]};st.novaMatAberta=false;toast('Disciplina salva');render();return}
 if(a==='novamat'){st.novaMatAberta=!st.novaMatAberta;render();return}
 if(a==='cancelarmat'){var m3=mat(st.editMat);if(m3&&st.edit){m3.nome=st.edit.nome;m3.cat=st.edit.cat;m3.cor=st.edit.cor}st.editMat=null;render();return}
 if(a==='okmat'){var m4=mat(st.editMat),inp=root.querySelector('[data-ed="nome"]'),im=root.querySelector('[data-ed="meta"]');if(m4){var nv=(inp&&inp.value||'').trim();if(nv)m4.nome=nv;var mv_=parseFloat(String(im&&im.value||'').replace(',','.'));m4.meta=mv_>0?Math.round(mv_*2)/2:0;Store.put('estudomat',Object.assign({},m4))}st.editMat=null;tudo();return}
 if(a==='apagarmat'){var m5=st.editMat;if(st.apagar==='mat'+m5){Store.del('estudomat',m5);st.editMat=null;st.apagar=null;st.matFoco=null;tudo()}else{st.apagar='mat'+m5;render()}return}
 if(a==='verobs'){st.verObs=!st.verObs;render();return}
 if(a==='pausar'){pausar();return}
 if(a==='foco'){abrirFoco();return}
 if(a==='minimizar'){fecharFoco();render();return}
 if(a==='folha'){st.folha=!st.folha;st.outro='';renderOv();return}
 if(a==='finalizar'){finalizar();render();return}
 if(a==='continuarcro'){if(S){S.modo='cro';S.tocou=false;S.desde=Date.now();S.rodando=true;Store.salvarSessao();renderOv();render()}return}
 if(a==='voltarfoco'){st.fim=null;if(S){if(!(S.modo==='tim'&&S.tocou)){S.desde=Date.now();S.rodando=true}Store.salvarSessao();abrirFoco()}else renderOv();render();return}
 if(a==='fecharfim'){st.fim=null;renderOv();return}
 if(a==='descartar'){if(st.descartar){st.fim=null;S=null;st.descartar=false;Store.salvarSessao();toast('Estudo descartado');tudo()}else{st.descartar=true;renderOv()}return}
 if(a==='salvarfim'){salvarFim();return}
 if(a==='cancelar'){cancelarSessao();return}
 if(a==='naocancelar'){clearTimeout(st.cancT);st.cancelar=null;tudo();return}
 if(a==='pausacurta'){pausaCurta();return}
 if(a==='agoranao'){agoraNao();return}
 if(a==='voltardesc'){voltarDesc();return}
 if(a==='lancar'){lancar(b.dataset.d);return}
 if(a==='limparbusca'){st.busca='';render();return}
 if(a==='pendentes'){var pl_=pendentes(),bk_=pl_.map(function(p){return Object.assign({},p)}),h_=hoje();pl_.forEach(function(p){Store.put('estudoplano',Object.assign({},p,{data:h_}))});tudo();toastAcao((pl_.length>1?pl_.length+' itens vieram':'1 item veio')+' para hoje','Desfazer',function(){bk_.forEach(function(p){Store.put('estudoplano',p)});tudo()});return}
 if(a==='marcarplano'){st.fim.marcar=!st.fim.marcar;renderOv();return}
}
function lerDig(){if(!root)return;root.querySelectorAll('[data-dig]').forEach(function(n){var v=parseInt(n.value,10);if(isNaN(v)||v<0)v=0;var i=+n.dataset.dig;if(i>0&&v>59)v=59;if(i===0&&v>23)v=23;st.dig[i]=v});salvarPref()}
function addPlano(){var m=ov.querySelector('[data-pmat]'),a=ov.querySelector('[data-passunto]'),t=ov.querySelector('[data-ptipo]');
 if(!m||!m.value){toast('Escolha a disciplina.');return}
 Store.put('estudoplano',{id:uid(),data:st.dia,mat:m.value,assunto:(a.value||'').trim(),tipo:t.value||'',feito:false,criado:Date.now()});
 st.pmat=m.value;st.passunto='';st.ptipo=t.value||'';tudo();var s=ov.querySelector('[data-passunto]');if(s)s.focus()}
function moverPara(d){var p=DB.plano.filter(function(x){return x.id===st.mover})[0];if(!p)return;Store.put('estudoplano',Object.assign({},p,{data:d}));st.mover=null;toast('Levado para '+dataLonga(d));tudo()}
function digitou(e){
 var t=e.target;
 if(t.matches('[data-nova="nome"]')){st.nova.nome=t.value;return}
 if(t.matches('[data-nova="meta"]')){st.nova.meta=t.value.replace(/[^\d.,]/g,'');return}
 if(t.matches('[data-busca]')){st.busca=t.value;st.verMais.busca=false;render();return}
 if(t.matches('[data-assunto]')){st.assunto=t.value;return}
 if(t.matches('[data-passunto]')){st.passunto=t.value;return}
 if(t.matches('[data-outro]')){st.outro=t.value;return}
 if(t.matches('[data-dig]')){t.value=t.value.replace(/\D/g,'').slice(0,2);return}
 if(t.matches('[data-campo]')){var o=alvo(t.dataset.ctx);if(!o)return;var c=t.dataset.campo;o[c]=c==='obs'?t.value:t.value.replace(/\D/g,'');if(c!=='obs'&&t.value!==o[c])t.value=o[c];
  var pc=ov.querySelector('[data-pc="'+t.dataset.ctx+'"]');if(pc)pc.textContent=+o.qt>0?Math.round(Math.min(+o.ac||0,+o.qt)/+o.qt*100)+'%':'–';aoMudarSessao(t.dataset.ctx);return}
 if(t.matches('[data-fim]')&&st.fim){st.fim[t.dataset.fim]=t.value;if(t.dataset.fim==='min'){st.fim.min=t.value.replace(/\D/g,'');var tp=ov.querySelector('[data-fimtopo]');if(tp)tp.innerHTML=fimTopo(st.fim)}return}
}
function mudou(e){
 var t=e.target;
 if(t.matches('[data-matsel]')){st.matSel=t.value;return}
 if(t.matches('[data-tipof]')){st.tipoF=t.value;render();return}
 if(t.matches('[data-som]')){st.som=t.value;salvarPref();tocar(st.som,1);return}
 if(t.matches('[data-novacorx]')){st.nova.cor=t.value;render();return}
 if(t.matches('[data-edcorx]')){var mx=mat(st.editMat);if(mx){mx.cor=t.value;render()}return}
 if(t.matches('[data-qper]')){st.qPer=t.value;render();return}
 if(t.matches('[data-pz]')){st.pz=+t.value;salvarPref();if(S){S.pz=st.pz;S.pzUlt=decorrido();Store.salvarSessao()}return}
 if(t.matches('[data-dig]')){lerDig();render();return}
 if(t.matches('[data-pmat]')){st.pmat=t.value;return}
 if(t.matches('[data-ptipo]')){st.ptipo=t.value;return}
 if(t.matches('[data-fim="mat"]')&&st.fim){st.fim.mat=t.value;return}
}
function tecla(e){
 if(e.key==='Escape'){if(st.fim){if(!st.fim.novo){st.fim=null;renderOv()}return}if(st.folha){st.folha=false;renderOv();return}if(st.foco){fecharFoco();render();return}if(st.dia){st.dia=null;renderOv();return}}
 if(e.key===' '&&st.foco&&S&&!st.fim&&!e.target.matches('input,textarea,select,button')){e.preventDefault();pausar();return}
 if(e.key==='Enter'&&e.target.matches('[data-passunto]')){e.preventDefault();addPlano();return}
 if(e.key==='Enter'&&e.target.matches('[data-outro]')){e.preventDefault();var bt=ov.querySelector('[data-addfonte]');if(bt)bt.click();return}
 if(e.key==='Enter'&&e.target.matches('[data-nova="nome"]')){e.preventDefault();var bs=root.querySelector('[data-a="salvarmat"]');if(bs)bs.click();return}
 if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-matfoco]')){e.preventDefault();e.target.click()}
}
document.addEventListener('fullscreenchange',function(){if(!document.fullscreenElement&&st.foco&&!st.fim){/* saiu com Esc do navegador: continua no modo foco em tela da página */}});

window.ESTUDOS={
 montar:function(el){root=el;ov=document.createElement('div');ov.className='es-ov';ov.id='es-ov';document.body.appendChild(ov);
  [root,ov].forEach(function(n){n.addEventListener('click',clique);n.addEventListener('input',digitou);n.addEventListener('change',mudou);n.addEventListener('keydown',tecla)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!root.contains(e.target)&&!ov.contains(e.target))tecla(e)});
  var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(tudo,150)});
  render();Store.iniciar();},
 mostrou:function(){tudo()},
 escondeu:function(){st.dia=null;if(!S||!st.foco)renderOv()}
};
})();
