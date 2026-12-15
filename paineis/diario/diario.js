/* ===== Diário · Painel da Aline · escopo dr- =====
   Prévia: dados em memória. Na versão real, cada registro vira um doc "diario/<id>",
   os itens do calendário "diario-cal/<id>" e a senha fica só como hash com sal. */
(function(){
var IC=window.DR_ICONES;
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function mix(hex,w){var n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;function m(c){return Math.round(c+(255-c)*w)}return 'rgb('+m(r)+','+m(g)+','+m(b)+')'}
function dark(hex,w){var n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;function m(c){return Math.round(c*(1-w))}return 'rgb('+m(r)+','+m(g)+','+m(b)+')'}

/* ---------- ícones de interface ---------- */
function ico(p){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
var U={
 mais:ico('<path d="M12 5v14M5 12h14"/>'),
 cad:ico('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
 busca:ico('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/>'),
 max:ico('<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>'),
 edit:ico('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>'),
 lixo:ico('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
 pin:ico('<path d="M9 4h6l-1 6 4 3v2H6v-2l4-3z"/><path d="M12 15v6"/>'),
 fav:ico('<path d="M12 4l2.4 5 5.6.6-4.2 3.8 1.2 5.6L12 16.2 7 19l1.2-5.6L4 9.6 9.6 9z"/>'),
 fechar:ico('<path d="M6 6l12 12M18 6L6 18"/>'),
 cal:ico('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
 livro:ico('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h7"/>'),
 tag:ico('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>'),
 esq:ico('<path d="M15 6l-6 6 6 6"/>'),dir:ico('<path d="M9 6l6 6-6 6"/>'),
 foto:ico('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 8"/>'),
 olho:ico('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
 seg:ico('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><circle cx="12" cy="16" r="1"/>'),
 lista:ico('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>'),
 num:ico('<path d="M10 6h10M10 12h10M10 18h10M4 5h1.5v4M4 9h3M4 14.5a1.5 1.5 0 0 1 3 0c0 1.5-3 2-3 3.5h3"/>'),
 tarefa:ico('<rect x="3" y="4" width="6" height="6" rx="1.5"/><path d="M4.5 7l1.2 1.2L8 6M12 7h9M3 15h6v6H3zM12 18h9"/>'),
 aspas:ico('<path d="M7 17c-2 0-3-1.5-3-3.5C4 10 6 7.5 9 7M17 17c-2 0-3-1.5-3-3.5 0-3.5 2-6 5-6.5"/>'),
 linha:ico('<path d="M4 12h16"/><path d="M4 7h3M17 7h3M4 17h3M17 17h3" opacity=".5"/>'),
 limpar:ico('<path d="M4 7V5h14v2M11 5l-3 14M7 19h6M15 13l6 6M21 13l-6 6"/>'),
 desfazer:ico('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'),
 refazer:ico('<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>'),
 marca:ico('<path d="M9 11l-5 5v4h4l5-5"/><path d="M9 11l6-6 4 4-6 6z"/><path d="M14 20h7"/>'),
 raio:ico('<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>'),
 envelope:ico('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
 alvo:ico('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/>')
};

/* ---------- catálogo: tipos de dia e emoções ---------- */
var CATS=[
 {id:'especial',n:'Dia especial',c:'#E6006F',bg:'#FDE3EF',fg:'#9E1F55'},
 {id:'inesquecivel',n:'Inesquecível',c:'#8E6FE0',bg:'#EEE8FC',fg:'#5D3F9E'},
 {id:'feliz',n:'Dia feliz',c:'#F28C38',bg:'#FDEBDD',fg:'#A2501A'},
 {id:'reflexao',n:'Dia de reflexão',c:'#364F91',bg:'#E7F0FB',fg:'#16215E'},
 {id:'ocioso',n:'Dia ocioso',c:'#4FA9A1',bg:'#E2F4F2',fg:'#2E6F69'},
 {id:'desanimo',n:'Dia de desânimo',c:'#8D97B3',bg:'#ECEEF4',fg:'#4A5374'},
 {id:'triste',n:'Dia triste',c:'#5C7CBA',bg:'#E7EEF8',fg:'#2F4C8A'},
 {id:'ruim',n:'Dia ruim',c:'#B0264F',bg:'#F9E1E8',fg:'#8A1C3D'}
];
CATS.forEach(function(c){var h=c.c;c.c=mix(h,.42);c.bg=mix(h,.86);c.fg='#4B3F63'});
function cat(id){for(var i=0;i<CATS.length;i++)if(CATS[i].id===id)return CATS[i];return null}
var GRUPOS=[
 ['Alegria',[['feliz','Feliz','#F28C38'],['alegre','Alegre','#EDC63F'],['grata','Grata','#E6006F'],['animada','Animada','#FF6F91'],['empolgada','Empolgada','#FF8A5B'],['orgulhosa','Orgulhosa','#C2185B'],['amada','Amada','#F48FB1'],['apaixonada','Apaixonada','#E8487D'],['satisfeita','Satisfeita','#F6A57C'],['motivada','Motivada','#F2668B'],['esperancosa','Esperançosa','#5FBFB6']]],
 ['Calma',[['tranquila','Tranquila','#8EC5E8'],['em-paz','Em paz','#9FB8F0'],['aliviada','Aliviada','#5EC4E0'],['leve','Leve','#A5DCEB'],['acolhida','Acolhida','#C8A2E8'],['confiante','Confiante','#3F6CD6'],['segura','Segura','#2F4C9E'],['inspirada','Inspirada','#8E6FE0'],['curiosa','Curiosa','#3FA39A']]],
 ['Tristeza',[['triste','Triste','#5C7CBA'],['saudade','Com saudade','#9C89B8'],['solitaria','Solitária','#7986A8'],['decepcionada','Decepcionada','#8C6FAA'],['melancolica','Melancólica','#6A5ACD'],['magoada','Magoada','#C27C92'],['vazia','Vazia','#A8A3B8'],['desanimada','Desanimada','#7D8FB3']]],
 ['Medo e ansiedade',[['ansiosa','Ansiosa','#B45FC9'],['insegura','Insegura','#D09ED8'],['preocupada','Preocupada','#7E57C2'],['com-medo','Com medo','#5E35B1'],['sobrecarregada','Sobrecarregada','#9B4D96'],['nervosa','Nervosa','#E57BA8']]],
 ['Raiva',[['irritada','Irritada','#EF7A45'],['frustrada','Frustrada','#CF5C78'],['com-raiva','Com raiva','#B0264F'],['ciumes','Com ciúmes','#4F9A8A'],['impaciente','Impaciente','#E0828F']]],
 ['Outras',[['cansada','Cansada','#9AA5B1'],['entediada','Entediada','#B9B5C9'],['apatica','Apática','#C5C9D6'],['confusa','Confusa','#A68BD9'],['culpada','Culpada','#8D7FA6'],['envergonhada','Envergonhada','#F29CB5'],['nostalgica','Nostálgica','#D6A2C4'],['sensivel','Sensível','#F7B6D2'],['surpresa','Surpresa','#FF9EC8']]]
];
var EMO={};GRUPOS.forEach(function(g){g[1].forEach(function(e){EMO[e[0]]={id:e[0],n:e[1],c:mix(e[2],.42),bg:mix(e[2],.86),fg:'#4B3F63',g:g[0]}})});
var CORES_ETQ=['#E9A3C4','#C9B2EC','#F2B8CB','#B9C6EE','#D7A6D8','#F5C3A9','#A9CFC8','#D9B7C9'];
var MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
var SEM=['dom','seg','ter','qua','qui','sex','sáb'];
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function pd(s){var p=s.split('-');return new Date(+p[0],p[1]-1,+p[2])}
function dataCurta(s){var d=pd(s);return SEM[d.getDay()]+', '+d.getDate()+' '+MESES[d.getMonth()].slice(0,3)}
function dataLonga(s){var d=pd(s);return ['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'][d.getDay()]+', '+d.getDate()+' de '+MESES[d.getMonth()]+' de '+d.getFullYear()}

/* ---------- estado ---------- */
var hoje=new Date();var HOJE=iso(hoje);
var DB={registros:[],cal:[]};
var st={aberto:false,pin:'',etapa:'carregando',primeira:'',erro:'',tentativas:0,esperaAte:0,aba:'registros',f:{ver:'todos',cat:null,emos:[],busca:'',periodo:'todos'},ordem:'rec',todasEmo:false,
  calMes:new Date(hoje.getFullYear(),hoje.getMonth(),1),diaSel:HOJE,novoTipo:'plano',novoAgenda:false,semNesteDia:'',perg:0};
var root,timer;
function toast(t){var x=document.createElement('div');x.className='dr-toast';x.textContent=t;document.body.appendChild(x);setTimeout(function(){x.remove()},2400)}
function vigia(){clearTimeout(timer);timer=setTimeout(trancar,10*60*1000)}
function trancar(){if(edAtual&&edAtual.sujo()){try{edAtual.salvar()}catch(e){}}edAtual=null;var era=st.aberto;st.aberto=false;st.pin='';st.erro='';fecharModal();Store.fechar();if(Store.pin)st.etapa='entrar';render();if(era)window.scrollTo(0,0)}
function aindaTrancada(r){return !!(r.abreEm&&r.abreEm>HOJE)}

/* ---------- guarda (banco do Painel) ----------
   diario/<id>          registros {titulo,data,html,categoria,emocoes,icone,fixado,favorito,etiquetas,fotos:[{id}],abreEm,rapido}
   diariocal/<id>       itens do calendário {data,tipo,texto,feito,agenda,evento:{id,cal}}
   diarioconfig/geral   {pin:{salt,hash}}   (a senha nunca é guardada, só o resumo com sal) */
var Store={db:null,as:null,mcp:null,modo:'?',pin:null,subs:[],
 iniciar:function(){
  if(window.DR_DEMO){Store.modo='demo';Store.pin={demo:true};st.etapa='entrar';render();return}
  var c=window.claude;
  if(!c||typeof c.use!=='function'){Store.modo='local';Store.lerLocal();return}
  c.use('db').then(function(db){Store.db=db;Store.modo='db';
   try{c.use('assets').then(function(a){Store.as=a}).catch(function(){})}catch(e){}
   db.doc('diarioconfig/geral').onSnapshot(function(d){var v=d&&d.exists?(d.data()||{}):{};Store.pin=v.pin&&v.pin.hash?v.pin:null;if(!st.aberto){st.etapa=Store.pin?'entrar':(st.etapa==='confirmar'?'confirmar':'criar');render()}},
    function(){Store.modo='local';Store.lerLocal()});
  }).catch(function(){Store.modo='local';Store.lerLocal()});
 },
 lerLocal:function(){var d={};try{d=JSON.parse(localStorage.getItem('painel:diario')||'{}')||{}}catch(e){}Store.local=d;Store.pin=d.pin||null;st.etapa=Store.pin?'entrar':'criar';render()},
 gravarLocal:function(){try{var d=Store.local||{};d.pin=Store.pin;d.registros=DB.registros;d.cal=DB.cal;localStorage.setItem('painel:diario',JSON.stringify(d))}catch(e){toast('Não consegui guardar neste navegador.')}},
 abrir:function(){
  if(Store.modo==='demo'){var x=JSON.parse(JSON.stringify(window.DR_DEMO));DB.registros=x.registros;DB.cal=x.cal;return}
  if(Store.modo==='local'){var d=Store.local||{};DB.registros=d.registros||[];DB.cal=d.cal||[];return}
  function vigiar(col,chave){return Store.db.collection(col).onSnapshot(function(s){var arr=[];s.docs.forEach(function(d){var v=d.data();if(v)arr.push(Object.assign({},v,{id:d.id}))});DB[chave]=arr.map(normal);if(st.aberto)render()},function(){toast('O banco do Painel não respondeu.')})}
  Store.subs=[vigiar('diario','registros'),vigiar('diariocal','cal')];
 },
 fechar:function(){Store.subs.forEach(function(u){try{typeof u==='function'?u():(u&&u.unsubscribe&&u.unsubscribe())}catch(e){}});Store.subs=[];DB.registros=[];DB.cal=[]},
 put:function(col,obj){var c=JSON.parse(JSON.stringify(obj));delete c.id;
  if(Store.modo==='db')return Store.db.collection(col).doc(obj.id).set(c).catch(function(){toast('Não consegui salvar. Tente de novo.')});
  if(Store.modo==='local')Store.gravarLocal();return Promise.resolve()},
 del:function(col,id){if(Store.modo==='db')return Store.db.collection(col).doc(id).delete().catch(function(){toast('Não consegui apagar. Tente de novo.')});
  if(Store.modo==='local')Store.gravarLocal();return Promise.resolve()},
 salvarPin:function(pin){Store.pin=pin;if(Store.modo==='db')return Store.db.doc('diarioconfig/geral').set({pin:pin},{merge:true});if(Store.modo==='local')Store.gravarLocal();return Promise.resolve()},
 foto:function(f){if(typeof f==='string')return f;if(!f||!f.id)return '';return Store.as&&Store.as.url?Store.as.url(f.id):'/_blob/'+f.id},
 subirFoto:function(blob,dataUrl){if(Store.modo==='db'&&Store.as&&Store.as.upload)return Store.as.upload(blob).then(function(r){return {id:r.id}});return Promise.resolve(dataUrl)},
 /* Google Agenda: só o que ela marcar como "na agenda" vira evento de dia inteiro na agenda principal */
 agenda:function(c,ligar){
  if(Store.modo==='demo')return Promise.resolve(ligar?{id:'demo',cal:'primary'}:null);
  var c2=window.claude;if(!c2||!c2.use)return Promise.reject(new Error('sem agenda'));
  return c2.use('mcp').then(function(api){
   var nomes=[(window.__AG&&window.__AG.server)||'','Google Calendar','Google_Calendar','google-calendar'].filter(Boolean);
   function tenta(i,tool,args){if(i>=nomes.length)return Promise.reject(new Error('A agenda não respondeu.'));
    return api.callTool(nomes[i],tool,args).then(function(r){if(r&&r.error)throw new Error(r.error.message||'erro');return r}).catch(function(e){if(i+1<nomes.length)return tenta(i+1,tool,args);throw e})}
   if(ligar){var p=c.data.split('-'),f=iso(new Date(+p[0],p[1]-1,+p[2]+1));
    return tenta(0,'create_event',{calendarId:'primary',summary:c.texto,allDay:true,startTime:c.data,endTime:f}).then(function(r){var id=r&&(r.id||(r.payload&&r.payload.id)||(r.event&&r.event.id));try{api.invalidate&&api.invalidate(nomes[0])}catch(e){}return {id:id||'',cal:'primary'}})}
   if(!c.evento||!c.evento.id)return null;
   return tenta(0,'delete_event',{calendarId:c.evento.cal||'primary',eventId:c.evento.id}).then(function(){try{api.invalidate&&api.invalidate(nomes[0])}catch(e){}return null});
  });
 }
};
function normal(r){if(r.titulo!==undefined){r.emocoes=(r.emocoes||[]).filter(function(e){return EMO[e]});r.etiquetas=r.etiquetas||[];r.fotos=r.fotos||[];r.html=r.html||'';r.data=r.data||HOJE}return r}
/* senha: resumo SHA-256 com sal, igual ao Arquivo */
function sal(){var a=new Uint8Array(12);crypto.getRandomValues(a);return Array.prototype.map.call(a,function(b){return b.toString(16).padStart(2,'0')}).join('')}
function resumo(t){return crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return x.toString(16).padStart(2,'0')}).join('')})}
/* limpeza do texto colado: tira scripts e atributos perigosos */
function limpar(html){var t=document.createElement('template');t.innerHTML=html;
 t.content.querySelectorAll('script,style,iframe,object,embed,link,meta,form,input,button').forEach(function(n){n.remove()});
 t.content.querySelectorAll('*').forEach(function(n){Array.prototype.slice.call(n.attributes).forEach(function(a){var nm=a.name.toLowerCase();if(nm.indexOf('on')===0||(/^(href|src|xlink:href)$/.test(nm)&&/^\s*javascript:/i.test(a.value))||['style','class','href','color','size'].indexOf(nm)<0)n.removeAttribute(a.name)})});
 return t.innerHTML}
var PERGUNTAS=['O que eu quero lembrar de hoje?','Qual foi o momento em que eu mais me senti eu mesma?','O que pesou hoje, e o que ajudou a carregar?','O que eu faria diferente, sem me culpar?','Quem esteve presente hoje, mesmo que de longe?','O que meu corpo tentou me dizer hoje?','Do que eu tive orgulho hoje, por menor que seja?','O que eu deixei para amanhã de propósito?','Que conversa ficou ecoando em mim?','O que me surpreendeu hoje?','Se este dia fosse uma cor, qual seria, e por quê?','O que eu preciso ouvir agora?','O que eu aprendi sobre mim nesta semana?','Que pequena coisa deixou o dia mais leve?'];

/* ---------- render principal ---------- */
function render(){if(!root)return;root.innerHTML=st.aberto?telaDiario():telaCadeado();ligar()}
function telaCadeado(){
 var tit={carregando:'Abrindo…',criar:'Crie a senha do diário',confirmar:'Digite de novo para confirmar',entrar:'Diário fechado'}[st.etapa]||'Diário fechado';
 var sub={carregando:'Um instante.',criar:'Escolha de 4 a 6 números. Ela é só do diário, separada da senha do Arquivo.',confirmar:'Só para ter certeza de que ficou certo.',entrar:'Digite sua senha de números para abrir.'}[st.etapa]||'';
 var bolas='';for(var i=0;i<6;i++)bolas+='<i class="'+(i<st.pin.length?'on':'')+'"></i>';
 var t='';[1,2,3,4,5,6,7,8,9].forEach(function(n){t+='<button class="dr-tecla" data-n="'+n+'">'+n+'</button>'});
 t+='<button class="dr-tecla fn" data-a="apagar">Apagar</button><button class="dr-tecla" data-n="0">0</button><button class="dr-tecla ok" data-a="entrar">'+(st.etapa==='entrar'?'Abrir':'Seguir')+'</button>';
 return '<div class="dr-wrap"><div><p class="dr-eyebrow">Pessoal · só você lê</p><h1 class="dr-h1">Meu <em>diário</em></h1></div>'+
 '<div class="dr-cofre"><div class="dr-pin"><div class="dr-capa-ic">'+IC.get('carta').svg+'</div><h2>'+tit+'</h2><p>'+sub+'</p>'+
 (st.etapa==='carregando'?'':'<div class="dr-bolas">'+bolas+'</div><div class="dr-erro" id="dr-erro">'+esc(st.erro)+'</div><div class="dr-teclado">'+t+'</div>')+
 (Store.modo==='local'?'<p style="margin-top:14px;font-size:13px">O banco do Painel não respondeu: por enquanto o diário fica só neste navegador.</p>':'')+'</div></div></div>';
}
function telaDiario(){
 var abas=[['registros','Registros',U.livro],['calendario','Calendário secreto',U.cal]];
 return '<div class="dr-wrap">'+
  '<div class="dr-topo"><div><p class="dr-eyebrow">Pessoal · só você lê</p><h1 class="dr-h1">Meu <em>diário</em></h1><p class="dr-sub">Escreva quando der vontade. O que fica aqui não aparece em nenhuma outra aba.</p></div>'+
  '<div class="dr-acoes"><button class="dr-btn pri" data-a="novo">'+U.mais+'Novo registro</button><button class="dr-btn" data-a="rapido">'+U.raio+'Registro rápido</button><button class="dr-btn" data-a="carta">'+U.envelope+'Carta ao futuro</button><button class="dr-btn" data-a="trancar">'+U.cad+'Fechar diário</button></div></div>'+
  '<div class="dr-abas" role="tablist">'+abas.map(function(a){return '<button class="dr-aba" role="tab" data-aba="'+a[0]+'" aria-selected="'+(st.aba===a[0])+'">'+a[2]+a[1]+'</button>'}).join('')+'</div>'+
  (st.aba==='registros'?telaRegistros():telaCalendario())+'</div>';
}

/* ---------- registros ---------- */
function filtrar(){var f=st.f,b=f.busca.trim().toLowerCase();
 return DB.registros.filter(function(r){
  if(f.ver==='fix'&&!r.fixado)return false;if(f.ver==='fav'&&!r.favorito)return false;if(f.ver==='cartas'&&!r.abreEm)return false;
  if(f.cat&&r.categoria!==f.cat)return false;
  if(f.emos.length&&!f.emos.every(function(e){return r.emocoes.indexOf(e)>-1}))return false;
  if(f.periodo!=='todos'&&r.data.slice(0,f.periodo.length)!==f.periodo)return false;
  if(b&&!aindaTrancada(r)){var txt=(r.titulo+' '+r.html.replace(/<[^>]+>/g,' ')+' '+r.etiquetas.map(function(e){return e.t}).join(' ')).toLowerCase();if(txt.indexOf(b)<0)return false}
  if(b&&aindaTrancada(r)&&r.titulo.toLowerCase().indexOf(b)<0)return false;
  return true}).sort(function(a,b){return st.ordem==='rec'?(a.data<b.data?1:-1):(a.data>b.data?1:-1)});
}
function contaCat(id){return DB.registros.filter(function(r){return r.categoria===id}).length}
function freqEmo(){var c={};DB.registros.forEach(function(r){r.emocoes.forEach(function(e){c[e]=(c[e]||0)+1})});return Object.keys(c).sort(function(a,b){return c[b]-c[a]})}
function periodos(){var s={};DB.registros.forEach(function(r){s[r.data.slice(0,7)]=1});return Object.keys(s).sort().reverse()}
function item(r){
 if(aindaTrancada(r)){var ic0=IC.get(r.icone);return '<div class="dr-item dr-trancada" data-id="'+r.id+'" tabindex="0" role="button" aria-label="Carta trancada: '+esc(r.titulo)+'">'+
  '<span class="dr-av" style="--dr-av:'+ic0.bg+'">'+ic0.svg+'</span><span class="dr-txt"><span class="dr-t">'+esc(r.titulo)+'</span><span class="dr-d">'+U.cad.replace('<svg','<svg width="14" height="14"')+'Carta para o futuro · abre em '+dataCurta(r.abreEm)+' de '+r.abreEm.slice(0,4)+'</span></span>'+
  '<span class="dr-pontos"></span><span class="dr-ops"><button class="dr-ico dr-so-pc" data-a="apagar" title="Apagar" aria-label="Apagar">'+U.lixo+'</button></span></div>'}
 var c=cat(r.categoria),ic=IC.get(r.icone);
 var pts=r.emocoes.slice(0,4).map(function(e){return '<i style="background:'+EMO[e].c+'" title="'+esc(EMO[e].n)+'"></i>'}).join('');
 var marcas=(r.fixado?'<span title="Fixado">'+U.pin+'</span>':'')+(r.favorito?'<span title="Favorito">'+U.fav.replace('fill="none"','fill="currentColor"')+'</span>':'');
 return '<div class="dr-item" data-id="'+r.id+'" tabindex="0" role="button" aria-label="Abrir '+esc(r.titulo)+'">'+
 '<span class="dr-av" style="--dr-av:'+ic.bg+'">'+ic.svg+'</span>'+
 '<span class="dr-txt"><span class="dr-t">'+esc(r.titulo)+'</span><span class="dr-d">'+dataCurta(r.data)+(c?' <span class="dr-tag-cat" style="--dr-cbg:'+c.bg+';--dr-cfg:'+c.fg+'">'+c.n+'</span>':'')+(r.abreEm?'<span class="dr-tag-cat" style="--dr-cbg:#F2EEFA;--dr-cfg:#5D4A7E">carta de '+r.data.slice(0,4)+'</span>':'')+'<span class="dr-marcas">'+marcas+'</span></span></span>'+
 '<span class="dr-pontos">'+pts+'</span>'+
 '<span class="dr-ops"><button class="dr-ico" data-a="max" title="Abrir em tela cheia" aria-label="Abrir em tela cheia">'+U.max+'</button><button class="dr-ico" data-a="editar" title="Editar" aria-label="Editar">'+U.edit+'</button><button class="dr-ico dr-so-pc" data-a="apagar" title="Apagar" aria-label="Apagar">'+U.lixo+'</button></span></div>';
}
function telaRegistros(){
 var f=st.f,lista=filtrar();
 var ver=[['todos','Todos os registros',U.livro,DB.registros.length],['fix','Fixados',U.pin,DB.registros.filter(function(r){return r.fixado}).length],['fav','Favoritos',U.fav,DB.registros.filter(function(r){return r.favorito}).length],['cartas','Cartas para o futuro',U.envelope,DB.registros.filter(function(r){return r.abreEm}).length]];
 var emos=freqEmo();var mostrar=st.todasEmo?Object.keys(EMO):emos.slice(0,10);
 f.emos.forEach(function(e){if(mostrar.indexOf(e)<0)mostrar.push(e)});
 var cat_html='<div class="dr-card dr-cat">'+
  '<label class="dr-busca">'+U.busca+'<input id="dr-busca" type="search" placeholder="Buscar no diário" value="'+esc(f.busca)+'"></label>'+
  '<div><div class="dr-filtros">'+ver.map(function(v){return '<button class="dr-filtro" data-ver="'+v[0]+'" aria-pressed="'+(f.ver===v[0]&&!f.cat)+'">'+v[2]+v[1]+'<span class="dr-n">'+v[3]+'</span></button>'}).join('')+'</div></div>'+
  '<div><h3>Tipo do dia</h3><div class="dr-filtros">'+CATS.map(function(c){return '<button class="dr-filtro" data-cat="'+c.id+'" aria-pressed="'+(f.cat===c.id)+'"><span class="dr-sw" style="background:'+c.c+'"></span>'+c.n+'<span class="dr-n">'+contaCat(c.id)+'</span></button>'}).join('')+'</div></div>'+
  '<div><h3>Emoções</h3><div class="dr-emofil">'+mostrar.map(function(e){var x=EMO[e];return '<button data-emo="'+e+'" style="--dr-c:'+x.c+'" aria-pressed="'+(f.emos.indexOf(e)>-1)+'"><i></i>'+x.n+'</button>'}).join('')+'</div>'+
  '<button class="dr-mais" data-a="todasemo">'+(st.todasEmo?'Mostrar só as mais usadas':'Ver todas as emoções')+'</button></div>'+
  '<div><h3>Período</h3><select class="dr-sel" id="dr-periodo"><option value="todos">Todo o diário</option>'+periodos().map(function(p){var d=pd(p+'-01');return '<option value="'+p+'"'+(f.periodo===p?' selected':'')+'>'+MESES[d.getMonth()]+' de '+d.getFullYear()+'</option>'}).join('')+'</select></div>'+
 '</div>';
 var mob='<div class="dr-chips-mob"><label class="dr-busca">'+U.busca+'<input id="dr-busca-m" type="search" placeholder="Buscar no diário" value="'+esc(f.busca)+'"></label>'+
  '<div class="dr-rol">'+ver.map(function(v){return '<button data-ver="'+v[0]+'" aria-pressed="'+(f.ver===v[0]&&!f.cat)+'">'+v[1].replace(' os registros','').replace(' para o futuro','')+'</button>'}).join('')+CATS.map(function(c){return '<button data-cat="'+c.id+'" aria-pressed="'+(f.cat===c.id)+'" style="--dr-cfg:'+c.c+'"><i></i>'+c.n.replace('Dia de ','').replace('Dia ','')+'</button>'}).join('')+'</div>'+
  '<div class="dr-rol">'+emos.slice(0,12).map(function(e){var x=EMO[e];return '<button data-emo="'+e+'" aria-pressed="'+(f.emos.indexOf(e)>-1)+'" style="--dr-cfg:'+x.c+'"><i style="border-radius:50%"></i>'+x.n+'</button>'}).join('')+'</div></div>';
 var corpo='';
 if(!lista.length)corpo='<div class="dr-vazio">Nenhum registro com esses filtros.</div>';
 else{
  var fix=lista.filter(function(r){return r.fixado}),resto=f.ver==='fix'?[]:lista.filter(function(r){return !r.fixado});
  if(fix.length)corpo+='<div class="dr-fixos"><div class="dr-mes">Fixados <span>'+fix.length+'</span></div>'+fix.map(item).join('')+'</div>';
  var mes='';var grupo=[];function sai(){if(grupo.length){var d=pd(mes+'-01');corpo+='<div class="dr-mes">'+MESES[d.getMonth()].replace(/^./,function(c){return c.toUpperCase()})+' de '+d.getFullYear()+' <span>'+grupo.length+'</span></div>'+grupo.map(item).join('')}}
  resto.forEach(function(r){var m=r.data.slice(0,7);if(m!==mes){sai();mes=m;grupo=[]}grupo.push(r)});sai();
 }
 var rot=f.cat?cat(f.cat).n:(f.ver==='fix'?'Fixados':f.ver==='fav'?'Favoritos':f.ver==='cartas'?'Cartas para o futuro':'Todos os registros');
 return '<div class="dr-reg">'+cat_html+'<div style="display:flex;flex-direction:column;gap:12px;min-width:0">'+mob+nesteDia()+
  '<div class="dr-card dr-lista-card"><div class="dr-lista-topo"><div><b>'+esc(rot)+'</b> <small>· '+lista.length+(lista.length===1?' registro':' registros')+'</small></div>'+
  '<select class="dr-sel dr-ord" id="dr-ordem"><option value="rec"'+(st.ordem==='rec'?' selected':'')+'>Mais recentes</option><option value="ant"'+(st.ordem==='ant'?' selected':'')+'>Mais antigos</option></select></div>'+
  '<div class="dr-lista" id="dr-lista">'+corpo+'</div></div></div></div>';
}

function nesteDia(){
 if(st.semNesteDia===HOJE)return '';
 var md=HOJE.slice(5),ano=+HOJE.slice(0,4);
 var achados=DB.registros.filter(function(r){return r.data.slice(5)===md&&+r.data.slice(0,4)<ano&&!aindaTrancada(r)}).sort(function(a,b){return a.data<b.data?1:-1});
 if(!achados.length)return '';var r=achados[0],ic=IC.get(r.icone),anos=ano-(+r.data.slice(0,4));
 return '<div class="dr-card dr-neste"><span class="dr-av" style="--dr-av:'+ic.bg+'">'+ic.svg+'</span><div class="dr-neste-tx"><p class="dr-eyebrow">Neste dia, há '+(anos===1?'1 ano':anos+' anos')+'</p><b>'+esc(r.titulo)+'</b></div>'+
  '<button class="dr-btn sm" data-abrir="'+r.id+'">Reler</button><button class="dr-ico" data-a="semneste" title="Esconder hoje" aria-label="Esconder hoje">'+U.fechar+'</button></div>';
}

/* ---------- modal ---------- */
var modal=null;
function abrirModal(html,cls){fecharModal();modal=document.createElement('div');modal.className='dr-fundo';modal.innerHTML='<div class="dr-modal '+(cls||'')+'" role="dialog" aria-modal="true">'+html+'</div>';document.body.appendChild(modal);document.body.style.overflow='hidden';
 modal.addEventListener('click',function(e){if(e.target===modal){if(edAtual)edAtual.sair();else fecharModal()}});return modal}
function fecharModal(){edAtual=null;if(modal){modal.remove();modal=null;document.body.style.overflow=''}}
function reg(id){for(var i=0;i<DB.registros.length;i++)if(DB.registros[i].id===id)return DB.registros[i]}
function etqs(r){var c=cat(r.categoria),h='';
 if(c)h+='<span class="dr-etq cat" style="--dr-bg:'+c.bg+';--dr-fg:'+c.fg+';--dr-c:'+c.c+'"><i></i>'+c.n+'</span>';
 r.emocoes.forEach(function(e){var x=EMO[e];h+='<span class="dr-etq" style="--dr-bg:'+x.bg+';--dr-fg:'+x.fg+';--dr-c:'+x.c+'"><i></i>'+x.n+'</span>'});
 r.etiquetas.forEach(function(t){h+='<span class="dr-etq livre" style="--dr-c:'+t.c+'">'+esc(t.t)+'</span>'});return h}
function ler(id){var r=reg(id);if(!r)return;var ic=IC.get(r.icone);
 if(aindaTrancada(r)){var mt=abrirModal('<div class="dr-modal-corpo dr-carta-fechada">'+IC.get('carta').svg+'<h2>'+esc(r.titulo)+'</h2><p class="dr-sub">Esta carta foi escrita em '+dataLonga(r.data)+' e só abre em '+dataLonga(r.abreEm)+'.</p><p class="dr-sub">Até lá, o texto fica fechado, combinado com você mesma.</p><div style="margin-top:18px"><button class="dr-btn pri" data-m="ok">Guardar de novo</button></div></div>');
  mt.firstChild.style.width='min(460px,100%)';mt.firstChild.style.height='auto';mt.firstChild.style.borderRadius='18px';mt.addEventListener('click',function(e){if(e.target.closest('[data-m]'))fecharModal()});return}
 var m=abrirModal('<div class="dr-modal-topo"><p class="dr-eyebrow">Registro do diário</p>'+
  '<button class="dr-ico'+(r.fixado?' on':'')+'" data-m="fixar" title="'+(r.fixado?'Desafixar':'Fixar')+'" aria-label="Fixar">'+U.pin+'</button>'+
  '<button class="dr-ico'+(r.favorito?' on':'')+'" data-m="fav" title="Favoritar" aria-label="Favoritar">'+(r.favorito?U.fav.replace('fill="none"','fill="currentColor"'):U.fav)+'</button>'+
  '<button class="dr-btn sm" data-m="editar">'+U.edit+'Editar</button><button class="dr-btn sm perigo" data-m="apagar">'+U.lixo+'Apagar</button>'+
  '<button class="dr-ico" data-m="fechar" aria-label="Fechar">'+U.fechar+'</button></div>'+
  '<div class="dr-modal-corpo"><div class="dr-ler-cab"><span class="dr-av" style="--dr-av:'+ic.bg+'">'+ic.svg+'</span><div><h2>'+esc(r.titulo)+'</h2><p>'+dataLonga(r.data)+(r.abreEm?' · carta aberta em '+dataCurta(r.abreEm)+' de '+r.abreEm.slice(0,4):'')+'</p></div></div>'+
  '<div class="dr-etqs">'+etqs(r)+'</div><div class="dr-texto">'+r.html+'</div>'+
  (r.fotos.length?'<div class="dr-memorias"><h4>Memórias deste registro</h4><small>Fotos guardadas só aqui. Não vão para a Fototeca.</small><div class="dr-fotos">'+r.fotos.map(function(f){return '<figure><img src="'+esc(Store.foto(f))+'" alt=""></figure>'}).join('')+'</div></div>':'')+
  '</div>');
 m.addEventListener('click',function(e){var b=e.target.closest('[data-m]');if(!b)return;var a=b.dataset.m;
  if(a==='fechar')fecharModal();
  if(a==='fixar'){r.fixado=!r.fixado;Store.put('diario',r);toast(r.fixado?'Fixado no topo':'Desafixado');ler(id);render()}
  if(a==='fav'){r.favorito=!r.favorito;Store.put('diario',r);ler(id);render()}
  if(a==='editar')editar(id);
  if(a==='apagar')apagar(id)});
}
function apagar(id){var r=reg(id);
 var m=abrirModal('<div class="dr-modal-corpo" style="max-width:440px"><h2 style="margin:0 0 6px;font-size:21px">Apagar este registro?</h2><p class="dr-sub">“'+esc(r.titulo)+'” e as fotos dele somem do diário. Não dá para desfazer.</p>'+
 '<div style="display:flex;gap:10px;margin-top:20px;justify-content:flex-end"><button class="dr-btn" data-m="nao">Cancelar</button><button class="dr-btn pri" data-m="sim" style="background:#B3261E;border-color:#B3261E">Apagar</button></div></div>');
 m.firstChild.style.width='min(460px,100%)';m.firstChild.style.height='auto';m.firstChild.style.borderRadius='18px';
 m.addEventListener('click',function(e){var b=e.target.closest('[data-m]');if(!b)return;if(b.dataset.m==='sim'){DB.registros=DB.registros.filter(function(x){return x.id!==id});Store.del('diario',id);fecharModal();render();toast('Registro apagado')}else fecharModal()});
}

/* ---------- editor ---------- */
var MARCAS=[['#FBE3EE','Rosa'],['#ECE4FA','Lilás'],['#FCE9DF','Pêssego'],['#E4EEF9','Azul'],['#FFF4CC','Amarelo']];
var TINTAS=[['#141B4D','Marinho'],['#B4497E','Rosa antigo'],['#8A4E7A','Malva'],['#6A58A8','Lilás'],['#4A5A8C','Azul']];
function maisUmAno(s){var p=s.split('-');return iso(new Date(+p[0]+1,p[1]-1,+p[2]))}
var edAtual=null; /* editor aberto: {sujo(),salvar()} para o fecho automático não perder texto */
function editar(id,op){op=op||{};
 var r=id?reg(id):null;
 var d=r?JSON.parse(JSON.stringify(r)):{id:uid(),titulo:op.carta?'Para a Aline de '+(+HOJE.slice(0,4)+1):'',data:HOJE,categoria:null,emocoes:[],icone:op.carta?'carta':'coracao',fixado:false,favorito:false,etiquetas:[],fotos:[],html:'',abreEm:op.carta?maisUmAno(HOJE):''};
 if(r&&aindaTrancada(r))return ler(id);
 var corEtq=CORES_ETQ[0],aba='texto',sujo=false,faixa=r&&r.html?'':'perg',faixaAntes='';
 function lado(){
  return '<div class="dr-dia-grade"><div class="dr-lado"><h4>Desenho do dia</h4><div class="dr-icones">'+IC.lista.map(function(k){var x=IC.get(k);return '<button data-ic="'+k+'" title="'+x.nome+'" aria-label="'+x.nome+'" aria-pressed="'+(d.icone===k)+'" style="background:'+(d.icone===k?x.bg:'')+'">'+x.svg+'</button>'}).join('')+'</div></div>'+
  '<div class="dr-lado"><h4>Tipo do dia</h4><div class="dr-cats">'+CATS.map(function(c){return '<button data-cat="'+c.id+'" aria-pressed="'+(d.categoria===c.id)+'" style="--dr-cbg:'+c.bg+';--dr-cfg:'+c.fg+'"><i style="background:'+c.c+'"></i>'+c.n+'</button>'}).join('')+'</div></div></div>'+
  '<div class="dr-lado"><h4>Emoções do dia <small>'+d.emocoes.length+' escolhidas</small></h4><div class="dr-emos">'+GRUPOS.map(function(g){return '<div class="dr-gr">'+g[0]+'</div><div class="dr-l">'+g[1].map(function(e){var x=EMO[e[0]];return '<button data-emo="'+x.id+'" aria-pressed="'+(d.emocoes.indexOf(x.id)>-1)+'" style="--dr-c:'+x.c+';--dr-bg:'+x.bg+';--dr-fg:'+x.fg+'"><i></i>'+x.n+'</button>'}).join('')+'</div>'}).join('')+'</div></div>'+
  '<div class="dr-dia-grade"><div class="dr-lado"><h4>Etiquetas</h4><div class="dr-etqs" style="margin:0 0 8px">'+d.etiquetas.map(function(t,i){return '<span class="dr-etq livre" style="--dr-c:'+t.c+'">'+esc(t.t)+'<button data-rmetq="'+i+'" aria-label="Tirar etiqueta">×</button></span>'}).join('')+'</div>'+
   '<div class="dr-livres"><input id="dr-etq-in" placeholder="Nova etiqueta (ex.: faculdade)"><button class="dr-btn sm" data-a="addetq">Pôr</button></div><div class="dr-paleta">'+CORES_ETQ.map(function(c){return '<button data-cor="'+c+'" aria-pressed="'+(c===corEtq)+'" style="background:'+c+'" aria-label="Cor"></button>'}).join('')+'</div></div>'+
  '<div class="dr-lado"><h4>Carta para o futuro</h4><label class="dr-passar"><button class="dr-sw2" role="switch" data-a="tcarta" aria-checked="'+!!d.abreEm+'"></button>Trancar até uma data</label>'+
   (d.abreEm?'<div class="dr-carta-data"><span>Abre em</span><input type="date" id="dr-abre" min="'+HOJE+'" value="'+d.abreEm+'"></div><small class="dr-nota">Até essa data o texto fica fechado, só o título aparece na lista.</small>':'')+
  '<h4 style="margin-top:18px">Destaque</h4><div class="dr-toggles"><button class="dr-btn sm" data-a="tfix" aria-pressed="'+d.fixado+'">'+U.pin+'Fixar</button><button class="dr-btn sm" data-a="tfav" aria-pressed="'+d.favorito+'">'+U.fav+'Favoritar</button></div></div></div>';
 }
 function fotos(){return '<div class="dr-memorias" style="margin-top:0"><h4>Memórias deste registro</h4><small>Fotos guardadas só aqui. Não vão para a Fototeca.</small><div class="dr-fotos">'+d.fotos.map(function(f,i){return '<figure><img src="'+esc(Store.foto(f))+'" alt=""><button data-rmfoto="'+i+'" aria-label="Tirar foto">×</button></figure>'}).join('')+
  '<label class="dr-foto-add">'+U.foto+'Escolher fotos<input type="file" accept="image/*" multiple hidden id="dr-foto-in"></label></div></div>'}
 function abaBtn(k,n,ic){return '<button class="dr-aba" role="tab" data-aba="'+k+'" aria-selected="'+(aba===k)+'">'+ic+n+'</button>'}
 function abasHtml(){return abaBtn('texto','Escrever',U.edit)+abaBtn('dia','Como foi o dia'+(d.emocoes.length||d.categoria?' <i class="dr-pt-ok"></i>':''),U.fav)+abaBtn('fotos','Fotos'+(d.fotos.length?' <small class="dr-qt">'+d.fotos.length+'</small>':''),U.foto)}
 var B=function(cmd,tit,html){return '<button type="button" data-cmd="'+cmd+'" title="'+tit+'" aria-label="'+tit+'">'+html+'</button>'};
 var barra='<div class="dr-barra" role="toolbar" aria-label="Ferramentas de escrita">'+
  B('undo','Desfazer (Ctrl+Z)',U.desfazer)+B('redo','Refazer',U.refazer)+'<span class="dr-sep"></span>'+
  '<span class="dr-seg" role="group" aria-label="Estilo"><button type="button" data-bloco="p" title="Texto normal">Texto</button><button type="button" data-bloco="h3" title="Subtítulo">Título</button></span><span class="dr-sep"></span>'+
  B('bold','Negrito (Ctrl+B)','<b>N</b>')+B('italic','Itálico (Ctrl+I)','<i style="font-family:Georgia,serif;font-size:17px">I</i>')+B('underline','Sublinhado (Ctrl+U)','<u>S</u>')+B('strikeThrough','Riscado','<s>R</s>')+'<span class="dr-sep"></span>'+
  '<button type="button" data-faixa="marca" title="Marca-texto" aria-label="Marca-texto">'+U.marca+'<i class="dr-dot" style="background:#F6C9DD"></i></button>'+
  '<button type="button" data-faixa="tinta" title="Cor da letra" aria-label="Cor da letra"><span class="dr-a">A</span><i class="dr-dot" style="background:#B4497E"></i></button><span class="dr-sep"></span>'+
  B('insertUnorderedList','Lista',U.lista)+B('insertOrderedList','Lista numerada',U.num)+'<button type="button" data-x="check" title="Lista de afazeres" aria-label="Lista de afazeres">'+U.tarefa+'</button>'+
  '<button type="button" data-x="aspas" title="Citação" aria-label="Citação">'+U.aspas+'</button>'+B('insertHorizontalRule','Divisória',U.linha)+B('removeFormat','Limpar formatação',U.limpar)+
  '<span class="dr-sep"></span><button type="button" class="dr-travou" data-faixa="perg" title="Uma pergunta para começar">Travou?</button></div>';
 function faixaHtml(){
  if(faixa==='marca')return '<div class="dr-faixa"><span>Marca-texto</span>'+MARCAS.map(function(c){return '<button type="button" data-marca="'+c[0]+'" title="'+c[1]+'" aria-label="Marca-texto '+c[1]+'" style="background:'+c[0]+'"></button>'}).join('')+'<button type="button" class="dr-tirar" data-marca="transparent">Tirar marca</button><button type="button" class="dr-ico dr-fx" data-faixa="" aria-label="Fechar">'+U.fechar+'</button></div>';
  if(faixa==='tinta')return '<div class="dr-faixa"><span>Cor da letra</span>'+TINTAS.map(function(c){return '<button type="button" data-tinta="'+c[0]+'" title="'+c[1]+'" aria-label="Cor '+c[1]+'" class="dr-tinta" style="color:'+c[0]+'">A</button>'}).join('')+'<button type="button" class="dr-ico dr-fx" data-faixa="" aria-label="Fechar">'+U.fechar+'</button></div>';
  if(faixa==='perg')return '<div class="dr-faixa dr-faixa-perg"><span>Comece por aqui:</span><button type="button" class="dr-pq-txt" data-a="usarperg" title="Pôr esta pergunta no texto">'+esc(PERGUNTAS[st.perg%PERGUNTAS.length])+'</button><button type="button" class="dr-btn sm" data-a="outraperg">Outra</button><button type="button" class="dr-ico dr-fx" data-faixa="" aria-label="Fechar">'+U.fechar+'</button></div>';
  if(faixa==='sair')return '<div class="dr-faixa dr-faixa-sair"><span>Você escreveu coisas que ainda não foram salvas.</span><button type="button" class="dr-btn sm" data-a="ficar">Continuar escrevendo</button><button type="button" class="dr-btn sm" data-a="descartar">Sair sem salvar</button><button type="button" class="dr-btn sm pri" data-m="salvar">Salvar e sair</button></div>';
  return ''}
 var m=abrirModal('<div class="dr-modal-topo dr-ed-topo"><p class="dr-eyebrow">'+(r?'Editando':(op.carta?'Carta para o futuro':'Novo registro'))+'</p><div class="dr-abas dr-ed-abas" role="tablist" id="dr-ed-abas">'+abasHtml()+'</div><button class="dr-ico" data-m="fechar" aria-label="Fechar">'+U.fechar+'</button></div>'+
  '<div class="dr-ed2">'+
   '<section class="dr-pn" data-pn="texto"><div class="dr-ed-cab"><div class="dr-ed-linha"><input class="dr-ed-tit" id="dr-tit" placeholder="Dê um título ao dia" value="'+esc(d.titulo)+'" autocomplete="off">'+
    '<label class="dr-ed-data">'+U.cal.replace('<svg','<svg width="16" height="16"')+'<input type="date" id="dr-data" value="'+d.data+'" aria-label="Data"></label></div>'+barra+'<div id="dr-faixa">'+faixaHtml()+'</div></div>'+
    '<div class="dr-folha" id="dr-folha"><div class="dr-escrita" id="dr-escrita" contenteditable="true" spellcheck="true" lang="pt-BR" role="textbox" aria-multiline="true" aria-label="Texto do dia" data-ph="Como foi hoje? Escreva do seu jeito…">'+d.html+'</div></div></section>'+
   '<section class="dr-pn" data-pn="dia" hidden><div class="dr-pn-rola" id="dr-lado">'+lado()+'</div></section>'+
   '<section class="dr-pn" data-pn="fotos" hidden><div class="dr-pn-rola" id="dr-fotos-box">'+fotos()+'</div></section>'+
  '</div>'+
  '<div class="dr-ed-rodape"><small id="dr-ed-st">Só você vê. Ctrl+S salva.</small><button class="dr-btn" data-m="fechar">Cancelar</button><button class="dr-btn pri" data-m="salvar">Salvar registro</button></div>','dr-modal-ed');
 var ed=$('#dr-escrita',m),faixaBox=$('#dr-faixa',m),salvo=null;
 try{document.execCommand('defaultParagraphSeparator',false,'p')}catch(e){}
 function marcarSujo(){if(!sujo){sujo=true;$('#dr-ed-st',m).textContent='Alterações ainda não salvas. Ctrl+S salva.'}}
 function lembrar(){var s=getSelection();if(s.rangeCount&&ed.contains(s.anchorNode))salvo=s.getRangeAt(0).cloneRange()}
 function voltar(){ed.focus({preventScroll:true});var s=getSelection();if(salvo&&(!s.rangeCount||!ed.contains(s.anchorNode))){s.removeAllRanges();s.addRange(salvo)}else if(!s.rangeCount||!ed.contains(s.anchorNode)){var rg=document.createRange();rg.selectNodeContents(ed);rg.collapse(false);s.removeAllRanges();s.addRange(rg)}}
 function cmd(c,v){voltar();try{document.execCommand('styleWithCSS',false,c==='hiliteColor'||c==='foreColor')}catch(e){}document.execCommand(c,false,v==null?null:v);lembrar();marcarSujo();estado();verCursor()}
 function bloco(){var s=getSelection();if(!s.rangeCount)return '';var n=s.anchorNode;while(n&&n!==ed){if(/^(H3|P|BLOCKQUOTE|LI|DIV)$/.test(n.nodeName))return n.nodeName;n=n.parentNode}return ''}
 function estado(){if(!m.isConnected)return;var sl0=getSelection(),dentro=!!(sl0.rangeCount&&ed.contains(sl0.anchorNode));$$('.dr-barra [data-cmd]',m).forEach(function(b){var c=b.dataset.cmd;if(/^(bold|italic|underline|strikeThrough|insertUnorderedList|insertOrderedList)$/.test(c)){var on=false;if(dentro)try{on=document.queryCommandState(c)}catch(e){}b.classList.toggle('on',on)}});
  var bl=bloco();$$('.dr-seg button',m).forEach(function(b){b.classList.toggle('on',(b.dataset.bloco==='h3')===(bl==='H3'))});
  $$('.dr-barra [data-faixa]',m).forEach(function(b){b.classList.toggle('on',!!faixa&&b.dataset.faixa===faixa)})}
 function verCursor(){var f=$('#dr-folha',m),sl=getSelection();if(!f||!sl.rangeCount||!ed.contains(sl.anchorNode))return;var rc=sl.getRangeAt(0).getClientRects();var r1=rc.length?rc[rc.length-1]:null;if(!r1)return;var fb=f.getBoundingClientRect();if(r1.bottom>fb.bottom-16)f.scrollTop+=r1.bottom-fb.bottom+40;else if(r1.top<fb.top+8)f.scrollTop-=fb.top-r1.top+40}
 function poeFaixa(f){faixa=f;faixaBox.innerHTML=faixaHtml();estado();setTimeout(verCursor,0)}
 function irAba(k){aba=k;$$('.dr-pn',m).forEach(function(p){p.hidden=p.dataset.pn!==k});$('#dr-ed-abas',m).innerHTML=abasHtml();if(k==='texto')setTimeout(voltar,0)}
 function relado(){var el=$('#dr-lado',m),s=el.scrollTop;el.innerHTML=lado();el.scrollTop=s;$('#dr-ed-abas',m).innerHTML=abasHtml();marcarSujo()}
 function refotos(){$('#dr-fotos-box',m).innerHTML=fotos();ligaFoto();$('#dr-ed-abas',m).innerHTML=abasHtml();marcarSujo()}
 function ligaFoto(){var inp=$('#dr-foto-in',m);if(inp)inp.onchange=function(){var fs=Array.prototype.slice.call(inp.files);if(fs.length)toast('Guardando '+(fs.length>1?fs.length+' fotos':'a foto')+'…');fs.forEach(function(file){comprimir(file,function(u,blob){Store.subirFoto(blob,u).then(function(x){d.fotos.push(x);refotos()}).catch(function(){toast('Não consegui guardar a foto.')})})})}}
 ligaFoto();
 function salvar(silencio){d.titulo=$('#dr-tit',m).value.trim()||'Sem título';d.data=$('#dr-data',m).value||HOJE;d.html=limpar(ed.innerHTML);
  if(d.abreEm&&d.abreEm<=HOJE){if(!silencio){toast('Escolha uma data depois de hoje para abrir a carta.');irAba('dia')}if(!silencio)return false;d.abreEm=''}
  var i2=-1;DB.registros.forEach(function(x,k){if(x.id===d.id)i2=k});if(i2>-1)DB.registros[i2]=d;else DB.registros.push(d);Store.put('diario',d);sujo=false;edAtual=null;fecharModal();render();
  if(!silencio)toast(d.abreEm?'Carta guardada até '+dataCurta(d.abreEm)+' de '+d.abreEm.slice(0,4):'Registro salvo');return true}
 function sair(){if(sujo){if(aba!=='texto')irAba('texto');faixaAntes=faixa;poeFaixa('sair');return}edAtual=null;fecharModal()}
 edAtual={sujo:function(){return sujo},salvar:function(){salvar(true)},sair:sair};
 document.addEventListener('selectionchange',function sc(){if(!m.isConnected){document.removeEventListener('selectionchange',sc);return}lembrar();estado()});
 ed.addEventListener('input',marcarSujo);
 $('#dr-tit',m).addEventListener('input',marcarSujo);
 ed.addEventListener('paste',function(e){var cd=e.clipboardData;if(!cd)return;var tx=cd.getData('text/plain');if(cd.types&&Array.prototype.indexOf.call(cd.types,'Files')>-1&&!tx)return;e.preventDefault();
  var h=esc(tx).replace(/\r\n?/g,'\n').split(/\n{2,}/).map(function(p){return '<p>'+p.replace(/\n/g,'<br>')+'</p>'}).join('');document.execCommand(tx.indexOf('\n')>-1?'insertHTML':'insertText',false,tx.indexOf('\n')>-1?h:tx);marcarSujo()});
 ed.addEventListener('click',function(e){var li=e.target.closest('ul.dr-check>li');if(!li)return;var x=e.clientX-li.getBoundingClientRect().left;if(x<26){li.classList.toggle('feito');marcarSujo()}});
 m.addEventListener('mousedown',function(e){if(e.target.closest('.dr-barra button,.dr-faixa button'))e.preventDefault()});
 m.addEventListener('click',function(e){
  var t=e.target,b;
  if(b=t.closest('[data-aba]')){irAba(b.dataset.aba);return}
  if((b=t.closest('.dr-barra [data-cmd]'))){cmd(b.dataset.cmd);return}
  if(b=t.closest('[data-bloco]')){cmd('formatBlock','<'+b.dataset.bloco+'>');return}
  if(b=t.closest('[data-faixa]')){poeFaixa(faixa===b.dataset.faixa?'':b.dataset.faixa);if(faixa!=='perg')voltar();return}
  if(b=t.closest('[data-marca]')){cmd('hiliteColor',b.dataset.marca);return}
  if(b=t.closest('[data-tinta]')){cmd('foreColor',b.dataset.tinta);return}
  if(b=t.closest('[data-x]')){if(b.dataset.x==='aspas'){cmd('formatBlock',bloco()==='BLOCKQUOTE'?'<p>':'<blockquote>')}else{cmd('insertUnorderedList');var sel=getSelection();var n=sel.anchorNode;while(n&&n!==ed&&n.nodeName!=='UL')n=n.parentNode;if(n&&n.nodeName==='UL')n.classList.add('dr-check')}return}
  if(b=t.closest('[data-ic]')){d.icone=b.dataset.ic;relado();return}
  if(b=t.closest('.dr-lado [data-cat]')){d.categoria=d.categoria===b.dataset.cat?null:b.dataset.cat;relado();return}
  if(b=t.closest('.dr-lado [data-emo]')){var i=d.emocoes.indexOf(b.dataset.emo);if(i>-1)d.emocoes.splice(i,1);else d.emocoes.push(b.dataset.emo);relado();return}
  if(b=t.closest('[data-cor]')){corEtq=b.dataset.cor;relado();return}
  if(b=t.closest('[data-rmetq]')){d.etiquetas.splice(+b.dataset.rmetq,1);relado();return}
  if(b=t.closest('[data-rmfoto]')){d.fotos.splice(+b.dataset.rmfoto,1);refotos();return}
  if(b=t.closest('[data-a="addetq"]')){var v=$('#dr-etq-in',m).value.trim();if(v){d.etiquetas.push({t:v,c:corEtq});relado();var inp=$('#dr-etq-in',m);if(inp)inp.focus()}return}
  if(b=t.closest('[data-a="tfix"]')){d.fixado=!d.fixado;relado();return}
  if(b=t.closest('[data-a="tfav"]')){d.favorito=!d.favorito;relado();return}
  if(b=t.closest('[data-a="tcarta"]')){d.abreEm=d.abreEm?'':maisUmAno(HOJE);if(d.abreEm&&d.icone==='coracao')d.icone='carta';relado();return}
  if(b=t.closest('[data-a="outraperg"]')){st.perg++;var q0=$('.dr-pq-txt',m);if(q0)q0.textContent=PERGUNTAS[st.perg%PERGUNTAS.length];return}
  if(b=t.closest('[data-a="usarperg"]')){var q=PERGUNTAS[st.perg%PERGUNTAS.length];ed.focus();var sel2=getSelection(),rg=document.createRange();rg.selectNodeContents(ed);rg.collapse(false);sel2.removeAllRanges();sel2.addRange(rg);document.execCommand('insertHTML',false,'<h3>'+esc(q)+'</h3><p><br></p>');marcarSujo();poeFaixa('');return}
  if(b=t.closest('[data-a="ficar"]')){poeFaixa(faixaAntes==='sair'?'':faixaAntes);voltar();return}
  if(b=t.closest('[data-a="descartar"]')){sujo=false;edAtual=null;fecharModal();return}
  if(b=t.closest('[data-m]')){if(b.dataset.m==='fechar')sair();if(b.dataset.m==='salvar')salvar(false)}
 });
 m.addEventListener('change',function(e){if(e.target.id==='dr-abre'){d.abreEm=e.target.value;marcarSujo()}if(e.target.id==='dr-data')marcarSujo()});
 m.addEventListener('keydown',function(e){
  if(e.target.id==='dr-etq-in'&&e.key==='Enter'){e.preventDefault();$('[data-a="addetq"]',m).click();return}
  if(e.target.id==='dr-tit'&&e.key==='Enter'){e.preventDefault();voltar();return}
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&(e.key==='s'||e.key==='S')){e.preventDefault();salvar(false);return}
  if(e.key==='Escape'){e.preventDefault();sair()}
  e.stopPropagation();
 });
 if(!r)setTimeout(function(){$('#dr-tit',m).focus()},30);else setTimeout(function(){voltar();var f=$('#dr-folha',m);if(f)f.scrollTop=0},30);
 estado();
}
function comprimir(file,cb){var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var k=Math.min(1,1800/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);var u=c.toDataURL('image/jpeg',.84);c.toBlob(function(b){cb(u,b)},'image/jpeg',.84)};im.src=fr.result};fr.readAsDataURL(file)}

/* ---------- registro rápido ---------- */
function rapido(){
 var d={icone:'nuvem',categoria:null};
 var rapIc=['coracao','margarida','estrela','lua','nuvem','chuva','gota','xicara'];
 function corpo(){return '<div class="dr-modal-topo"><p class="dr-eyebrow">Registro rápido</p><button class="dr-ico" data-m="fechar" aria-label="Fechar">'+U.fechar+'</button></div>'+
  '<div class="dr-modal-corpo dr-rap"><p class="dr-sub">Para os dias sem energia: uma linha em cada campo já basta.</p>'+
  '<label class="dr-campo"><span>O que aconteceu</span><textarea id="rp1" rows="2"></textarea></label>'+
  '<label class="dr-campo"><span>O que eu senti</span><textarea id="rp2" rows="2"></textarea></label>'+
  '<label class="dr-campo"><span>O que eu quero guardar</span><textarea id="rp3" rows="2"></textarea></label>'+
  '<div class="dr-lado"><h4>Desenho do dia</h4><div class="dr-icones dr-icones-rap">'+rapIc.map(function(k){var x=IC.get(k);return '<button data-ic="'+k+'" title="'+x.nome+'" aria-label="'+x.nome+'" aria-pressed="'+(d.icone===k)+'">'+x.svg+'</button>'}).join('')+'</div></div>'+
  '<div class="dr-lado"><h4>Tipo do dia <small>opcional</small></h4><div class="dr-cats">'+CATS.map(function(c){return '<button data-cat="'+c.id+'" aria-pressed="'+(d.categoria===c.id)+'" style="--dr-cbg:'+c.bg+';--dr-cfg:'+c.fg+'"><i style="background:'+c.c+'"></i>'+c.n+'</button>'}).join('')+'</div></div></div>'+
  '<div class="dr-ed-rodape"><small>Depois dá para completar no editor.</small><button class="dr-btn" data-m="fechar">Cancelar</button><button class="dr-btn pri" data-m="salvar">Guardar</button></div>'}
 var m=abrirModal(corpo(),'dr-modal-rap');m.firstChild.style.width='min(620px,100%)';
 function vals(){return [$('#rp1',m).value,$('#rp2',m).value,$('#rp3',m).value]}
 m.addEventListener('click',function(e){var b,t=e.target;
  if(b=t.closest('[data-ic]')){var v=vals();d.icone=b.dataset.ic;m.firstChild.innerHTML=corpo();['rp1','rp2','rp3'].forEach(function(k,i){$('#'+k,m).value=v[i]});return}
  if(b=t.closest('[data-cat]')){var v2=vals();d.categoria=d.categoria===b.dataset.cat?null:b.dataset.cat;m.firstChild.innerHTML=corpo();['rp1','rp2','rp3'].forEach(function(k,i){$('#'+k,m).value=v2[i]});return}
  if(b=t.closest('[data-m]')){if(b.dataset.m==='fechar')return fecharModal();
   var v3=vals();if(!v3.join('').trim()){toast('Escreva pelo menos uma linha.');return}
   var tit=['O que aconteceu','O que eu senti','O que eu quero guardar'],html='';
   v3.forEach(function(x,i){if(x.trim())html+='<h3>'+tit[i]+'</h3><p>'+esc(x.trim()).replace(/\n/g,'<br>')+'</p>'});
   var r={id:uid(),titulo:(v3[0].trim().split('\n')[0].slice(0,60)||'Registro rápido'),data:HOJE,categoria:d.categoria,emocoes:[],icone:d.icone,fixado:false,favorito:false,etiquetas:[],fotos:[],html:html,rapido:true};
   DB.registros.push(r);Store.put('diario',r);fecharModal();render();toast('Guardado. Dá para completar depois.')}
 });
 setTimeout(function(){var x=$('#rp1',m);x&&x.focus()},30);
}

/* ---------- calendário secreto ---------- */
function itensDia(s){return DB.cal.filter(function(c){return c.data===s})}
function regsDia(s){return DB.registros.filter(function(r){return r.data===s})}
function mosaico(ano,mes){
 var n=new Date(ano,mes+1,0).getDate(),pre=new Date(ano,mes,1).getDay(),h='';
 for(var i=0;i<pre;i++)h+='<i class="dr-mq vazio"></i>';
 for(var d=1;d<=n;d++){var s=iso(new Date(ano,mes,d)),rs=regsDia(s).filter(function(r){return !aindaTrancada(r)}),cores=[];
  rs.forEach(function(r){(r.emocoes.length?r.emocoes.slice(0,2):[]).forEach(function(e){if(cores.length<2)cores.push(EMO[e].c)});if(!cores.length&&cat(r.categoria))cores.push(cat(r.categoria).c)});
  var bg=!cores.length?'':cores.length===1?cores[0]:'linear-gradient(90deg,'+cores[0]+' 50%,'+cores[1]+' 50%)';
  h+='<i class="dr-mq'+(s>HOJE?' fut':'')+(cores.length?' tem':'')+'"'+(bg?' style="background:'+bg+'"':'')+' title="'+(rs.length?esc(rs.map(function(r){return r.emocoes.map(function(e){return EMO[e].n}).join(', ')}).join(' · ')):'')+'"></i>'}
 return '<div class="dr-card dr-mosaico"><p class="dr-eyebrow">Mosaico de '+MESES[mes]+'</p><div class="dr-mq-grade">'+h+'</div><small class="dr-nota">Cada quadrinho é um dia, na cor das emoções que você marcou.</small></div>';
}
function telaCalendario(){
 var m=st.calMes,ano=m.getFullYear(),mes=m.getMonth(),ini=new Date(ano,mes,1-new Date(ano,mes,1).getDay());
 var cel='';SEM.forEach(function(s){cel+='<div class="dr-ds">'+s+'</div>'});
 for(var i=0;i<42;i++){var d=new Date(ini.getFullYear(),ini.getMonth(),ini.getDate()+i),s=iso(d),fora=d.getMonth()!==mes;
  if(i>=35&&fora&&d.getDate()<8&&i%7===0)break;
  var rs=fora?[]:regsDia(s),its=fora?[]:itensDia(s);
  cel+='<button class="dr-dia'+(fora?' fora':'')+(s===HOJE?' hoje':'')+(s===st.diaSel&&!fora?' sel':'')+'" '+(fora?'disabled':'data-dia="'+s+'"')+'><span class="dr-num">'+d.getDate()+'</span>'+
   '<span class="dr-mini">'+rs.map(function(r){return IC.get(r.icone).svg}).join('')+its.map(function(c){return '<i class="dr-pt" style="background:'+(c.tipo==='meta'?'#E9A3C4':c.tipo==='plano'?'#B9C6EE':'#C9B2EC')+'"></i>'}).join('')+'</span>'+
   its.slice(0,2).map(function(c){return '<span class="dr-mk '+c.tipo+(c.feito?' feito':'')+'">'+esc(c.texto)+'</span>'}).join('')+(its.length>2?'<span class="dr-mk item">+'+(its.length-2)+'</span>':'')+'</button>';
 }
 var metas=DB.cal.filter(function(c){return c.tipo==='meta'&&c.data.slice(0,7)===iso(m).slice(0,7)}),feitas=metas.filter(function(c){return c.feito}).length;
 var cal='<div style="display:flex;flex-direction:column;gap:14px;min-width:0"><div class="dr-card dr-cal-card"><div class="dr-cal-topo"><h3>'+MESES[mes].charAt(0).toUpperCase()+MESES[mes].slice(1)+' de '+ano+'</h3>'+
  '<button class="dr-ico" data-a="mesant" aria-label="Mês anterior">'+U.esq+'</button><button class="dr-btn sm" data-a="mesHoje">Hoje</button><button class="dr-ico" data-a="mesprox" aria-label="Próximo mês">'+U.dir+'</button></div>'+
  '<div class="dr-grade">'+cel+'</div><div class="dr-legenda"><span>'+IC.get('coracao').svg.replace('<svg','<svg width="18" height="18"')+'registro do diário</span><span><i style="background:#EEF1FA;border:1px solid #B9C6EE"></i>plano</span><span><i style="background:#FBEDF3;border:1px solid #E9A3C4"></i>meta</span><span><i style="background:#F2EEFA;border:1px solid #C9B2EC"></i>só daqui</span></div></div>'+
  '<div class="dr-duas">'+mosaico(ano,mes)+'<div class="dr-card dr-metas-mes"><p class="dr-eyebrow">Metas de '+MESES[mes]+'</p><div class="dr-barra-prog"><i style="width:'+(metas.length?feitas/metas.length*100:0)+'%"></i></div><small style="color:#5B6178;font-size:13.5px">'+feitas+' de '+metas.length+' cumpridas</small></div></div></div>';
 var s=st.diaSel,rs=regsDia(s),its=itensDia(s);
 function li(c){return '<li class="'+(c.feito?'feito':'')+'"><button class="dr-chk'+(c.feito?' on':'')+'" data-feito="'+c.id+'" aria-label="Marcar como feito">'+(c.feito?U.check:'')+'</button><span class="dr-tx">'+esc(c.texto)+'</span>'+
  '<button class="dr-ag'+(c.agenda?' on':'')+'" data-agenda="'+c.id+'" title="'+(c.agenda?'Aparece também na agenda principal':'Fica só no diário')+'">'+(c.agenda?'na agenda':'só aqui')+'</button>'+
  '<button class="dr-ico" data-rmcal="'+c.id+'" aria-label="Apagar" style="width:30px;height:30px">'+U.lixo+'</button></li>'}
 function sec(tit,arr){return arr.length?'<div class="dr-sec"><h4>'+tit+'</h4><ul>'+arr.map(li).join('')+'</ul></div>':''}
 var dia='<div class="dr-card dr-dia-card"><div><p class="dr-eyebrow">'+(s===HOJE?'Hoje':'Dia escolhido')+'</p><h3>'+dataLonga(s).replace(/ de \d{4}$/,'')+'</h3></div>'+
  (rs.length?'<div class="dr-sec"><h4>No diário</h4><ul>'+rs.map(function(r){var ic=IC.get(r.icone);return '<li style="cursor:pointer" data-abrir="'+r.id+'"><span class="dr-av" style="--dr-av:'+ic.bg+'">'+ic.svg+'</span><span class="dr-tx"><b style="font-weight:600">'+esc(r.titulo)+'</b></span></li>'}).join('')+'</ul></div>':'')+
  sec('Planos',its.filter(function(c){return c.tipo==='plano'}))+sec('Metas',its.filter(function(c){return c.tipo==='meta'}))+sec('Só daqui',its.filter(function(c){return c.tipo==='item'}))+
  (!rs.length&&!its.length?'<p class="dr-sub">Nada marcado neste dia ainda.</p>':'')+
  '<div class="dr-novo"><div class="dr-tipo">'+[['plano','Plano'],['meta','Meta'],['item','Só daqui']].map(function(t){return '<button data-tipo="'+t[0]+'" aria-pressed="'+(st.novoTipo===t[0])+'">'+t[1]+'</button>'}).join('')+'</div>'+
  '<input type="text" id="dr-novo-in" placeholder="'+(st.novoTipo==='meta'?'Ex.: ler 20 páginas':st.novoTipo==='plano'?'Ex.: cinema no sábado':'Algo que só você precisa saber')+'">'+
  '<label class="dr-passar"><button class="dr-sw2" role="switch" data-a="novoAgenda" aria-checked="'+st.novoAgenda+'"></button>Mostrar também na agenda principal</label>'+
  '<button class="dr-btn pri" data-a="addcal">'+U.mais+'Adicionar</button></div>'+
  '<div class="dr-segredo">'+U.seg+'<span>Tudo aqui fica escondido. Só vai para a agenda do Início o que você marcar como <b>na agenda</b>, e você pode desmarcar quando quiser.</span></div></div>';
 return '<div class="dr-cal">'+cal+dia+'</div>';
}

function calItem(id){for(var i=0;i<DB.cal.length;i++)if(DB.cal[i].id===id)return DB.cal[i]}
function passarAgenda(c,ligarAg){
 toast(ligarAg?'Passando para a agenda principal…':'Tirando da agenda principal…');
 Store.agenda(c,ligarAg).then(function(ev){c.agenda=ligarAg;c.evento=ligarAg?ev:null;Store.put('diariocal',c);render();toast(ligarAg?'Agora aparece na agenda principal':'Voltou a ficar só no diário')})
  .catch(function(){toast('A agenda do Google não respondeu. Continua só no diário.')});
}
function tentar(){
 if(st.esperaAte>Date.now()){st.erro='Muitas tentativas. Espere um pouquinho.';render();return}
 if(st.pin.length<4){st.erro='A senha tem de 4 a 6 números.';render();tremer();return}
 var p=st.pin;st.pin='';
 if(st.etapa==='criar'){st.primeira=p;st.etapa='confirmar';st.erro='';render();return}
 if(st.etapa==='confirmar'){if(p!==st.primeira){st.etapa='criar';st.primeira='';st.erro='As duas não bateram. Vamos de novo.';render();tremer();return}
  var sl=sal();resumo(sl+':'+p).then(function(h){return Store.salvarPin({salt:sl,hash:h})}).then(function(){st.primeira='';abrirDiario()});return}
 if(Store.modo==='demo'){abrirDiario();return}
 resumo(Store.pin.salt+':'+p).then(function(h){
  if(h===Store.pin.hash){st.tentativas=0;abrirDiario()}
  else{st.tentativas++;if(st.tentativas>=5){st.esperaAte=Date.now()+30000;st.tentativas=0}st.erro='Senha errada.';render();tremer()}});
}
function tremer(){var p=$('.dr-pin',root);if(!p)return;p.classList.add('dr-shake');setTimeout(function(){p.classList.remove('dr-shake')},400)}
function abrirDiario(){st.aberto=true;st.erro='';Store.abrir();render()}

/* ---------- eventos ---------- */
function ligar(){
 vigia();
 root.onclick=function(e){var t=e.target,b;
  if(!st.aberto){
   if(st.etapa==='carregando')return;
   if(b=t.closest('[data-n]')){if(st.pin.length<6){st.pin+=b.dataset.n;st.erro='';render()}return}
   if(b=t.closest('[data-a="apagar"]')){st.pin=st.pin.slice(0,-1);render();return}
   if(b=t.closest('[data-a="entrar"]')){tentar();return}
   return}
  if(b=t.closest('[data-a="rapido"]')){rapido();return}
  if(b=t.closest('[data-a="carta"]')){editar(null,{carta:true});return}
  if(b=t.closest('[data-a="semneste"]')){st.semNesteDia=HOJE;render();return}
  if(b=t.closest('[data-aba]')){st.aba=b.dataset.aba;render();return}
  if(b=t.closest('[data-a="novo"]')){editar(null);return}
  if(b=t.closest('[data-a="trancar"]')){trancar();return}
  if(b=t.closest('[data-ver]')){st.f.ver=b.dataset.ver;st.f.cat=null;render();return}
  if(b=t.closest('[data-cat]')){st.f.cat=st.f.cat===b.dataset.cat?null:b.dataset.cat;st.f.ver='todos';render();return}
  if(b=t.closest('[data-emo]')){var i=st.f.emos.indexOf(b.dataset.emo);if(i>-1)st.f.emos.splice(i,1);else st.f.emos.push(b.dataset.emo);render();return}
  if(b=t.closest('[data-a="todasemo"]')){st.todasEmo=!st.todasEmo;render();return}
  var it=t.closest('.dr-item');
  if(it){var op=t.closest('[data-a]');var id=it.dataset.id;if(op&&op.dataset.a==='editar')editar(id);else if(op&&op.dataset.a==='apagar')apagar(id);else ler(id);return}
  if(b=t.closest('[data-a="mesant"]')){st.calMes=new Date(st.calMes.getFullYear(),st.calMes.getMonth()-1,1);render();return}
  if(b=t.closest('[data-a="mesprox"]')){st.calMes=new Date(st.calMes.getFullYear(),st.calMes.getMonth()+1,1);render();return}
  if(b=t.closest('[data-a="mesHoje"]')){st.calMes=new Date(hoje.getFullYear(),hoje.getMonth(),1);st.diaSel=HOJE;render();return}
  if(b=t.closest('[data-dia]')){st.diaSel=b.dataset.dia;render();return}
  if(b=t.closest('[data-abrir]')){ler(b.dataset.abrir);return}
  if(b=t.closest('[data-tipo]')){st.novoTipo=b.dataset.tipo;render();return}
  if(b=t.closest('[data-a="novoAgenda"]')){st.novoAgenda=!st.novoAgenda;render();return}
  if(b=t.closest('[data-feito]')){DB.cal.forEach(function(c){if(c.id===b.dataset.feito){c.feito=!c.feito;Store.put('diariocal',c)}});render();return}
  if(b=t.closest('[data-agenda]')){var c0=calItem(b.dataset.agenda);if(c0)passarAgenda(c0,!c0.agenda);return}
  if(b=t.closest('[data-rmcal]')){var c1=calItem(b.dataset.rmcal);if(!c1)return;if(c1.agenda&&c1.evento)Store.agenda(c1,false).catch(function(){});DB.cal=DB.cal.filter(function(c){return c.id!==c1.id});Store.del('diariocal',c1.id);render();return}
  if(b=t.closest('[data-a="addcal"]')){var v=$('#dr-novo-in').value.trim();if(!v)return;var nc={id:uid(),data:st.diaSel,tipo:st.novoTipo,texto:v,feito:false,agenda:false};var quer=st.novoAgenda;DB.cal.push(nc);Store.put('diariocal',nc);st.novoAgenda=false;render();if(quer)passarAgenda(nc,true);return}
 };
 root.onkeydown=function(e){var it=e.target.closest&&e.target.closest('.dr-item');if(it&&e.key==='Enter'&&e.target===it)ler(it.dataset.id);
  if(e.target.id==='dr-novo-in'&&e.key==='Enter')$('[data-a="addcal"]').click()};
 root.oninput=function(e){if(e.target.id==='dr-busca'||e.target.id==='dr-busca-m'){st.f.busca=e.target.value;var pos=e.target.selectionStart,idd=e.target.id;render();var n=$('#'+idd);n.focus();n.setSelectionRange(pos,pos)}};
 root.onchange=function(e){if(e.target.id==='dr-periodo'){st.f.periodo=e.target.value;render()}if(e.target.id==='dr-ordem'){st.ordem=e.target.value;render()}};
}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&modal){if(edAtual)edAtual.sair();else fecharModal()}});
['click','keydown','input','pointermove'].forEach(function(ev){document.addEventListener(ev,function(){if(st.aberto)vigia()},true)});

window.DR={montar:function(el){root=el;render();Store.iniciar()},trancar:trancar,abrir:abrirDiario,ler:ler,editar:editar,rapido:rapido,
 _st:st,_render:render};
})();
