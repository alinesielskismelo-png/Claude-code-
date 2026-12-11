/* Página Pessoal nova (Painel da Aline) · prefixo pe-
   Banco do Painel:
   pessoalconfig/geral  {ordem:[sec], ocultas:[sec], chips:[pagina], palavras:{ano:{p,t}}, tri:{ano:{1..4:texto}}}
   pehabitos/<id>       {nome, mini, freq:'todo'|'semana'|'dias', vezes, dias:[0..6 seg=0], descanso, icone, cor, criada, melhor, marcas:{'AAAA-MM-DD':'f'|'d'}}
   peplano/<id>         {tipo:'meta'|'obj'|'real'|'lemb', escopo:'s'|'m'|'a', per, texto, area, prog, passo, prazo, mes, feito, data, cor, criada}
   peconquistas/<id>    {texto, cat, data, criada}
   pesonhos/<id>        {texto, nota, tipo:'lug'|'cur'|'exp', estado:'sonho'|'pesq'|'plan'|'feito', icone, criada}
   Lê sem alterar: perfil/principal, documentos/dados (só os rótulos), fotos (favoritas), livros, musica.
   Livro: "+10 páginas" grava só pagina/mexido no livro em leitura. */
(function(){
"use strict";
if(window.__PE_ON)return;window.__PE_ON=true;

var P={
mais:'<path d="M12 5v14M5 12h14"/>',seta:'<path d="M7 17L17 7M9 7h8v8"/>',chev:'<path d="M6 9l6 6 6-6"/>',
esq:'<path d="M15 6l-6 6 6 6"/>',dir:'<path d="M9 6l6 6-6 6"/>',cima:'<path d="M6 15l6-6 6 6"/>',baixo:'<path d="M6 9l6 6 6-6"/>',
check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',lapis:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
olho:'<path d="M3 3l18 18"/><path d="M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 9 6 9 6a17 17 0 0 1-2.6 3.2M6.2 7.6C4 9.2 3 12 3 12s4 6 9 6a8.6 8.6 0 0 0 4-1"/>',
organizar:'<path d="M4 6h10M4 12h16M4 18h7"/><circle cx="17" cy="6" r="2"/><circle cx="14" cy="18" r="2"/>',
coracao:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
livro:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/>',
nota:'<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
lua:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',folha:'<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19l7-7"/>',
estrela:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
pena:'<path d="M20 4c-6 0-12 4-13 13l-3 3"/><path d="M20 4c0 7-4 12-11 13"/><path d="M8 15h6"/>',
cadeado:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
doc:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
id:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.8-1.6 5.2-1.6 6 0M14 10h4M14 13h3"/>',
alvo:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6"/>',
bandeira:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
trofeu:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20h6"/>',
sino:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
gota:'<path d="M12 3c3 4.5 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 3-6.5 6-11z"/>',
vela:'<path d="M9 10h6v11H9z"/><path d="M12 10V7"/><path d="M12 7c-1.4-1.2-1-3 0-4 1 1 1.4 2.8 0 4z"/>',
capelo:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
sol:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
aviao:'<path d="M10.5 13.5L3 11l1.5-1.5 8 1 4.5-4.5c1-1 2.5-1 3 0s0 2-1 3L14.5 13.5l1 8L14 23l-2.5-7.5"/>',
mala:'<rect x="4" y="7" width="16" height="13" rx="2"/><path d="M9 7V4h6v3M4 12h16"/>',
montanha:'<path d="M3 20l6-10 4 6 3-4 5 8z"/><circle cx="17" cy="6" r="1.8"/>',
carta:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
flor:'<circle cx="12" cy="12" r="2.2"/><path d="M12 9.8c-1.8-3.4 1.8-5.6 0-6.8-1.8 1.2 1.8 3.4 0 6.8zM14.2 12c3.4-1.8 5.6 1.8 6.8 0-1.2-1.8-3.4 1.8-6.8 0zM12 14.2c1.8 3.4-1.8 5.6 0 6.8 1.8-1.2-1.8-3.4 0-6.8zM9.8 12c-3.4 1.8-5.6-1.8-6.8 0 1.2 1.8 3.4-1.8 6.8 0z"/>',
pulso:'<path d="M3 12h4l2-5 4 10 2-5h6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
dado:'<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r=".9"/><circle cx="15" cy="15" r=".9"/><circle cx="15" cy="9" r=".9"/><circle cx="9" cy="15" r=".9"/>'
};
function I(n){return '<svg class="pe-i" viewBox="0 0 24 24" aria-hidden="true">'+(P[n]||'')+'</svg>'}

var AREAS={
 fac:{n:'Faculdade',bg:'#E2ECF9',fg:'#2C4A84',pt:'#8FB0E0'},
 car:{n:'Carreira',bg:'#E7DEF5',fg:'#5B4A86',pt:'#B7A3DD'},
 sau:{n:'Saúde',bg:'#DDF1EE',fg:'#2C6E66',pt:'#86CFC3'},
 pes:{n:'Pessoal',bg:'#FCE3EC',fg:'#9E1F55',pt:'#EE9DBE'},
 fe:{n:'Fé',bg:'#FBE4DC',fg:'#9A4A35',pt:'#EDAA95'},
 fin:{n:'Dinheiro',bg:'#FFF1D6',fg:'#7A5B12',pt:'#E8C77E'}
};
var CORES=['pes','car','fac','sau','fe','fin'];
var HAB_ICOS=['livro','gota','folha','lua','vela','capelo','estrela','flor','sol','nota','coracao','pulso'];
var CATS=['Coragem','Constância','Cuidado','Faculdade','Fé','Pessoal','Realização'];
var CAT_COR={'Coragem':'pes','Constância':'fac','Cuidado':'sau','Faculdade':'car','Fé':'fe','Pessoal':'pes','Realização':'fin'};
var SONHO_T={lug:'Lugares',cur:'Cursos',exp:'Experiências'};
var SONHO_E=[['sonho','Sonho'],['pesq','Pesquisando'],['plan','Planejando'],['feito','Feito']];
var SONHO_ICOS=['aviao','montanha','mala','sol','capelo','carta','nota','estrela','flor','coracao'];
var LEMB_COR={rosa:'#FDF0F5',azul:'#EEF3FB',amarelo:'#FFF6D8',verde:'#EEF7F4'};
var MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
var DSEM=['segunda','terça','quarta','quinta','sexta','sábado','domingo'];
var DLET=['S','T','Q','Q','S','S','D'];

var SECS=[
 {id:'perfil',nome:'Perfil'},
 {id:'rapidos',nome:'Acesso rápido e Diário'},
 {id:'docs',nome:'Documentos'},
 {id:'memorias',nome:'Memórias favoritas'},
 {id:'livro',nome:'Livro atual',meia:true},
 {id:'musica',nome:'Música do momento',meia:true},
 {id:'habitos',nome:'Hábitos'},
 {id:'plan',nome:'Planejador de metas'},
 {id:'conq',nome:'Caixa de conquistas',meia:true},
 {id:'sonhos',nome:'Um dia eu quero',meia:true}
];
function secInfo(id){for(var i=0;i<SECS.length;i++)if(SECS[i].id===id)return SECS[i]}

/* ---------- utilidades ---------- */
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function pad(n){return (n<10?'0':'')+n}
function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function deIso(s){var p=s.split('-');return new Date(+p[0],+p[1]-1,+(p[2]||1))}
function hoje(){var d=new Date();d.setHours(0,0,0,0);return d}
function soma(d,n){var x=new Date(d);x.setDate(x.getDate()+n);return x}
function dow(d){return (d.getDay()+6)%7}
function segunda(d){return soma(d,-dow(d))}
function semanaIso(d){var t=new Date(d);t.setHours(0,0,0,0);t.setDate(t.getDate()+3-dow(t));var a=new Date(t.getFullYear(),0,4);return {ano:t.getFullYear(),n:1+Math.round(((t-a)/864e5-3+dow(a))/7)}}
function chaveSem(d){var s=semanaIso(d);return s.ano+'-W'+pad(s.n)}
function curta(d){return d.getDate()+' de '+MESES[d.getMonth()]}
function dataBr(s){if(!s)return '';var p=s.split('-');return p[2]+'/'+p[1]+'/'+p[0]}
function dataCurta(s){if(!s)return '';var d=deIso(s);return d.getDate()+' '+MESES[d.getMonth()].slice(0,3)}
function idade(n){if(!n)return '';var d=deIso(n),h=new Date(),a=h.getFullYear()-d.getFullYear();if(h.getMonth()<d.getMonth()||(h.getMonth()===d.getMonth()&&h.getDate()<d.getDate()))a--;return a+' anos'}
function lsGet(k,v){try{var x=localStorage.getItem(k);return x==null?v:JSON.parse(x)}catch(e){return v}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function toast(t){var o=document.querySelector('.pe-toast');if(o)o.remove();var e=document.createElement('div');e.className='pe-toast';e.textContent=t;document.body.appendChild(e);setTimeout(function(){e.remove()},2600)}
function vals(o){return Object.keys(o||{}).map(function(k){return o[k]})}

/* ---------- estado ---------- */
var DB=null,AS=null;
var S={perfil:null,docs:[],fotos:{},livros:{},musica:{},habitos:{},plano:{},conq:{},sonhos:{},cfg:{}};
var U={edit:false,habModo:'s',habMes:iso(hoje()).slice(0,7),planModo:'s',planRef:hoje(),cqFiltro:'Tudo',cqDraft:'',sonhoTab:'lug',menu:false,fechadas:lsGet('painel:pessoal:fechadas',{})};
function url(id){return id?(AS&&AS.url?AS.url(id):'/_blob/'+id):''}
function col(c){return DB.collection(c)}
function put(c,id,obj,merge){if(!DB)return Promise.resolve();var x=JSON.parse(JSON.stringify(obj));delete x.id;return col(c).doc(id).set(x,merge?{merge:true}:undefined).catch(function(){toast('Não consegui salvar. Tente de novo.')})}
function del(c,id){if(!DB)return Promise.resolve();return col(c).doc(id).delete().catch(function(){toast('Não consegui apagar. Tente de novo.')})}
function salvarCfg(patch){Object.assign(S.cfg,patch);render();if(DB)DB.doc('pessoalconfig/geral').set(patch,{merge:true}).catch(function(){toast('Não consegui salvar a organização.')})}

/* ---------- organização da página ---------- */
function ordem(){var o=(S.cfg.ordem||[]).filter(function(id){return secInfo(id)});SECS.forEach(function(s){if(o.indexOf(s.id)<0)o.push(s.id)});return o}
function ocultas(){return S.cfg.ocultas||[]}
function visiveis(){var oc=ocultas();return ordem().filter(function(id){return oc.indexOf(id)<0})}

/* páginas do menu que podem virar atalho (nunca as escondidas no Arquivo) */
function escondidas(){var l=lsGet('painel:ocultas:cache',[]);if(l&&!Array.isArray(l))l=vals(l);return l||[]}
function paginasMenu(){
 var nav=document.getElementById('nav');if(!nav)return [];var esc_=escondidas(),out=[];
 nav.querySelectorAll('a[data-page]').forEach(function(a){
  var p=a.dataset.page;if(!p||p==='pessoal'||p==='diario'||p==='inicio'||p==='arquivo')return;
  if(esc_.indexOf(p)>-1)return;
  var cs=getComputedStyle(a);if(cs.display==='none'||a.hidden||a.closest('[hidden]'))return;
  var sv=a.querySelector('svg');out.push({p:p,nome:(a.textContent||'').trim(),ico:sv?sv.outerHTML:I('estrela'),pai:a.dataset.parent||''});
 });return out;
}
function chipsAtuais(){
 var todas=paginasMenu(),porP={};todas.forEach(function(x){porP[x.p]=x});
 var lista=S.cfg.chips;if(!Array.isArray(lista))lista=todas.filter(function(x){return x.pai==='pessoal'}).map(function(x){return x.p});
 return lista.map(function(p){return porP[p]}).filter(Boolean);
}
function diarioOk(){var nav=document.getElementById('nav');if(!nav)return false;var a=nav.querySelector('a[data-page="diario"]');if(!a)return false;if(escondidas().indexOf('diario')>-1)return false;return getComputedStyle(a).display!=='none'}

/* ---------- seções ---------- */
function cardSec(id,cls,eb,titulo,acoes,corpo,resumo){
 var fech=!!U.fechadas[id];
 return '<div class="pe-card'+(cls?' '+cls:'')+'"><div class="pe-hd"><div><p class="pe-eb">'+eb+'</p><h3>'+titulo+(resumo?' <span class="pe-resumo">· '+resumo+'</span>':'')+'</h3></div><div class="pe-acoes">'+(acoes||'')+'<button class="pe-tog chev" data-a="fechar" data-id="'+id+'" title="'+(fech?'Abrir':'Fechar')+'" aria-label="'+(fech?'Abrir':'Fechar')+' a seção">'+I('chev')+'</button></div></div><div class="pe-bd">'+corpo+'</div></div>';
}

function secPerfil(){
 var p=S.perfil||{};var infos=(p.infos||[]).filter(function(x){return x&&x.rotulo});
 var temIdade=infos.some(function(x){return /idade/i.test(x.rotulo)});
 var linhas=[];if(!temIdade&&p.nascimento)linhas.push(['Idade',idade(p.nascimento)]);
 infos.forEach(function(x){var v=x.valor;if(/idade/i.test(x.rotulo)&&!v&&p.nascimento)v=idade(p.nascimento);if(v)linhas.push([x.rotulo,v])});
 return '<div class="pe-capa">'+(p.fotoId?'<img class="pe-av" src="'+esc(url(p.fotoId))+'" alt="">':'<div class="pe-av"></div>')+
  '<div style="position:relative;z-index:1;min-width:0"><small>PERFIL</small><h2>'+esc(p.nome||'Aline Sielskis')+'</h2>'+(p.linha?'<p class="cur">'+esc(p.linha)+'</p>':'')+
  '<div class="dl">'+linhas.map(function(l){return '<span><b>'+esc(l[0])+':</b>'+esc(l[1])+'</span>'}).join('')+'</div></div></div>';
}

function secRapidos(){
 var ch=chipsAtuais();
 var html='<div class="pe-card pe-rapidos"><div class="pe-rap-main"><p class="pe-eb">Acesso rápido</p><div class="pe-chips" id="pe-chips" style="--pe-nc:'+(function(n){return n<=6?Math.max(n,3):Math.ceil(n/2)})(ch.length+(U.edit?1:0))+'">'+
  ch.map(function(c){return '<a class="pe-chip" href="#'+esc(c.p)+'" data-a="ir" data-p="'+esc(c.p)+'">'+c.ico.replace('<svg','<svg class="pe-i"')+esc(c.nome)+'<button class="x" data-a="tirarChip" data-p="'+esc(c.p)+'" title="Tirar atalho" aria-label="Tirar '+esc(c.nome)+'">'+I('x')+'</button></a>'}).join('')+
  '<button class="pe-chip add" data-a="menuChip">'+I('mais')+'Adicionar atalho</button>'+
  (U.edit&&!ch.length?'':(!ch.length?'<span class="pe-vazio">Nenhum atalho. Use Organizar para escolher.</span>':''))+
  '</div></div>';
 if(diarioOk())html+='<div class="pe-dwrap"><a class="pe-diario" href="#diario" data-a="ir" data-p="diario" title="Abrir o Diário (pede a senha)" aria-label="Diário">'+I('pena')+'<span class="cad">'+I('cadeado')+'</span></a><span class="pe-diario-lbl">Diário</span></div>';
 html+='</div>';
 if(U.menu){var tem=ch.map(function(c){return c.p});var op=paginasMenu().filter(function(x){return tem.indexOf(x.p)<0});
  html+='<div class="pe-menu" id="pe-menu">'+(op.length?op.map(function(o){return '<button data-a="addChip" data-p="'+esc(o.p)+'">'+o.ico.replace('<svg','<svg class="pe-i"')+esc(o.nome)+'</button>'}).join(''):'<p class="pe-vazio" style="padding:8px 10px">Todas as abas já estão no acesso rápido.</p>')+'</div>'}
 return html;
}

function secDocs(){
 var it=(S.docs||[]).filter(function(x){return x&&x.rotulo});
 var corpo='<div class="pe-docs">'+it.slice(0,9).map(function(x){return '<a class="pe-doc" href="#documentos" data-a="ir" data-p="documentos"><i>'+I(/rg|cpf|identidade|cnh|título|titulo/i.test(x.rotulo)?'id':'doc')+'</i><div>'+esc(x.rotulo)+'<small>'+(x.valor?'guardado':'vazio')+'</small></div></a>'}).join('')+
  (it.length?'':'<a class="pe-doc add" href="#documentos" data-a="ir" data-p="documentos">'+I('mais')+'Adicionar</a>')+'</div>';
 return cardSec('docs','','Guardados com cadeado','Documentos','<a class="pe-btn" href="#documentos" data-a="ir" data-p="documentos">'+I('cadeado')+'Abrir</a>',corpo,it.length+' guardados');
}

function favoritas(){return vals(S.fotos).filter(function(f){return f&&f.fav&&f.assetId}).sort(function(a,b){return (b.data||'')<(a.data||'')?-1:(b.data||'')>(a.data||'')?1:(b.criada||0)-(a.criada||0)})}
function secMemorias(){
 var fs=favoritas().slice(0,6);
 var corpo=fs.length?'<div class="pe-mem-grid">'+fs.map(function(f){return '<a class="pe-mem" href="#fototeca" data-a="favs"><img src="'+esc(url(f.assetId))+'" alt="'+esc(f.legenda||'')+'" loading="lazy"><div><span>'+dataBr(f.data)+'</span>'+I('coracao')+'</div></a>'}).join('')+'</div>'
  :'<p class="pe-vazio">Quando você marcar fotos como favoritas na Fototeca (o coração na foto ampliada), as 6 mais recentes aparecem aqui.</p>';
 return cardSec('memorias','memorias','Fototeca · favoritas mais recentes','Memórias <em>favoritas</em>','<button class="pe-tog vinho" data-a="favs" title="Ver todas as favoritas na Fototeca" aria-label="Ver todas as favoritas na Fototeca">'+I('seta')+'</button>',corpo,favoritas().length+' favoritas');
}

function livroAtual(){var l=vals(S.livros).filter(function(x){return x&&x.status==='lendo'});l.sort(function(a,b){return (b.mexido||b.criada||0)-(a.mexido||a.criada||0)});return l[0]}
function secLivro(){
 var l=livroAtual(),corpo;
 if(!l)corpo='<p class="pe-vazio">Nenhum livro marcado como "lendo agora" na estante.</p><div class="pe-acoes" style="margin-top:10px"><a class="pe-btn" href="#hobbies" data-a="ir" data-p="hobbies">Abrir a estante</a></div>';
 else{var pg=+l.pagina||0,tot=+l.paginas||0,pc=tot?Math.min(100,Math.round(pg/tot*100)):0;
  corpo='<div class="pe-livro" style="margin-top:0"><div class="pe-capa-livro">'+(l.capaId?'<img src="'+esc(url(l.capaId))+'" alt="">':'<b>'+esc(l.titulo)+'</b><span>'+esc(l.autor||'')+'</span>')+'</div>'+
  '<div style="flex:1;min-width:0"><h4>'+esc(l.titulo)+'</h4><p class="pe-aut">'+esc(l.autor||'')+'</p>'+(tot?'<div class="pe-barra"><i style="width:'+pc+'%"></i></div><p class="pe-pg">pág. '+pg+' de '+tot+' · '+pc+'%</p>':'')+
  '<div class="pe-acoes">'+(tot?'<button class="pe-btn pri" data-a="mais10" data-id="'+esc(l.id)+'">+10 páginas</button>':'')+'<a class="pe-btn" href="#hobbies" data-a="ir" data-p="hobbies">Estante</a></div></div></div>'}
 return cardSec('livro','','Estante · lendo agora','Livro <em>atual</em>','',corpo,l?esc(l.titulo):'');
}

function musicaAtual(){var l=vals(S.musica).filter(function(x){return x&&x.titulo&&x.tipo!=='playlist'});l.sort(function(a,b){return (b.desde||0)-(a.desde||0)});return l[0]}
function secMusica(){
 var m=musicaAtual(),corpo;
 if(!m)corpo='<p class="pe-vazio">Escolha a música do momento em Hobbies.</p><div class="pe-acoes" style="margin-top:10px"><a class="pe-btn" href="#hobbies" data-a="ir" data-p="hobbies">Escolher música</a></div>';
 else corpo='<div class="pe-musica" style="margin-top:0"><div class="pe-disco"><span class="cx">'+(m.capaId?'<img src="'+esc(url(m.capaId))+'" alt="">':I('nota'))+'</span></div>'+
  '<div style="min-width:0"><h4>'+esc(m.titulo)+'</h4><p>'+esc(m.artista||'')+'</p><div class="pe-acoes">'+(m.url?'<button class="pe-btn pri" data-a="ouvir" data-u="'+esc(m.url)+'">▶ Ouvir</button>':'')+'<a class="pe-btn" href="#hobbies" data-a="ir" data-p="hobbies">Trocar</a></div></div></div>';
 return cardSec('musica','','Trilha sonora · música do momento','Música do <em>momento</em>','',corpo,m?esc(m.titulo):'');
}

/* ---------- hábitos ---------- */
function habs(){return vals(S.habitos).filter(Boolean).sort(function(a,b){return (a.ordem||a.criada||0)-(b.ordem||b.criada||0)})}
function cor(k){return AREAS[k]||AREAS.pes}
function exige(h,d){if(h.freq==='dias')return (h.dias||[]).indexOf(dow(d))>-1;if(h.freq==='semana')return false;return true}
function marca(h,d){return (h.marcas||{})[iso(d)]||''}
function seqHab(h){
 var t=hoje(),d=marca(h,t)?t:soma(t,-1),n=0,i,lim=500;
 if(h.freq==='semana'){var vezes=+h.vezes||3,semAtual=iso(segunda(t));
  for(i=0;i<lim;i++){var seg=iso(segunda(d));
   if(dow(d)===6&&seg!==semAtual){var c=0;for(var k=0;k<7;k++)if(marca(h,soma(deIso(seg),k)))c++;if(c<vezes)break}
   if(marca(h,d)==='f')n++;d=soma(d,-1);if(h.criada&&d.getTime()<h.criada-864e5)break}
  return n}
 for(i=0;i<lim;i++){var m=marca(h,d);if(m==='f')n++;else if(m==='d'){}else if(exige(h,d))break;d=soma(d,-1);if(h.criada&&d.getTime()<h.criada-864e5)break}
 return n;
}
function descricaoHab(h){var q=h.freq==='semana'?(+h.vezes||3)+'x por semana':h.freq==='dias'?(h.dias||[]).slice().sort().map(function(i){return DSEM[i].slice(0,3)}).join(', '):'todo dia';return (h.mini?'mínimo: '+h.mini+' · ':'')+q}
function frase(){
 var hs=habs();if(!hs.length)return '';var t=hoje();
 for(var b=1;b<=2;b++){var d=soma(t,-b);for(var i=0;i<hs.length;i++){var h=hs[i];if(h.criada&&d.getTime()<h.criada-864e5)continue;if(exige(h,d)&&!marca(h,d)){var q=b===1?'Ontem':(DSEM[dow(d)].charAt(0).toUpperCase()+DSEM[dow(d)].slice(1));return '<b>'+q+' não rolou '+esc(h.nome.charAt(0).toLowerCase()+h.nome.slice(1))+', e está tudo bem.</b> Um dia vazio não apaga os outros: os pontinhos continuam ali, e hoje é só mais uma chance.'}}}
 var melhor=null,ms=0;hs.forEach(function(h){var s=seqHab(h);if(s>ms){ms=s;melhor=h}});
 if(melhor&&ms>=3)return '<b>'+ms+' dias com '+esc(melhor.nome.charAt(0).toLowerCase()+melhor.nome.slice(1))+'.</b> Pontinho por pontinho, sem pressa.';
 return '<b>Comece pequeno.</b> A versão mínima de um hábito também conta como feito e mantém os pontinhos.';
}
function dotHab(h,d,ehHoje){
 var t=hoje(),m=marca(h,d),c=cor(h.cor).pt,fut=d>t,cls='pe-dot'+(ehHoje?' hoje':'');
 var tit=DSEM[dow(d)]+', '+curta(d);
 if(fut)return '<span class="'+cls+' fut" title="'+tit+'"></span>';
 if(m==='f')return '<button class="'+cls+' f" style="background:'+c+'" data-a="marcar" data-id="'+h.id+'" data-d="'+iso(d)+'" title="'+tit+': feito" aria-label="'+tit+': feito"></button>';
 if(m==='d')return '<button class="'+cls+' d" data-a="marcar" data-id="'+h.id+'" data-d="'+iso(d)+'" title="'+tit+': descanso" aria-label="'+tit+': descanso"></button>';
 if(!exige(h,d)&&h.freq==='dias')return '<button class="pe-dot n" data-a="marcar" data-id="'+h.id+'" data-d="'+iso(d)+'" title="'+tit+': não era dia" aria-label="'+tit+': não era dia"></button>';
 return '<button class="'+cls+'" data-a="marcar" data-id="'+h.id+'" data-d="'+iso(d)+'" title="'+tit+': ainda não" aria-label="'+tit+': ainda não"></button>';
}
function seqDots(n,k){var s='',m=Math.min(n,14);for(var i=0;i<m;i++)s+='<span style="background:'+cor(k).pt+';opacity:'+(.45+.55*(i+1)/m).toFixed(2)+'"></span>';return s}
function secHabitos(){
 var hs=habs(),t=hoje(),seg=segunda(t),corpo;
 var acoes='<div class="pe-seg"><button class="'+(U.habModo==='s'?'on':'')+'" data-a="habModo" data-m="s">Semana</button><button class="'+(U.habModo==='m'?'on':'')+'" data-a="habModo" data-m="m">Mês em pontinhos</button></div><button class="pe-btn pri" data-a="novoHab">'+I('mais')+'Novo hábito</button>';
 if(!hs.length)corpo='<div class="pe-gentil"><b>Comece com um só.</b> Escolha algo pequeno, como beber água ou ler uma página. Dá para ter dia de descanso, que não quebra a sequência.</div>';
 else if(U.habModo==='s'){
  corpo='<div class="pe-gentil">'+frase()+'</div><div style="overflow-x:auto"><table class="pe-hab-tab"><thead><tr><th>Hábito</th>';
  for(var i=0;i<7;i++){var d=soma(seg,i);corpo+='<th class="'+(i<4?'vel ':'')+(iso(d)===iso(t)?'hoje':'')+'">'+DLET[i]+'<br><span style="font-weight:500">'+d.getDate()+'</span></th>'}
  corpo+='<th style="text-align:left">Sequência</th></tr></thead><tbody>'+hs.map(function(h){var c=cor(h.cor),sq=seqHab(h),r='<tr><td><div class="pe-hn"><i style="background:'+c.bg+';color:'+c.fg+'">'+I(h.icone||'estrela')+'</i><div style="min-width:0;cursor:pointer" data-a="editHab" data-id="'+h.id+'"><b>'+esc(h.nome)+'</b><small>'+esc(descricaoHab(h))+'</small></div></div></td>';
   for(var j=0;j<7;j++){var dd=soma(seg,j);r+='<td class="'+(j<4?'vel':'')+'">'+dotHab(h,dd,iso(dd)===iso(t))+'</td>'}
   return r+'<td><div class="pe-seq">'+seqDots(sq,h.cor)+'<em>'+sq+' '+(sq===1?'dia':'dias')+'</em><span class="pe-mini-acoes"><button data-a="editHab" data-id="'+h.id+'" title="Editar hábito" aria-label="Editar '+esc(h.nome)+'">'+I('lapis')+'</button></span></div></td></tr>'}).join('')+'</tbody></table></div>'+
   '<div class="pe-leg"><span><i class="pe-dot f" style="background:#EE9DBE"></i>feito</span><span><i class="pe-dot"></i>ainda não</span><span><i class="pe-dot d"></i>dia de descanso (não quebra a sequência)</span><span><i class="pe-dot n"></i>não era dia</span><span>Toque no pontinho para marcar.</span></div>';
 }else{
  var p=U.habMes.split('-'),ano=+p[0],mes=+p[1]-1,ini=new Date(ano,mes,1),ndias=new Date(ano,mes+1,0).getDate();
  corpo='<div class="pe-nav-mes"><button class="pe-tog" data-a="habMes" data-n="-1" aria-label="Mês anterior">'+I('esq')+'</button><b style="min-width:150px;text-align:center">'+MESES[mes].charAt(0).toUpperCase()+MESES[mes].slice(1)+' de '+ano+'</b><button class="pe-tog" data-a="habMes" data-n="1" aria-label="Próximo mês">'+I('dir')+'</button></div><div class="pe-mes-pts">'+hs.map(function(h){
   var c=cor(h.cor),g='',feitos=0,conta=0;for(var k=0;k<dow(ini);k++)g+='<span class="x"></span>';
   for(var dI=1;dI<=ndias;dI++){var d=new Date(ano,mes,dI),m=marca(h,d);if(d<=t&&(exige(h,d)||h.freq==='semana'))conta++;if(m==='f')feitos++;
    g+=m==='f'?'<span style="background:'+c.pt+'" title="'+dI+'"></span>':m==='d'?'<span class="d" title="'+dI+': descanso"></span>':(h.freq==='dias'&&!exige(h,d))?'<span class="n"></span>':'<span title="'+dI+'"></span>'}
   return '<div class="pe-mp"><div class="pe-hn"><i style="background:'+c.bg+';color:'+c.fg+'">'+I(h.icone||'estrela')+'</i><div><b>'+esc(h.nome)+'</b><small>'+MESES[mes]+' · '+feitos+(h.freq==='semana'?' feitos':' de '+conta+' dias')+'</small></div></div><div class="wd">'+DLET.map(function(x){return '<span>'+x+'</span>'}).join('')+'</div><div class="gr">'+g+'</div><div class="rod">Melhor sequência: '+Math.max(+h.melhor||0,seqHab(h))+' dias · recomeça limpo no dia 1</div></div>'}).join('')+'</div>';
 }
 return cardSec('habitos','','Pouco a pouco, sem culpa','Meus <em>hábitos</em>',acoes,corpo,hs.length+' hábitos');
}

/* ---------- planejador ---------- */
function perAtual(){var r=U.planRef;if(U.planModo==='s')return chaveSem(r);if(U.planModo==='m')return iso(r).slice(0,7);return String(r.getFullYear())}
function rotPer(){var r=U.planRef;if(U.planModo==='s'){var s=segunda(r),f=soma(s,6),sw=semanaIso(r);return 'Semana '+sw.n+' · '+(s.getMonth()===f.getMonth()?s.getDate():curta(s))+' a '+curta(f)}
 if(U.planModo==='m')return MESES[r.getMonth()].charAt(0).toUpperCase()+MESES[r.getMonth()].slice(1)+' de '+r.getFullYear();return 'Ano de '+r.getFullYear()}
function itensPer(tipo){var pe=perAtual();return vals(S.plano).filter(function(x){return x&&x.tipo===tipo&&x.escopo===U.planModo&&x.per===pe}).sort(function(a,b){return (a.criada||0)-(b.criada||0)})}
function tag(a){var c=cor(a);return '<span class="pe-tag" style="background:'+c.bg+';color:'+c.fg+'">'+c.n+'</span>'}
function quando(){return U.planModo==='s'?'esta semana':U.planModo==='m'?'este mês':'para o ano'}
function secPlan(){
 var anoAt=hoje().getFullYear(),anoRef=U.planRef.getFullYear();
 var acoes='<div class="pe-seg">'+[['s','Semana'],['m','Mês'],['a','Ano']].map(function(x){return '<button class="'+(U.planModo===x[0]?'on':'')+'" data-a="planModo" data-m="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>';
 var metas=itensPer('meta'),objs=itensPer('obj'),reais=itensPer('real'),lembs=itensPer('lemb');
 var corpo='<div class="pe-plan-top"><div class="pe-per"><button class="pe-tog" data-a="planNav" data-n="-1" aria-label="Período anterior">'+I('esq')+'</button><b>'+rotPer()+'</b><button class="pe-tog" data-a="planNav" data-n="1" aria-label="Próximo período">'+I('dir')+'</button></div><div class="pe-anos">'+[anoAt,anoAt+1,anoAt+2].map(function(a){return '<button class="'+(a===anoRef?'on':'')+'" data-a="planAno" data-y="'+a+'">'+a+'</button>'}).join('')+'</div></div>'+
  '<p class="pe-aviso">'+I('info')+'Aqui é o que você projeta. Nada daqui vira compromisso na agenda.</p>';
 if(U.planModo==='a'){
  var y=String(anoRef),pal=(S.cfg.palavras||{})[y]||{},tri=(S.cfg.tri||{})[y]||{};
  corpo+='<div class="pe-palavra"><div><small>Palavra do ano</small><br><b>'+(pal.p?esc(pal.p):'…')+'</b></div><p>'+(pal.t?esc(pal.t):'Escolha uma palavra que resuma como você quer viver '+y+'.')+'</p><button class="pe-btn leve" data-a="palavra">'+(pal.p?'Trocar':'Escolher')+'</button></div>';
  var doAno=vals(S.plano).filter(function(x){return x&&x.escopo==='a'&&x.per===y&&x.mes&&(x.tipo==='meta'||x.tipo==='obj')});
  corpo+='<div class="pe-ano-linha">'+MESES.map(function(m,i){var its=doAno.filter(function(x){return +x.mes===i+1});var at=(+y===anoAt&&i===hoje().getMonth());
   return '<button class="pe-mes'+(at?' atual':'')+'" data-a="irMes" data-i="'+i+'" title="Abrir '+m+'"><b>'+m.slice(0,3)+'</b><div class="pts">'+its.map(function(x){return '<span style="background:'+cor(x.area).pt+'"></span>'}).join('')+'</div><small>'+its.slice(0,3).map(function(x){return esc(x.marco||x.texto.slice(0,22))}).join('<br>')+'</small></button>'}).join('')+'</div>';
  corpo+='<div class="pe-tri">'+[1,2,3,4].map(function(q){return '<button data-a="tri" data-q="'+q+'"><b>'+q+'º trimestre</b><p class="'+(tri[q]?'':'vz')+'">'+(tri[q]?esc(tri[q]):'O que você quer para esses três meses?')+'</p></button>'}).join('')+'</div>';
 }
 corpo+='<div class="pe-cols">'+
  '<div class="pe-col"><h5><span>'+I('alvo')+'Metas</span><small>com progresso</small></h5><div class="pe-lista">'+metas.map(function(m){var pr=Math.max(0,Math.min(100,+m.prog||0));return '<button class="pe-meta" data-a="editPlano" data-id="'+m.id+'"><b>'+esc(m.texto)+'</b>'+(m.area?tag(m.area):'')+(m.prazo?'<span class="pe-tag" style="background:#F6EFDF;color:#6A6F86">'+esc(m.prazo)+'</span>':'')+(m.mes&&U.planModo==='a'?'<span class="pe-tag" style="background:#F6EFDF;color:#6A6F86">'+MESES[m.mes-1]+'</span>':'')+'<div class="pe-barra"><i style="width:'+Math.max(pr,3)+'%"></i></div><div class="mini"><span>'+esc(m.passo||'')+'</span><span>'+pr+'%</span></div></button>'}).join('')+(metas.length?'':'<p class="pe-vazio">Nenhuma meta '+quando()+'.</p>')+'</div><div class="pe-add-l"><button data-a="novoPlano" data-t="meta">'+I('mais')+'Nova meta</button></div></div>'+
  '<div class="pe-col"><h5><span>'+I('bandeira')+'Objetivos</span><small>passos</small></h5><div class="pe-lista">'+objs.map(function(o){return '<div class="pe-obj'+(o.feito?' feito':'')+'"><button class="pe-ck'+(o.feito?' on':'')+'" data-a="ckObj" data-id="'+o.id+'" aria-label="'+(o.feito?'Desmarcar':'Marcar como feito')+'">'+(o.feito?I('check'):'')+'</button><div class="tx" data-a="editPlano" data-id="'+o.id+'"><span>'+esc(o.texto)+'</span>'+(o.area?'<small><i class="pe-pt" style="background:'+cor(o.area).pt+'"></i>'+cor(o.area).n+(o.mes&&U.planModo==='a'?' · '+MESES[o.mes-1]:'')+'</small>':'')+'</div></div>'}).join('')+(objs.length?'':'<p class="pe-vazio">Os passos que levam às metas.</p>')+'</div><div class="pe-add-l"><button data-a="novoPlano" data-t="obj">'+I('mais')+'Novo objetivo</button></div></div>'+
  '<div class="pe-col"><h5><span>'+I('trofeu')+'Realizações</span></h5><div class="pe-lista">'+reais.map(function(r){return '<div class="pe-real" data-a="editPlano" data-id="'+r.id+'">'+I('check')+'<span>'+esc(r.texto)+'<small>'+(r.data?dataCurta(r.data)+' · ':'')+'também na Caixa de conquistas</small></span></div>'}).join('')+(reais.length?'':'<p class="pe-vazio">'+(U.planModo==='a'&&anoRef>anoAt?'Ainda é futuro. Quando algo de '+anoRef+' acontecer, você registra aqui e ele vai sozinho para a Caixa de conquistas.':'O que deu certo '+quando()+'. Vai junto para a Caixa de conquistas.')+'</p>')+'</div><div class="pe-add-l"><button data-a="novoPlano" data-t="real">'+I('mais')+'Registrar</button></div></div>'+
  '<div class="pe-col"><h5><span>'+I('sino')+'Lembretes gerais</span></h5><div class="pe-lista">'+lembs.map(function(l){return '<div class="pe-lemb" style="background:'+(LEMB_COR[l.cor]||LEMB_COR.rosa)+'" data-a="editPlano" data-id="'+l.id+'">'+esc(l.texto)+'<small>'+quando()+'</small></div>'}).join('')+(lembs.length?'':'<p class="pe-vazio">Recados para você mesma, sem data marcada.</p>')+'</div><div class="pe-add-l"><button data-a="novoPlano" data-t="lemb">'+I('mais')+'Novo lembrete</button></div></div>'+
  '</div>';
 return cardSec('plan','','Projeções · separado da agenda','Planejador de <em>metas</em>',acoes,corpo,rotPer());
}

/* ---------- conquistas e sonhos ---------- */
function conqs(){return vals(S.conq).filter(Boolean).sort(function(a,b){return (b.data||'')<(a.data||'')?-1:(b.data||'')>(a.data||'')?1:(b.criada||0)-(a.criada||0)})}
function secConq(){
 var l=conqs(),f=U.cqFiltro,vis=f==='Tudo'?l:l.filter(function(c){return c.cat===f});
 var mAt=iso(hoje()).slice(0,7),d=hoje();d.setDate(1);d.setMonth(d.getMonth()-1);var mAnt=iso(d).slice(0,7);
 var nAt=l.filter(function(c){return (c.data||'').slice(0,7)===mAt}).length,nAnt=l.filter(function(c){return (c.data||'').slice(0,7)===mAnt}).length;
 var corpo='<div class="pe-rapido"><input id="pe-cq-in" placeholder="Uma conquista de hoje, mesmo pequena" value="'+esc(U.cqDraft)+'" maxlength="300"><button class="pe-btn pri" data-a="addConq">'+I('mais')+'Guardar</button></div>'+
  '<div class="pe-filtros">'+['Tudo'].concat(CATS).map(function(c){return '<button class="'+(f===c?'on':'')+'" data-a="cqFiltro" data-c="'+c+'">'+c+'</button>'}).join('')+'</div>'+
  (vis.length?'<div class="pe-conq">'+vis.map(function(c){return '<button class="pe-cq" style="background:'+cor(CAT_COR[c.cat]||'pes').bg+'" data-a="editConq" data-id="'+c.id+'">'+esc(c.texto)+'<small>'+dataCurta(c.data)+' · '+esc(c.cat||'Pessoal')+'</small></button>'}).join('')+'</div>':'<p class="pe-vazio">'+(l.length?'Nada guardado nesta categoria ainda.':'Guarde aqui as coisas que você fez e costuma esquecer de reconhecer. Pequenas também contam.')+'</p>')+
  '<div class="pe-rod"><span><b>'+nAt+'</b> em '+MESES[hoje().getMonth()]+' · <b>'+nAnt+'</b> em '+MESES[d.getMonth()]+'</span></div>';
 return cardSec('conq','','Para não esquecer de reconhecer','Caixa de <em>conquistas</em>',l.length?'<button class="pe-btn leve" data-a="acaso">'+I('dado')+'Uma ao acaso</button>':'',corpo,l.length+' guardadas');
}
function sonhos(){return vals(S.sonhos).filter(Boolean).sort(function(a,b){return (a.criada||0)-(b.criada||0)})}
function secSonhos(){
 var l=sonhos(),t=U.sonhoTab,vis=l.filter(function(s){return (s.tipo||'lug')===t});
 var corpo='<div class="pe-seg" style="margin-bottom:10px">'+Object.keys(SONHO_T).map(function(k){var n=l.filter(function(s){return (s.tipo||'lug')===k}).length;return '<button class="'+(t===k?'on':'')+'" data-a="sonhoTab" data-t="'+k+'">'+SONHO_T[k]+(n?' '+n:'')+'</button>'}).join('')+'</div>'+
  (vis.length?'<div class="pe-sonhos">'+vis.map(function(s){var est=s.estado||'sonho',c=cor(est==='feito'?'sau':est==='plan'?'pes':est==='pesq'?'fac':'car');var rot='';SONHO_E.forEach(function(e){if(e[0]===est)rot=e[1]});
   return '<div class="pe-sonho"><i style="background:'+c.bg+';color:'+c.fg+'">'+I(s.icone||'estrela')+'</i><div class="tx" data-a="editSonho" data-id="'+s.id+'"><b>'+esc(s.texto)+'</b>'+(s.nota?'<small>'+esc(s.nota)+'</small>':'')+'</div><button class="pe-st '+est+'" data-a="estSonho" data-id="'+s.id+'" title="Mudar o estado">'+rot+'</button></div>'}).join('')+'</div>':'<p class="pe-vazio">Nenhum sonho em '+SONHO_T[t].toLowerCase()+' ainda. Sem prazo, só vontade.</p>')+
  '<div class="pe-rod"><span>Quando um sonho ganha data, ele vira meta no Planejador.</span></div>';
 return cardSec('sonhos','','Sem prazo, só vontade','Um dia <em>eu quero</em>','<button class="pe-btn" data-a="novoSonho">'+I('mais')+'Adicionar</button>',corpo,l.length+' sonhos');
}

var RENDER={perfil:secPerfil,rapidos:secRapidos,docs:secDocs,memorias:secMemorias,livro:secLivro,musica:secMusica,habitos:secHabitos,plan:secPlan,conq:secConq,sonhos:secSonhos};

/* ---------- montagem ---------- */
var root=null;
function cabecalho(){var d=new Date(),dias=['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];var nome=((S.perfil&&S.perfil.nome)||'Aline').split(' ')[0];
 return '<div class="pe-cab"><div><p class="pe-eb">'+dias[d.getDay()]+', '+d.getDate()+' de '+MESES[d.getMonth()]+' de '+d.getFullYear()+'</p><h1>Meu espaço, <em>'+esc(nome)+'</em></h1></div><button class="pe-btn'+(U.edit?' on':'')+'" data-a="organizar">'+I(U.edit?'check':'organizar')+(U.edit?'Concluir':'Organizar')+'</button></div>'+
 '<div class="pe-barra-org"><span><b>Organizando a página.</b> Use as setas para mudar a ordem e o olho para tirar uma parte. No acesso rápido, o x tira um atalho e o + adiciona.</span>'+
 (ocultas().length?'<div class="pe-guardadas"><span style="font-size:13px;color:#6A6F86;align-self:center">Colocar de volta:</span>'+ocultas().map(function(id){var s=secInfo(id);return s?'<button data-a="voltar" data-id="'+id+'">'+I('mais')+esc(s.nome)+'</button>':''}).join('')+'</div>':'')+'</div>';
}
function render(){
 if(!root)return;
 var foco=document.activeElement&&document.activeElement.id==='pe-cq-in';
 var vis=visiveis(),html=cabecalho()+'<div class="pe-grade">';
 for(var i=0;i<vis.length;i++){
  var id=vis[i],s=secInfo(id),par=false;
  if(s.meia){var prox=vis[i+1],ant=vis[i-1];var sp=prox&&secInfo(prox).meia,sa=ant&&secInfo(ant).meia;
   /* só junta de dois em dois: conta quantas metades seguidas vieram antes */
   var k=i,seq=0;while(k>0&&secInfo(vis[k-1]).meia){k--;seq++}
   par=(seq%2===0)?!!sp:true}
  var corpo='';try{corpo=RENDER[id]()}catch(e){corpo='<div class="pe-card"><p class="pe-vazio">Esta parte não carregou.</p></div>'}
  var pos=ordem().indexOf(id);
  html+='<section class="pe-sec'+(par?' meia':'')+(U.fechadas[id]?' fechada':'')+'" data-sec="'+id+'">'+
   (U.edit?'<div class="pe-orgbar"><b>'+esc(s.nome)+'</b><span style="flex:1"></span><button data-a="mover" data-id="'+id+'" data-n="-1" '+(i===0?'disabled':'')+' title="Subir" aria-label="Subir '+esc(s.nome)+'">'+I('cima')+'</button><button data-a="mover" data-id="'+id+'" data-n="1" '+(i===vis.length-1?'disabled':'')+' title="Descer" aria-label="Descer '+esc(s.nome)+'">'+I('baixo')+'</button><button class="tirar" data-a="ocultar" data-id="'+id+'" title="Tirar da página" aria-label="Tirar '+esc(s.nome)+' da página">'+I('olho')+'</button></div>':'')+
   corpo+'</section>';
 }
 html+='</div>';
 root.className=U.edit?'editando':'';
 root.innerHTML=html;
 if(foco){var inp=document.getElementById('pe-cq-in');if(inp){inp.focus();inp.setSelectionRange(inp.value.length,inp.value.length)}}
}

/* ---------- janelas ---------- */
var veu=null;
function fecharModal(){if(veu){veu.remove();veu=null}}
function modal(html,ao){fecharModal();veu=document.createElement('div');veu.className='pe-veu';veu.innerHTML='<div class="pe-modal" role="dialog" aria-modal="true">'+html+'</div>';document.body.appendChild(veu);
 veu.addEventListener('click',function(e){if(e.target===veu){fecharModal();return}var b=e.target.closest('[data-m]');if(b)ao(b.dataset.m,b,veu)});
 var f=veu.querySelector('input,textarea');if(f)setTimeout(function(){f.focus()},30);return veu}
function opSel(v,grupo){v.querySelectorAll('[data-g="'+grupo+'"]').forEach(function(x){x.classList.remove('on')})}
function lerOp(v,grupo){var o=v.querySelector('[data-g="'+grupo+'"].on');return o?o.dataset.v:''}
function lerOps(v,grupo){return [].map.call(v.querySelectorAll('[data-g="'+grupo+'"].on'),function(x){return x.dataset.v})}
function chips(grupo,lista,sel,multi){return '<div class="pe-op">'+lista.map(function(x){var on=multi?(sel||[]).indexOf(x[0])>-1:String(sel)===String(x[0]);return '<button type="button" data-m="op" data-g="'+grupo+'" data-v="'+x[0]+'"'+(multi?' data-multi="1"':'')+' class="'+(on?'on':'')+'">'+x[1]+'</button>'}).join('')+'</div>'}
function areasChips(sel){return chips('area',Object.keys(AREAS).map(function(k){return [k,AREAS[k].n]}),sel)}
function opClick(b){if(b.dataset.multi){b.classList.toggle('on');return}var on=b.classList.contains('on');opSel(veu,b.dataset.g);if(!on||b.dataset.g!=='area')b.classList.add('on')}

function modalHab(h){
 var novo=!h;h=h||{freq:'todo',vezes:3,dias:[0,1,2,3,4],descanso:1,icone:'livro',cor:'pes'};
 modal('<p class="pe-eb">Meus hábitos</p><h4>'+(novo?'Novo hábito':'Editar hábito')+'</h4>'+
  '<div class="pe-campo"><label for="pe-h-n">Nome</label><input id="pe-h-n" maxlength="60" value="'+esc(h.nome||'')+'" placeholder="Ler 10 páginas"></div>'+
  '<div class="pe-campo"><label for="pe-h-m">Versão mínima, para os dias difíceis</label><input id="pe-h-m" maxlength="60" value="'+esc(h.mini||'')+'" placeholder="Ler 1 página"><p class="pe-dica">Fazer a versão mínima também conta como feito e mantém os pontinhos.</p></div>'+
  '<div class="pe-campo"><label>Quando</label>'+chips('freq',[['todo','Todo dia'],['semana','Algumas vezes por semana'],['dias','Dias escolhidos']],h.freq)+
   '<div data-sub="semana" style="margin-top:8px;'+(h.freq==='semana'?'':'display:none')+'">'+chips('vezes',[[1,'1x'],[2,'2x'],[3,'3x'],[4,'4x'],[5,'5x'],[6,'6x']],h.vezes||3)+'</div>'+
   '<div data-sub="dias" style="margin-top:8px;'+(h.freq==='dias'?'':'display:none')+'">'+chips('dias',DSEM.map(function(d,i){return [i,d.slice(0,3)]}),h.dias||[],true)+'</div></div>'+
  '<div class="pe-campo"><label>Dias de descanso por semana</label>'+chips('desc',[[0,'Nenhum'],[1,'1'],[2,'2']],h.descanso==null?1:h.descanso)+'<p class="pe-dica">O descanso aparece como pontinho tracejado e não quebra a sequência. Toque duas vezes no pontinho para marcar descanso.</p></div>'+
  '<div class="pe-campo"><label>Ícone</label><div class="pe-icos">'+HAB_ICOS.map(function(k){return '<button type="button" data-m="ico" data-v="'+k+'" class="'+(h.icone===k?'on':'')+'" aria-label="'+k+'">'+I(k)+'</button>'}).join('')+'</div></div>'+
  '<div class="pe-campo"><label>Cor</label><div class="pe-cores">'+CORES.map(function(k){return '<button type="button" data-m="cor" data-v="'+k+'" class="'+(h.cor===k?'on':'')+'" style="background:'+AREAS[k].pt+'" aria-label="'+AREAS[k].n+'"></button>'}).join('')+'</div></div>'+
  '<div class="pe-fim">'+(novo?'':'<button class="pe-btn apagar esq" data-m="apagar">Apagar hábito</button>')+'<button class="pe-btn leve" data-m="sair">Cancelar</button><button class="pe-btn pri" data-m="ok">Guardar hábito</button></div>',
 function(a,b,v){
  if(a==='op'){opClick(b);if(b.dataset.g==='freq'){v.querySelectorAll('[data-sub]').forEach(function(x){x.style.display=x.dataset.sub===b.dataset.v?'':'none'})}return}
  if(a==='ico'||a==='cor'){v.querySelectorAll('[data-m="'+a+'"]').forEach(function(x){x.classList.remove('on')});b.classList.add('on');return}
  if(a==='sair'){fecharModal();return}
  if(a==='apagar'){if(b.dataset.c){delete S.habitos[h.id];del('pehabitos',h.id);fecharModal();render();toast('Hábito apagado')}else{b.dataset.c='1';b.textContent='Apagar mesmo? Toque de novo'}return}
  if(a==='ok'){var nome=v.querySelector('#pe-h-n').value.trim();if(!nome){v.querySelector('#pe-h-n').focus();return}
   var x=Object.assign({},h,{nome:nome,mini:v.querySelector('#pe-h-m').value.trim(),freq:lerOp(v,'freq')||'todo',vezes:+lerOp(v,'vezes')||3,dias:lerOps(v,'dias').map(Number),descanso:+(lerOp(v,'desc')||0),icone:(v.querySelector('[data-m="ico"].on')||{dataset:{v:'estrela'}}).dataset.v,cor:(v.querySelector('[data-m="cor"].on')||{dataset:{v:'pes'}}).dataset.v});
   if(x.freq==='dias'&&!x.dias.length)x.freq='todo';
   if(novo){x.id=uid();x.criada=Date.now();x.ordem=Date.now();x.marcas={}}
   S.habitos[x.id]=x;put('pehabitos',x.id,x);fecharModal();render();toast(novo?'Hábito criado':'Hábito guardado')}
 });
}
function marcar(id,dia){
 var h=S.habitos[id];if(!h)return;var m=(h.marcas||{})[dia]||'',d=deIso(dia),prox;
 if(m==='')prox='f';else if(m==='f'){var lim=+h.descanso||0,seg=segunda(d),usados=0;for(var i=0;i<7;i++){var k=iso(soma(seg,i));if(k!==dia&&(h.marcas||{})[k]==='d')usados++}prox=usados<lim?'d':''}else prox='';
 h.marcas=Object.assign({},h.marcas);if(prox)h.marcas[dia]=prox;else delete h.marcas[dia];
 var sq=seqHab(h);if(sq>(+h.melhor||0))h.melhor=sq;
 render();put('pehabitos',id,h);
}

var TIPO_N={meta:'Meta',obj:'Objetivo',real:'Realização',lemb:'Lembrete geral'};
function modalPlano(tipo,it){
 var novo=!it;it=it||{tipo:tipo,area:tipo==='lemb'?'':'pes',prog:0,cor:'rosa'};tipo=it.tipo;
 var ehAno=(novo?U.planModo:it.escopo)==='a';
 var h='<p class="pe-eb">Planejador · '+(novo?rotPer():esc(it.per))+'</p><h4>'+(novo?'Nova ':'Editar ')+TIPO_N[tipo].toLowerCase()+'</h4>'+
  '<div class="pe-campo"><label for="pe-p-t">'+(tipo==='real'?'O que aconteceu':tipo==='lemb'?'Lembrete':'Texto')+'</label><textarea id="pe-p-t" maxlength="200">'+esc(it.texto||'')+'</textarea></div>';
 if(tipo!=='lemb')h+='<div class="pe-campo"><label>Área</label>'+areasChips(it.area)+'</div>';
 if(tipo==='meta')h+='<div class="pe-campo"><label for="pe-p-pr">Progresso: <span id="pe-p-prv">'+(+it.prog||0)+'%</span></label><input id="pe-p-pr" type="range" min="0" max="100" step="5" value="'+(+it.prog||0)+'"></div>'+
  '<div class="pe-campo"><label for="pe-p-ps">Onde estou</label><input id="pe-p-ps" maxlength="60" value="'+esc(it.passo||'')+'" placeholder="2 de 5 passos"></div>'+
  '<div class="pe-campo"><label for="pe-p-pz">Prazo, do seu jeito</label><input id="pe-p-pz" maxlength="30" value="'+esc(it.prazo||'')+'" placeholder="fim do semestre"></div>';
 if((tipo==='meta'||tipo==='obj')&&ehAno)h+='<div class="pe-campo"><label for="pe-p-mes">Mês na linha do ano (opcional)</label><select id="pe-p-mes"><option value="">Sem mês</option>'+MESES.map(function(m,i){return '<option value="'+(i+1)+'"'+(+it.mes===i+1?' selected':'')+'>'+m+'</option>'}).join('')+'</select></div>'+
  '<div class="pe-campo"><label for="pe-p-mc">Nome curto na linha do ano (opcional)</label><input id="pe-p-mc" maxlength="24" value="'+esc(it.marco||'')+'" placeholder="Lisboa"></div>';
 if(tipo==='real')h+='<div class="pe-campo"><label for="pe-p-d">Quando</label><input id="pe-p-d" type="date" value="'+esc(it.data||iso(hoje()))+'"></div>';
 if(tipo==='lemb')h+='<div class="pe-campo"><label>Cor</label><div class="pe-cores">'+Object.keys(LEMB_COR).map(function(k){return '<button type="button" data-m="lcor" data-v="'+k+'" class="'+((it.cor||'rosa')===k?'on':'')+'" style="background:'+LEMB_COR[k]+';border:1px solid #E5DAC4" aria-label="'+k+'"></button>'}).join('')+'</div></div>';
 if(!novo)h+='<div class="pe-campo"><label>Mover para outro período</label><div class="pe-op"><button type="button" data-m="mover" data-n="-1">'+I('esq')+' anterior</button><button type="button" data-m="mover" data-n="1">próximo '+I('dir')+'</button></div></div>';
 h+='<div class="pe-fim">'+(novo?'':'<button class="pe-btn apagar esq" data-m="apagar">Apagar</button>')+'<button class="pe-btn leve" data-m="sair">Cancelar</button><button class="pe-btn pri" data-m="ok">Guardar</button></div>';
 var v=modal(h,function(a,b,v){
  if(a==='op'){opClick(b);return}
  if(a==='lcor'){v.querySelectorAll('[data-m="lcor"]').forEach(function(x){x.classList.remove('on')});b.classList.add('on');return}
  if(a==='sair'){fecharModal();return}
  if(a==='apagar'){if(b.dataset.c){delete S.plano[it.id];del('peplano',it.id);fecharModal();render();toast('Apagado')}else{b.dataset.c='1';b.textContent='Apagar mesmo? Toque de novo'}return}
  if(a==='mover'){var n=+b.dataset.n,per=it.per,e=it.escopo,np;
   if(e==='s'){var p=per.split('-W'),d=new Date(+p[0],0,4);d=soma(segunda(d),(+p[1]-1)*7+7*n);np=chaveSem(d)}
   else if(e==='m'){var q=per.split('-'),dm=new Date(+q[0],+q[1]-1+n,1);np=iso(dm).slice(0,7)}else np=String(+per+n);
   it.per=np;S.plano[it.id]=it;put('peplano',it.id,it);fecharModal();render();toast('Movido para '+np.replace('-W',' · semana '));return}
  if(a==='ok'){var t=v.querySelector('#pe-p-t').value.trim();if(!t){v.querySelector('#pe-p-t').focus();return}
   var x=Object.assign({},it,{texto:t});
   if(tipo!=='lemb')x.area=lerOp(v,'area')||'';
   if(tipo==='meta'){x.prog=+v.querySelector('#pe-p-pr').value;x.passo=v.querySelector('#pe-p-ps').value.trim();x.prazo=v.querySelector('#pe-p-pz').value.trim()}
   var sm=v.querySelector('#pe-p-mes');if(sm){x.mes=+sm.value||null;x.marco=v.querySelector('#pe-p-mc').value.trim()}
   if(tipo==='real')x.data=v.querySelector('#pe-p-d').value||iso(hoje());
   if(tipo==='lemb')x.cor=(v.querySelector('[data-m="lcor"].on')||{dataset:{v:'rosa'}}).dataset.v;
   if(novo){x.id=uid();x.criada=Date.now();x.escopo=U.planModo;x.per=perAtual();x.feito=false}
   S.plano[x.id]=x;put('peplano',x.id,x);
   if(tipo==='real'){var cid='r-'+x.id,c=S.conq[cid]||{criada:Date.now(),cat:'Realização'};c=Object.assign({},c,{texto:t,data:x.data,origem:x.id});S.conq[cid]=c;put('peconquistas',cid,c)}
   fecharModal();render();toast(tipo==='real'&&novo?'Guardado, e também na Caixa de conquistas':'Guardado')}
 });
 var r=v.querySelector('#pe-p-pr');if(r)r.addEventListener('input',function(){v.querySelector('#pe-p-prv').textContent=r.value+'%'});
}
function modalTexto(eb,titulo,campos,ao){
 modal('<p class="pe-eb">'+eb+'</p><h4>'+titulo+'</h4>'+campos.map(function(c,i){return '<div class="pe-campo"><label for="pe-t-'+i+'">'+c[0]+'</label>'+(c[2]?'<textarea id="pe-t-'+i+'" maxlength="240">'+esc(c[1]||'')+'</textarea>':'<input id="pe-t-'+i+'" maxlength="30" value="'+esc(c[1]||'')+'">')+'</div>'}).join('')+
  '<div class="pe-fim"><button class="pe-btn leve" data-m="sair">Cancelar</button><button class="pe-btn pri" data-m="ok">Guardar</button></div>',
  function(a,b,v){if(a==='sair'){fecharModal();return}if(a==='ok'){ao(campos.map(function(c,i){return v.querySelector('#pe-t-'+i).value.trim()}));fecharModal()}});
}
function modalConq(c){
 modal('<p class="pe-eb">Caixa de conquistas</p><h4>Editar conquista</h4><div class="pe-campo"><label for="pe-c-t">O que você fez</label><textarea id="pe-c-t" maxlength="300">'+esc(c.texto)+'</textarea></div>'+
  '<div class="pe-campo"><label>Tipo</label>'+chips('cat',CATS.map(function(x){return [x,x]}),c.cat||'Pessoal')+'</div><div class="pe-campo"><label for="pe-c-d">Quando</label><input id="pe-c-d" type="date" value="'+esc(c.data||iso(hoje()))+'"></div>'+
  '<div class="pe-fim"><button class="pe-btn apagar esq" data-m="apagar">Apagar</button><button class="pe-btn leve" data-m="sair">Cancelar</button><button class="pe-btn pri" data-m="ok">Guardar</button></div>',
 function(a,b,v){if(a==='op'){opClick(b);return}if(a==='sair'){fecharModal();return}
  if(a==='apagar'){if(b.dataset.c){delete S.conq[c.id];del('peconquistas',c.id);fecharModal();render();toast('Conquista apagada')}else{b.dataset.c='1';b.textContent='Apagar mesmo? Toque de novo'}return}
  if(a==='ok'){var t=v.querySelector('#pe-c-t').value.trim();if(!t)return;var x=Object.assign({},c,{texto:t,cat:lerOp(v,'cat')||'Pessoal',data:v.querySelector('#pe-c-d').value||c.data});S.conq[x.id]=x;put('peconquistas',x.id,x);fecharModal();render();toast('Guardado')}});
}
function modalSonho(s){
 var novo=!s;s=s||{tipo:U.sonhoTab,estado:'sonho',icone:U.sonhoTab==='cur'?'capelo':U.sonhoTab==='exp'?'estrela':'aviao'};var ano=hoje().getFullYear();
 modal('<p class="pe-eb">Um dia eu quero</p><h4>'+(novo?'Novo sonho':'Editar sonho')+'</h4>'+
  '<div class="pe-campo"><label for="pe-s-t">O quê</label><input id="pe-s-t" maxlength="80" value="'+esc(s.texto||'')+'" placeholder="Conhecer Lisboa"></div>'+
  '<div class="pe-campo"><label for="pe-s-n">Um detalhe (opcional)</label><input id="pe-s-n" maxlength="80" value="'+esc(s.nota||'')+'" placeholder="livrarias e cafés"></div>'+
  '<div class="pe-campo"><label>Tipo</label>'+chips('tipo',Object.keys(SONHO_T).map(function(k){return [k,SONHO_T[k]]}),s.tipo)+'</div>'+
  '<div class="pe-campo"><label>Como está</label>'+chips('est',SONHO_E,s.estado)+'</div>'+
  '<div class="pe-campo"><label>Ícone</label><div class="pe-icos">'+SONHO_ICOS.map(function(k){return '<button type="button" data-m="ico" data-v="'+k+'" class="'+(s.icone===k?'on':'')+'" aria-label="'+k+'">'+I(k)+'</button>'}).join('')+'</div></div>'+
  (novo?'':'<div class="pe-campo"><label>Dar uma data a esse sonho</label><div class="pe-op">'+[ano,ano+1,ano+2].map(function(y){return '<button type="button" data-m="levar" data-y="'+y+'">Meta de '+y+'</button>'}).join('')+'</div><p class="pe-dica">Vira meta no Planejador, na visão do ano.</p></div>')+
  '<div class="pe-fim">'+(novo?'':'<button class="pe-btn apagar esq" data-m="apagar">Apagar</button>')+'<button class="pe-btn leve" data-m="sair">Cancelar</button><button class="pe-btn pri" data-m="ok">Guardar</button></div>',
 function(a,b,v){if(a==='op'){opClick(b);return}
  if(a==='ico'){v.querySelectorAll('[data-m="ico"]').forEach(function(x){x.classList.remove('on')});b.classList.add('on');return}
  if(a==='sair'){fecharModal();return}
  if(a==='apagar'){if(b.dataset.c){delete S.sonhos[s.id];del('pesonhos',s.id);fecharModal();render();toast('Apagado')}else{b.dataset.c='1';b.textContent='Apagar mesmo? Toque de novo'}return}
  if(a==='levar'){var y=b.dataset.y,m={id:uid(),tipo:'meta',escopo:'a',per:y,texto:s.texto,area:'pes',prog:0,passo:'',prazo:'',criada:Date.now(),de:s.id};S.plano[m.id]=m;put('peplano',m.id,m);s.estado='plan';S.sonhos[s.id]=s;put('pesonhos',s.id,s);fecharModal();U.planModo='a';U.planRef=new Date(+y,0,1);render();toast('Virou meta de '+y+' no Planejador');return}
  if(a==='ok'){var t=v.querySelector('#pe-s-t').value.trim();if(!t){v.querySelector('#pe-s-t').focus();return}
   var x=Object.assign({},s,{texto:t,nota:v.querySelector('#pe-s-n').value.trim(),tipo:lerOp(v,'tipo')||'lug',estado:lerOp(v,'est')||'sonho',icone:(v.querySelector('[data-m="ico"].on')||{dataset:{v:'estrela'}}).dataset.v});
   if(novo){x.id=uid();x.criada=Date.now()}S.sonhos[x.id]=x;put('pesonhos',x.id,x);U.sonhoTab=x.tipo;fecharModal();render();toast('Guardado')}});
}

/* ---------- cliques ---------- */
function irPara(p){if(location.hash.replace(/^#/,'')===p){try{dispatchEvent(new HashChangeEvent('hashchange'))}catch(e){}}else location.hash=p;window.scrollTo(0,0)}
function abrirFavs(){irPara('fototeca');var n=0;(function tenta(){var b=document.querySelector('[data-act="ftab"][data-t="fav"]');if(b){b.click();return}if(++n<20)setTimeout(tenta,150)})()}
function clique(e){
 e.__pe=true;
 var b=e.target.closest('[data-a]');
 if(U.menu&&!e.target.closest('#pe-menu')&&!(b&&b.dataset.a==='menuChip')){U.menu=false;render();if(!b)return}
 if(!b||!root.contains(b))return;
 var a=b.dataset.a,id=b.dataset.id;
 switch(a){
  case 'ir':if(U.edit){e.preventDefault();return}e.preventDefault();irPara(b.dataset.p);return;
  case 'favs':e.preventDefault();if(!U.edit)abrirFavs();return;
  case 'fechar':U.fechadas[id]=!U.fechadas[id];if(!U.fechadas[id])delete U.fechadas[id];lsSet('painel:pessoal:fechadas',U.fechadas);render();return;
  case 'organizar':U.edit=!U.edit;U.menu=false;render();return;
  case 'mover':{var o=ordem(),vis=visiveis(),i=vis.indexOf(id),alvo=vis[i+(+b.dataset.n)];if(!alvo)return;var ia=o.indexOf(id),ib=o.indexOf(alvo);o[ia]=alvo;o[ib]=id;salvarCfg({ordem:o});return}
  case 'ocultar':{var oc=ocultas().slice();if(oc.indexOf(id)<0)oc.push(id);salvarCfg({ocultas:oc});toast((secInfo(id)||{}).nome+' saiu da página. Dá para colocar de volta aqui em cima.');return}
  case 'voltar':salvarCfg({ocultas:ocultas().filter(function(x){return x!==id})});return;
  case 'tirarChip':e.preventDefault();e.stopPropagation();salvarCfg({chips:chipsAtuais().map(function(c){return c.p}).filter(function(p){return p!==b.dataset.p})});return;
  case 'menuChip':U.menu=!U.menu;render();return;
  case 'addChip':U.menu=false;salvarCfg({chips:chipsAtuais().map(function(c){return c.p}).concat([b.dataset.p])});return;
  case 'mais10':{var l=S.livros[id];if(!l)return;var np=Math.min((+l.pagina||0)+10,+l.paginas||9999);l.pagina=np;l.mexido=Date.now();render();if(DB)col('livros').doc(id).set({pagina:np,mexido:l.mexido},{merge:true}).catch(function(){toast('Não consegui atualizar o livro.')});toast('Página '+np);return}
  case 'ouvir':try{window.open(b.dataset.u,'_blank','noopener')}catch(x){}return;
  case 'habModo':U.habModo=b.dataset.m;render();return;
  case 'habMes':{var p=U.habMes.split('-'),d=new Date(+p[0],+p[1]-1+(+b.dataset.n),1);U.habMes=iso(d).slice(0,7);render();return}
  case 'novoHab':modalHab();return;
  case 'editHab':if(S.habitos[id])modalHab(S.habitos[id]);return;
  case 'marcar':marcar(id,b.dataset.d);return;
  case 'planModo':U.planModo=b.dataset.m;render();return;
  case 'planNav':{var n=+b.dataset.n,r=new Date(U.planRef);if(U.planModo==='s')r=soma(r,7*n);else if(U.planModo==='m'){r=new Date(r.getFullYear(),r.getMonth()+n,1)}else r=new Date(r.getFullYear()+n,0,1);U.planRef=r;render();return}
  case 'planAno':{var y=+b.dataset.y,t=hoje();U.planRef=y===t.getFullYear()?t:new Date(y,0,1);if(U.planModo==='s'&&y!==t.getFullYear())U.planRef=new Date(y,0,4);render();return}
  case 'irMes':U.planModo='m';U.planRef=new Date(U.planRef.getFullYear(),+b.dataset.i,1);render();return;
  case 'novoPlano':modalPlano(b.dataset.t);return;
  case 'editPlano':if(S.plano[id])modalPlano(null,S.plano[id]);return;
  case 'ckObj':{var o2=S.plano[id];if(!o2)return;o2.feito=!o2.feito;render();if(DB)col('peplano').doc(id).set({feito:o2.feito},{merge:true}).catch(function(){});if(o2.feito)toast('Feito. Se quiser guardar como realização, use Registrar.');return}
  case 'palavra':{var yy=String(U.planRef.getFullYear()),pw=(S.cfg.palavras||{})[yy]||{};modalTexto('Planejador · '+yy,'Palavra do ano',[['Palavra',pw.p],['O que ela quer dizer para você',pw.t,true]],function(r){var all=Object.assign({},S.cfg.palavras);all[yy]={p:r[0],t:r[1]};salvarCfg({palavras:all})});return}
  case 'tri':{var y2=String(U.planRef.getFullYear()),q=b.dataset.q,tr=Object.assign({},(S.cfg.tri||{})[y2]);modalTexto('Planejador · '+y2,q+'º trimestre',[['O que você quer para esses três meses',tr[q],true]],function(r){tr[q]=r[0];var all=Object.assign({},S.cfg.tri);all[y2]=tr;salvarCfg({tri:all})});return}
  case 'cqFiltro':U.cqFiltro=b.dataset.c;render();return;
  case 'addConq':addConq();return;
  case 'editConq':if(S.conq[id])modalConq(S.conq[id]);return;
  case 'acaso':{var l2=conqs();if(!l2.length)return;var c=l2[Math.floor(Math.random()*l2.length)];modal('<p class="pe-eb">Da sua Caixa de conquistas · '+dataCurta(c.data)+'</p><h4 style="font-size:19px;line-height:1.4;font-weight:600">'+esc(c.texto)+'</h4><p class="pe-dica">'+esc(c.cat||'')+'. Você fez isso.</p><div class="pe-fim"><button class="pe-btn leve" data-m="outra">Outra</button><button class="pe-btn pri" data-m="sair">Fechar</button></div>',function(a){if(a==='sair')fecharModal();if(a==='outra'){fecharModal();b.click()}});return}
  case 'sonhoTab':U.sonhoTab=b.dataset.t;render();return;
  case 'novoSonho':modalSonho();return;
  case 'editSonho':if(S.sonhos[id])modalSonho(S.sonhos[id]);return;
  case 'estSonho':{var s=S.sonhos[id];if(!s)return;var ks=SONHO_E.map(function(x){return x[0]}),ni=(ks.indexOf(s.estado||'sonho')+1)%ks.length;s.estado=ks[ni];render();if(DB)col('pesonhos').doc(id).set({estado:s.estado},{merge:true}).catch(function(){});return}
 }
}
function addConq(){var inp=document.getElementById('pe-cq-in');var t=(inp?inp.value:U.cqDraft).trim();if(!t){if(inp)inp.focus();return}
 var c={id:uid(),texto:t,cat:U.cqFiltro==='Tudo'?'Pessoal':U.cqFiltro,data:iso(hoje()),criada:Date.now()};S.conq[c.id]=c;U.cqDraft='';put('peconquistas',c.id,c);render();toast('Guardada na sua Caixa de conquistas')}

/* ---------- início ---------- */
function montar(){
 var v=document.getElementById('view-pessoal');if(!v)return false;
 if(document.getElementById('pe-root'))return true;
 [].forEach.call(v.children,function(c){c.setAttribute('data-pe-antigo','');c.style.display='none'});
 root=document.createElement('div');root.id='pe-root';v.insertBefore(root,v.firstChild);
 root.addEventListener('click',clique);document.addEventListener('click',function(e){if(U.menu&&!e.__pe){U.menu=false;render()}});
 root.addEventListener('input',function(e){if(e.target.id==='pe-cq-in')U.cqDraft=e.target.value});
 root.addEventListener('keydown',function(e){if(e.target.id==='pe-cq-in'&&e.key==='Enter'){e.preventDefault();addConq()}});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&veu)fecharModal()});
 addEventListener('hashchange',function(){if(location.hash.replace(/^#/,'')==='pessoal')render();else fecharModal()});
 render();return true;
}
function vigiar(c,k){col(c).onSnapshot(function(s){var o={};s.docs.forEach(function(d){var x=d.data();if(x)o[d.id]=Object.assign({id:d.id},x)});S[k]=o;render()},function(){})}
function boot(){
 if(!montar()){var n=0;var t=setInterval(function(){if(montar()||++n>40)clearInterval(t)},250)}
 var c=window.claude;if(!c||typeof c.use!=='function')return;
 c.use('db').then(function(db){DB=db;
  try{c.use('assets').then(function(a){AS=a;render()}).catch(function(){})}catch(e){}
  DB.doc('perfil/principal').onSnapshot(function(d){S.perfil=d&&d.exists?d.data():null;render()},function(){});
  DB.doc('documentos/dados').onSnapshot(function(d){var x=d&&d.exists?d.data():null;S.docs=(x&&x.itens)||[];render()},function(){});
  DB.doc('pessoalconfig/geral').onSnapshot(function(d){S.cfg=(d&&d.exists?d.data():null)||{};render()},function(){});
  vigiar('fotos','fotos');vigiar('livros','livros');vigiar('musica','musica');
  vigiar('pehabitos','habitos');vigiar('peplano','plano');vigiar('peconquistas','conq');vigiar('pesonhos','sonhos');
 }).catch(function(){});
}
window.PE={render:render,S:S,U:U};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(boot,0)});else setTimeout(boot,0);
})();
