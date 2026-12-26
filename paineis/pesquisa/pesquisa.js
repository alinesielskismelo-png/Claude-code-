/* Pesquisa em três espaços (IC, Congresso, FDRP/USP) + página inicial. Prefixo pz. */
(function(){
"use strict";
var D=window.PZ_DADOS,IMG=window.PZ_IMG||{},ESP=D.ESP,root=null;
var P=function(){try{return PQ}catch(e){return{feitos:{},horas:{},notas:'',mes:''}}};
var MESES=function(){try{return PQ_MESES}catch(e){return[]}};
var S={chk:{},st:{},pag:{},txt:{},tarefas:null,fontes:[],conceitos:[],reunioes:[],apag:{}};
var U={tab:'ini',mes:null,cm:null,ab:null,pt:{},bib:'fontes',bf:{e:'',s:'',q:''},bp:0,ori:'comb',ling:'pt',reg:0,sub:{},form:null,tl:0,tm:null,hp:0};
var MN=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
var STP=['A escrever','Escrevendo','Com a orientadora','Pronta'],STF=['Quero ler','Lendo','Lida','Citada'];
function h(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
/* não deixa números, artigos de lei e valores quebrarem de linha */
function t(s){return h(s).replace(/(nº|art\.|arts\.|R\$|Profa\.|Prof\.|até|dia) (\S)/g,'$1\u00a0$2').replace(/(\d+) (h|cm|páginas|palavras|milhões|propostas|municípios|dias)\b/g,'$1\u00a0$2')}
function hoje(){return window.PZ_HOJE?new Date(window.PZ_HOJE+'T12:00'):new Date()}
function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function dt(s){return new Date(s+'T12:00')}
function dias(s){return Math.round((dt(s)-dt(iso(hoje())))/864e5)}
function br(s){return s.slice(8,10)+'/'+s.slice(5,7)}
function longa(s){var d=dt(s);return d.getDate()+' de '+MN[d.getMonth()]+' de '+d.getFullYear()}
function fal(n){return n===0?'é hoje':n===1?'é amanhã':n>1?'em '+n+' dias':n===-1?'foi ontem':'passou há '+(-n)+' dias'}
function uid(){return 'z'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)}
function num(v){var n=parseFloat(String(v==null?'':v).replace(',','.'));return isFinite(n)&&n>0?n:0}
function dec(n){return String(Math.round(n*100)/100).replace('.',',')}
function pal(s){s=(s||'').trim();return s?s.split(/\s+/).length:0}
var I={
 ck:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',mais:'<path d="M12 5v14M5 12h14"/>',ab:'<path d="M6 9l6 6 6-6"/>',esq:'<path d="M15 6l-6 6 6 6"/>',dir:'<path d="M9 6l6 6-6 6"/>',
 fora:'<path d="M14 5h5v5M19 5l-8 8M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4"/>',cop:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h9"/>',
 pasta:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',doc:'<path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 3v5h5M9 13h7M9 17h5"/>',cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
 tela:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/>',selo:'<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5L7 21l5-2.5L17 21l-1.5-7.5"/>',lista:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M4 7l8 6 8-6"/>',
 lupa:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',est:'<path d="M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7l5.6-.7z"/>'};
function ic(n){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+I[n]+'</svg>'}
function ck(a,v,on,l){return '<button class="ck" role="checkbox" aria-checked="'+!!on+'" aria-label="'+h(l||'Marcar como feito')+'" data-a="'+a+'" data-v="'+h(v)+'">'+ic('ck')+'</button>'}
function eb(s,star){return '<p class="eb">'+t(s)+(star?' <i>✦</i>':'')+'</p>'}
function cab(e,ti,dir){return '<div class="cb"><div>'+eb(e)+'<h2>'+t(ti)+'</h2></div>'+(dir||'')+'</div>'}
function seg(a,ops,at,cls){return '<div class="seg '+(cls||'')+'" role="group">'+ops.map(function(o){return '<button data-a="'+a+'" data-v="'+h(o[0])+'" aria-pressed="'+(String(o[0])===String(at))+'">'+h(o[1])+'</button>'}).join('')+'</div>'}
function sel(a,v,ops,at,l){return '<select class="in" data-s="'+a+'" data-v="'+h(v)+'" aria-label="'+h(l)+'">'+ops.map(function(o){return '<option value="'+h(o[0])+'"'+(String(o[0])===String(at)?' selected':'')+'>'+h(o[1])+'</option>'}).join('')+'</select>'}
function pts(es){return ['ic','cg','us'].filter(function(k){return es.indexOf(k)>=0}).map(function(e){return '<u data-e="'+e+'"></u>'}).join('')}
function anel(p,cor,fundo,tam,esp){var r=(tam-esp)/2,c=2*Math.PI*r;return '<svg viewBox="0 0 '+tam+' '+tam+'" aria-hidden="true"><circle cx="'+tam/2+'" cy="'+tam/2+'" r="'+r+'" stroke="'+fundo+'" stroke-width="'+esp+'"/>'+(p>0?'<circle cx="'+tam/2+'" cy="'+tam/2+'" r="'+r+'" stroke="'+cor+'" stroke-width="'+esp+'" stroke-dasharray="'+Math.max(.1,c*Math.min(1,p))+' '+c+'" transform="rotate(-90 '+tam/2+' '+tam/2+')"/>':'')+'</svg>'}

/* ---------- contas ---------- */
function usPrazo(){return S.st.prazoUs||''}
function ultUs(){return D.US.plano[D.US.plano.length-1].id}
function prazos(){return D.PRAZOS.map(function(p){p=Object.assign({},p);if(p.id==='us-artigo'&&usPrazo()){p.d=usPrazo();p.av='Prazo confirmado com a comissão.'}
 if(p.id==='ic-fj'&&S.st.dtFicha){p.d=S.st.dtFicha;p.av=''}return p}).filter(function(p){return !S.chk['pz:'+p.id]&&!(p.id==='us-artigo'&&S.chk[ultUs()])&&!(p.id==='ic-fj'&&D.IC.passosFicha.every(function(_,i){return S.chk['fj'+i]}))&&dias(p.d)>=0}).sort(function(a,b){return a.d<b.d?-1:1})}
function mesHoje(){var k=iso(hoje()).slice(0,7),ms=MESES();return ms.some(function(m){return m.k===k})?k:(ms.length?(k<ms[0].k?ms[0].k:ms[ms.length-1].k):k)}
function icConta(){var f=0,n=0,q=P();MESES().forEach(function(m){m.itens.forEach(function(_,i){n++;if(q.feitos[m.k+':'+i])f++})});return[f,n]}
function cgConta(){return[D.CG.partes.filter(function(p){return S.st[p.id]==3}).length,D.CG.partes.length]}
function usConta(){return[D.US.plano.filter(function(p){return S.chk[p.id]}).length,D.US.plano.length]}
function prox(e){var i;
 if(e==='us'){i=D.US.plano.find(function(p){return !S.chk[p.id]});return i?{a:'chk',v:i.id,t:i.t+', até '+br(i.d)+'.'}:null}
 if(e==='cg'){i=D.CG.partes.find(function(p){return S.st[p.id]!=3});return i?{a:'pronta',v:i.id,t:'Artigo, parte '+(D.CG.partes.indexOf(i)+1)+': '+i.t+'.'}:null}
 var q=P(),k=mesHoje(),m=MESES().find(function(x){return x.k===k}),j=m?m.itens.findIndex(function(_,n){return !q.feitos[k+':'+n]}):-1;
 return j<0?null:{a:'feito',v:k+':'+j,t:m.itens[j][0]+'.'}}
function hm(m){var q=P();return Object.keys(q.horas||{}).map(function(k){return Object.assign({id:k},q.horas[k])}).filter(function(x){return x.d&&x.d.slice(0,7)===m}).sort(function(a,b){return a.d<b.d?1:-1})}
function fontes(){return D.FONTES.concat(S.fontes).filter(function(f){return !S.apag[f.id]})}
function conceitos(){return D.CONCEITOS.concat(S.conceitos).filter(function(f){return !S.apag[f.id]})}
function tarefas(){return S.tarefas||D.TAREFAS.map(function(x){return Object.assign({},x)})}
function lista(e){return tarefas().filter(function(x){return !e||x.e===e}).sort(function(a,b){return (a.ok?1:0)-(b.ok?1:0)})}

/* ---------- peças compartilhadas ---------- */
function afazer(e){var l=lista(e),at=Math.min(U.tl,Math.max(0,Math.ceil(l.length/5)-1)),v=l.slice(at*5,at*5+5),ab=l.filter(function(x){return !x.ok}).length;
 return '<section class="cd">'+cab('Para fazer',ab?(ab===1?'Falta 1 tarefa':'Faltam '+ab+' tarefas'):'Tudo em dia',l.length>5?pagMini('tl',at,Math.ceil(l.length/5)):'')+
 (v.length?'<ul class="li">'+v.map(function(x){return '<li>'+ck('tar',x.id,x.ok,x.t)+'<p class="'+(x.ok?'fe':'')+'">'+t(x.t)+'</p><div class="fx" style="gap:4px">'+(e?'':'<span class="tag" data-e="'+x.e+'">'+ESP[x.e].curto+'</span>')+'<button class="x" data-a="tdel" data-v="'+x.id+'" aria-label="Apagar tarefa">'+ic('x')+'</button></div></li>'}).join('')+'</ul>':'<p class="vz">Escreva aqui embaixo o próximo passo que não pode escapar.</p>')+
 '<form class="add" data-f="tar"><input class="in" name="t" placeholder="Nova tarefa" aria-label="Nova tarefa" autocomplete="off">'+(e?'<input type="hidden" name="e" value="'+e+'">':'<select class="in" name="e" aria-label="Pesquisa">'+['ic','cg','us'].map(function(k){return '<option value="'+k+'">'+ESP[k].curto+'</option>'}).join('')+'</select>')+'<button class="bt p q" aria-label="Adicionar tarefa">'+ic('mais')+'</button></form></section>'}
function pagMini(a,p,n){return '<div class="fx" style="gap:6px"><button class="bt s q" data-a="'+a+'" data-v="'+(p-1)+'"'+(p<1?' disabled':'')+' aria-label="Anteriores">'+ic('esq')+'</button><button class="bt s q" data-a="'+a+'" data-v="'+(p+1)+'"'+(p>=n-1?' disabled':'')+' aria-label="Próximas">'+ic('dir')+'</button></div>'}
function notas(k,eb1,ti,ph,li,val){return '<section class="cd">'+cab(eb1,ti)+'<textarea class="in" data-i="'+k+'" rows="'+(li||7)+'" style="flex:1" placeholder="'+h(ph)+'" aria-label="'+h(ti)+'">'+h(val==null?S.txt[k]:val)+'</textarea></section>'}
var BUSCA=[['Google Acadêmico','https://scholar.google.com/scholar?hl=pt-BR&q='],['SciELO','https://search.scielo.org/?lang=pt&q='],['BDTD','https://bdtd.ibict.br/vufind/Search/Results?type=AllFields&lookfor='],['CAPES','https://www.periodicos.capes.gov.br/index.php/acervo/buscador.html?q=']];
var TEMA=D.TEMA;
function biblio(e){
 var con=U.bib==='conceitos',f=U.bf,dir=seg('bib',[['fontes','Fontes'],['conceitos','Conceitos']],U.bib),o='';
 if(con){
  var cs=conceitos().filter(function(c){return !e||c.e===e});
  o=U.form==='con'?'<form class="form" data-f="con"><label class="c2"><span class="lb">Conceito</span><input class="in" name="t" required></label><label><span class="lb">De onde vem</span><input class="in" name="f"></label><label><span class="lb">Pesquisa</span>'+selE(e)+'</label><label class="c4"><span class="lb">Com as suas palavras</span><textarea class="in" name="d" rows="3"></textarea></label>'+fb()+'</form>':'';
  o+=cs.length?'<ul class="con">'+cs.map(function(c){return '<li data-e="'+c.e+'"><b>'+t(c.t)+'</b><p>'+t(c.d)+'</p><small>'+t(c.f)+'</small><button class="x" data-a="apag" data-v="'+c.id+'" aria-label="Apagar conceito">'+ic('x')+'</button></li>'}).join('')+'</ul>':'<p class="vz">Nenhum conceito desta pesquisa ainda.</p>';
  if(U.form!=='con')o+='<div class="pe"><button class="bt" data-a="form" data-v="con">'+ic('mais')+'Novo conceito</button></div>';
 }else{
  var q=(f.q||'').toLowerCase(),l=fontes().filter(function(x){return (!e||x.e.indexOf(e)>=0)&&(e||!f.e||x.e.indexOf(f.e)>=0)&&(f.s===''||String(S.st['f:'+x.id]||0)===f.s)&&(!q||(x.t+' '+x.a+' '+x.i+' '+x.k).toLowerCase().indexOf(q)>=0)});
  var np=Math.max(1,Math.ceil(l.length/5)),p=Math.min(U.bp,np-1),v=l.slice(p*5,p*5+5);
  o='<div class="fil"><div class="bu">'+ic('lupa')+'<input class="in" data-b="q" value="'+h(f.q)+'" placeholder="Buscar por título, autor ou ideia" aria-label="Buscar fonte"></div>'+(e?'':sel('bfe','',[['','Todas as pesquisas'],['ic','IC'],['cg','Congresso'],['us','FDRP/USP']],f.e,'Filtrar por pesquisa').replace('class="in"','class="in" style="flex-basis:190px;width:190px"'))+sel('bfs','',[['','Toda situação']].concat(STF.map(function(s,i){return[i,s]})),f.s,'Filtrar por situação')+(U.form==='fon'?'':'<button class="bt" data-a="form" data-v="fon">'+ic('mais')+'Fonte</button>')+'</div>';
  if(U.form==='fon')o+='<form class="form" data-f="fon"><label class="c2"><span class="lb">Título</span><input class="in" name="t" required></label><label><span class="lb">Autoria</span><input class="in" name="a"></label><label><span class="lb">Ano</span><input class="in" name="n" inputmode="numeric"></label><label class="c2"><span class="lb">Link</span><input class="in" name="l" type="url"></label><label class="c2"><span class="lb">Pesquisa</span>'+selE(e)+'</label><label class="c4"><span class="lb">Ideia central, em uma frase</span><input class="in" name="i"></label><label class="c4"><span class="lb">Referência em ABNT</span><textarea class="in" name="r" rows="2"></textarea></label>'+fb()+'</form>';
  o+=v.length?'<ul class="bi">'+v.map(function(x){return '<li><div><h3>'+(e?'':'<span class="pts">'+pts(x.e)+'</span>')+t(x.t)+' <span>'+t(x.a)+(x.n?', '+h(x.n):'')+'</span></h3>'+(x.i?'<p>'+t(x.i)+'</p>':'')+'</div>'+sel('f',x.id,STF.map(function(s,i){return[i,s]}),S.st['f:'+x.id]||0,'Situação da leitura')+'<div class="ac">'+(x.r?'<button data-a="abnt" data-v="'+x.id+'" title="Copiar referência em ABNT" aria-label="Copiar referência em ABNT">'+ic('cop')+'</button>':'<i></i>')+(x.l?'<a href="'+h(x.l)+'" target="_blank" rel="noopener" title="Abrir fonte" aria-label="Abrir fonte">'+ic('fora')+'</a>':(S.fontes.indexOf(x)>=0?'<button data-a="apag" data-v="'+x.id+'" aria-label="Apagar fonte">'+ic('x')+'</button>':''))+'</div></li>'}).join('')+'</ul>':'<p class="vz">Nada encontrado com esse filtro.</p>';
  o+='<div class="pag"><span>'+(l.length?(p*5+1)+' a '+Math.min(l.length,p*5+5)+' de '+l.length+' fontes':'0 fontes')+'</span>'+(e?'':'<div class="leg"><span><u data-e="ic"></u>IC</span><span><u data-e="cg"></u>Congresso</span><span><u data-e="us"></u>FDRP/USP</span></div>')+pagMini('bp',p,np)+'</div>';
  var tx=U.busca==null?TEMA[e||'']:U.busca;
  o+='<div class="bus"><b>Procurar novas fontes</b><input class="in" data-b="busca" value="'+h(tx)+'" aria-label="Assunto da busca"><div class="fx">'+BUSCA.map(function(b){return '<a class="bt s" target="_blank" rel="noopener" data-u="'+h(b[1])+'" href="'+h(b[1]+encodeURIComponent(tx))+'">'+h(b[0])+'</a>'}).join('')+'</div></div>';
 }
 return '<section class="cd">'+cab(e?'Leituras':'Biblioteca das três pesquisas',con?'Conceitos que sustentam o texto':'Fontes e situação de leitura',dir)+o+'</section>'}
function selE(e){return '<select class="in" name="e">'+['ic','cg','us'].map(function(k){return '<option value="'+k+'"'+(k===e?' selected':'')+'>'+ESP[k].curto+'</option>'}).join('')+'</select>'}
function fb(){return '<div class="c4 fx"><button class="bt p">Guardar</button><button class="bt" type="button" data-a="form" data-v="">Cancelar</button></div>'}
function trilha(l,n){return '<section class="cd">'+cab('Trajetória','Do envio até a publicação')+'<ol class="tr">'+l.map(function(x,i){return '<li class="'+(i<n?'f':i===n?'a':'')+'"><u>'+(i<n?ic('ck'):'')+'</u><b>'+t(x[1])+'</b><span>'+t(x[0])+'</span></li>'}).join('')+'</ol></section>'}
function capa(e,d,logo,ti,anelH){return '<section class="capa ce">'+logo+'<div>'+eb(ESP[e].selo,1)+'<h2 style="margin-top:4px">'+t(ti)+'</h2><dl class="meta" style="margin-bottom:0">'+d.meta.map(function(m){return '<div><dt>'+t(m[0])+'</dt><dd>'+t(m[1])+'</dd></div>'}).join('')+'</dl><div class="lks">'+d.links.map(function(l,i){return '<a class="bt s'+(i?'':' p')+'" target="_blank" rel="noopener" href="'+h(l[1])+'">'+ic(l[2])+h(l[0])+'</a>'}).join('')+'</div></div>'+anelH+'</section>'}
function anelC(c,cor,rot){return '<div class="anel" role="img" aria-label="'+c[0]+' de '+c[1]+' '+rot+'">'+anel(c[0]/c[1],cor,'#ffffff26',118,10)+'<b>'+c[0]+'/'+c[1]+'</b><span>'+rot+'</span></div>'}
function plano(e,l,pag){var ab=U.pt[e];
 return '<ul class="pl">'+l.map(function(p,i){var s=S.st[p.id]||0,op=ab===p.id;
 return '<li><div class="ln"><span class="nu'+(s==3?' ok':'')+'">'+(s==3?ic('ck'):i+1)+'</span><button class="ab" data-a="parte" data-v="'+e+'|'+p.id+'" aria-expanded="'+op+'">'+t(p.t)+ic('ab')+'</button>'+(pag?'<label class="pgs"><input class="in" inputmode="decimal" data-p="'+p.id+'" value="'+h(S.pag[p.id]||'')+'" placeholder="0" aria-label="Páginas escritas em '+h(p.t)+'">de '+dec(p.m)+' pág.</label>':'<span></span>')+sel('parte',p.id,STP.map(function(x,k){return[k,x]}),s,'Situação de '+p.t)+'</div>'+
 (op?'<div class="de"><div><b>Você já tem</b>'+t(p.tem)+'</div><div><b>Falta escrever</b>'+t(p.falta)+'</div><textarea class="in" rows="4" data-i="'+p.id+'" placeholder="Rascunho e ideias desta parte" aria-label="Rascunho de '+h(p.t)+'">'+h(S.txt[p.id])+'</textarea></div>':'')+'</li>'}).join('')+'</ul>'}

/* ---------- páginas ---------- */
var SUBS={ini:[['linha','Linha do tempo'],['tar','Tarefas e notas'],['bib','Biblioteca']],ic:[['cron','Cronograma e horas'],['fic','Fichas e orientação'],['lei','Leituras'],['tar','Tarefas e notas']],cg:[['art','Artigo'],['pub','Onde publicar'],['lei','Leituras'],['tar','Tarefas e notas']],us:[['pra','Prazo e plano'],['art','Artigo'],['edi','Regras do edital'],['lei','Leituras'],['tar','Tarefas e notas']]};
function subA(){return U.sub[U.tab]||SUBS[U.tab][0][0]}
function subs(){var at=subA(),n=lista(U.tab==='ini'?'':U.tab).filter(function(x){return !x.ok}).length;return '<nav class="sub" aria-label="Partes desta página">'+SUBS[U.tab].map(function(x){return '<button data-a="sub" data-v="'+x[0]+'" aria-pressed="'+(x[0]===at)+'">'+x[1]+(x[0]==='tar'&&n?'<b>'+n+'</b>':'')+'</button>'}).join('')+'</nav>'}
function tarNotas(e,ph,val){return '<div class="g2">'+afazer(e==='ini'?'':e)+notas(e==='ic'?'pq':e,'Anotações',e==='ini'?'Antes que escape':'Notas desta pesquisa',ph,9,val)+'</div>'}
function pgIni(){
 var pz=prazos(),p=pz[0],o='';
 if(p){var n=dias(p.d);
 o+='<section class="capa hero"><div>'+eb('Próximo prazo',1)+'<div class="pr"><div class="dias" role="img" aria-label="'+fal(n)+'">'+anel(Math.max(.03,1-n/60),'#F09BBD','#ffffff26',124,9).replace(/<circle /g,'<circle style="stroke-width:9" ')+'<b>'+(n||'Hoje')+'</b>'+(n?'<span>'+(n===1?'dia':'dias')+'</span>':'')+'</div><div><h2>'+t(p.t)+'</h2><p class="mt">'+t(p.s)+'</p><p class="mt" style="font-weight:700;color:#FFFDF5">'+longa(p.d)+'</p></div></div>'+
 '<p class="av">'+(p.id==='us-artigo'&&!usPrazo()?'<b>Atenção às duas datas.</b> ':'')+t(p.av)+'</p><div class="lks" style="margin-top:18px"><button class="bt p" data-a="tab" data-v="'+p.e+'">Abrir '+ESP[p.e].curto+'</button><button class="bt" data-a="pzok" data-v="'+p.id+'">'+ic('ck')+'Já entreguei</button></div></div><div class="dv"></div>'+
 '<div>'+eb('Depois vem')+'<ul class="dep">'+pz.slice(1,4).map(function(x){return '<li><span class="dt">'+br(x.d)+'</span><button data-a="tab" data-v="'+x.e+'">'+t(x.t)+'<small>'+ESP[x.e].curto+', '+fal(dias(x.d))+'</small></button></li>'}).join('')+'</ul></div></section>'}
 var cs={ic:[icConta(),'Atividades feitas',IMG.puc,''],cg:[cgConta(),'Partes prontas',IMG.ccti,'c'],us:[usConta(),'Passos dados',IMG.fdrp,'f']};
 o+='<div class="g3">'+['ic','cg','us'].map(function(e){var c=cs[e],x=prox(e);
 return '<section class="cd esp" data-e="'+e+'"><div class="fa"><span class="lg '+c[3]+'"><img src="'+c[2]+'" alt=""></span><div><b>'+t(ESP[e].nome)+'</b><span>'+t(ESP[e].selo)+'</span></div></div><div class="co"><p class="ti">'+t(ESP[e].titulo)+'</p><div class="pg"><span>'+c[1]+'</span><span class="n">'+c[0][0]+' de '+c[0][1]+'</span></div><div class="bar"><b style="width:'+(c[0][0]/c[0][1]*100)+'%"></b></div><div class="px">'+eb('Próximo passo')+(x?ck(x.a,x.v,false,x.t)+'<p>'+t(x.t)+'</p>':'<p style="grid-column:1/-1">Tudo feito por aqui.</p>')+'</div><button class="bt" data-a="tab" data-v="'+e+'">Abrir '+ESP[e].curto+ic('dir')+'</button></div></section>'}).join('')+'</div>';
 o+=subs();var B=subA();if(B==='bib')return o+biblio('');if(B==='tar')return o+tarNotas('ini','Uma ideia, uma frase ouvida na orientação, uma dúvida para depois.');
 var ks=Object.keys(D.LINHA),m=U.tm||(ks.indexOf(iso(hoje()).slice(0,7))>=0?iso(hoje()).slice(0,7):ks[0]);
 o+='<section class="cd">'+cab('Linha do tempo','As três pesquisas, mês a mês')+'<div class="meses" role="group">'+ks.map(function(k){var L=D.LINHA[k];return '<button data-a="tm" data-v="'+k+'" aria-pressed="'+(k===m)+'">'+MN[+k.slice(5)-1].replace(/^./,function(c){return c.toUpperCase()})+'<i>'+['ic','cg','us'].filter(function(e){return L[e].some(function(x){return x[0]!=='mês'})}).map(function(e){return '<u data-e="'+e+'"></u>'}).join('')+'</i></button>'}).join('')+'</div><div class="lin">'+['ic','cg','us'].map(function(e){return '<div data-e="'+e+'"><h3><u></u>'+ESP[e].curto+'</h3><ul>'+D.LINHA[m][e].map(function(x){return '<li><b>'+(x[0]==='mês'?'Mês':x[0])+'</b><span>'+t(x[1])+'</span></li>'}).join('')+'</ul></div>'}).join('')+'</div></section>';
 return o}

function pgIC(){
 var q=P(),k=U.cm||mesHoje(),m=MESES().find(function(x){return x.k===k})||MESES()[0],c=icConta(),d=D.IC,o='';
 o+=capa('ic',d,'<div class="logo"><img src="'+IMG.pucfull+'" alt="PUC Goiás"></div>',d.titulo,anelC(c,'#A9B7EE','atividades'))+subs();var B=subA();if(B==='lei')return o+biblio('ic');if(B==='tar')return o+tarNotas('ic','Achados, dúvidas para a orientação, trechos para o relatório parcial.',q.notas);
 var ft=m.itens.filter(function(_,i){return q.feitos[m.k+':'+i]}).length;
 var cron='<section class="cd">'+cab('Cronograma da pesquisa','Atividades de '+m.nome.toLowerCase())+'<div style="margin-bottom:14px">'+seg('cm',MESES().map(function(x){return[x.k,x.nome]}),m.k,'w mm').replace(/>([A-Z][a-zç]{2})([a-z]+)</g,'><span>$1<span class="rs">$2</span></span><')+'</div><p class="foco"><span style="white-space:normal">'+t(m.foco)+'</span><span>'+ft+' de '+m.itens.length+' feitas</span></p><ul class="cr">'+m.itens.map(function(it,i){var id=m.k+':'+i,on=q.feitos[id],op=U.ab===id;return '<li>'+ck('feito',id,on,it[0])+'<button class="ab" data-a="ab" data-v="'+id+'" aria-expanded="'+op+'"><span class="'+(on?'fe':'')+'">'+t(it[0])+'</span>'+ic('ab')+'</button>'+(op?'<div class="de">'+t(it[1])+(it[2]?'<div class="chips">'+it[2].map(function(l){return '<a href="'+h(l[1])+'" target="_blank" rel="noopener">'+t(l[0])+ic('fora')+'</a>'}).join('')+'</div>':'')+'</div>':'')+'</li>'}).join('')+'</ul></section>';
 var H=hm(m.k),tot=H.reduce(function(a,x){return a+num(x.h)},0),hp=Math.min(U.hp,Math.max(0,Math.ceil(H.length/4)-1)),td=iso(hoje()),dd=td.slice(0,7)===m.k?td:m.k+'-01';
 var horas='<section class="cd">'+cab('Horas da bolsa',m.nome+' de '+m.k.slice(0,4),H.length>4?pagMini('hp',hp,Math.ceil(H.length/4)):'')+'<div class="hz"><b>'+dec(tot)+'</b><span>de 48 h</span></div><div class="bar" style="margin-bottom:8px"><b style="width:'+Math.min(100,tot/48*100)+'%"></b></div><p style="color:var(--sub);font-weight:550;margin-bottom:14px">'+(tot>=48?'Carga do mês completa.':tot?'Faltam '+dec(48-tot)+' h para fechar o mês.':'Lance cada dia de estudo assim que terminar.')+'</p>'+(H.length?'<ul class="hl">'+H.slice(hp*4,hp*4+4).map(function(x){return '<li><b class="n">'+br(x.d)+'</b><span>'+t(x.a||'Pesquisa')+'</span><b class="n">'+dec(num(x.h))+' h</b><button class="x" data-a="hdel" data-v="'+x.id+'" aria-label="Apagar registro">'+ic('x')+'</button></li>'}).join('')+'</ul>':'')+'<form class="fh pe" data-f="hora"><label><span class="lb">Dia</span><input class="in" type="date" name="d" value="'+dd+'" required></label><label><span class="lb">Horas</span><input class="in" name="h" inputmode="decimal" placeholder="2" required></label><label class="t"><span class="lb">O que você fez</span><input class="in" name="a" placeholder="Fichamento, leitura, dados" autocomplete="off"></label><button class="bt p t">Registrar horas</button></form></section>';
 var hv=[];try{hv=PQ_DISP}catch(e){}
 if(B==='cron')return o+'<div class="g64">'+cron+'<div class="pilha">'+horas+'<section class="cd">'+cab('Na sua semana','Horários de pesquisa')+'<ul class="ho">'+hv.map(function(x){return '<li><span>'+h(x[0])+'</span><b>'+t(x[1].replace(/^f/,'F'))+'</b></li>'}).join('')+'</ul></section></div></div>';
 var ok=d.passosFicha.map(function(_,i){return S.chk['fj'+i]}),todas=ok.every(Boolean),okF=d.passosFicha.map(function(_,i){return S.chk['ff'+i]}).every(Boolean),atual=!todas?3:!okF?4:-1,px=atual===4?'ff':'fj';
 o+='<section class="cd">'+cab('Fichas de frequência','Uma ficha por mês, assinada e no prazo','<div class="fx"><label class="fx"><span class="lb" style="margin:0">Prazo da próxima</span><input class="in" type="date" data-i="'+(atual===4?'dtFicha2':'dtFicha')+'" value="'+h(atual===4?S.st.dtFicha2||'2027-02-28':S.st.dtFicha||'2027-01-31')+'" style="width:158px"></label></div>')+'<ul class="fi">'+d.fichas.map(function(f,i){var s=f.s||((i===3&&todas)||(i===4&&okF)?'ok':i===atual?'ag':'');return '<li><span class="st '+s+'"><u>'+(s==='ok'?ic('ck'):s==='nao'?ic('x'):'')+'</u>'+({ok:f.s?'Recebida':'Enviada',nao:'Fora do prazo',ag:'É a próxima'}[s]||'A enviar')+'</span><b>'+f.n+'</b><p>'+t(s==='ok'&&!f.s?'Você marcou todos os passos':f.x)+'</p></li>'}).join('')+'</ul>'+(atual<0?'<p class="vz">As fichas até fevereiro foram enviadas.</p>':'<div class="pf"><h3>Passos da ficha de '+d.fichas[atual].n.toLowerCase()+'</h3><ul>'+d.passosFicha.map(function(p,i){var on=S.chk[px+i];return '<li>'+ck('chk',px+i,on,p)+'<span class="'+(on?'fe':'')+'">'+t(p)+'</span></li>'}).join('')+'</ul></div>')+'</section>';
 var OR=[];try{OR=PQ_ORIENT}catch(e){}
 var or='';
 if(U.ori==='comb')or='<ul class="li">'+OR.map(function(x){var on=q.feitos['or:'+x[0]];return '<li>'+ck('feito','or:'+x[0],on,x[1])+'<p class="'+(on?'fe':'')+'">'+t(x[1])+'</p></li>'}).join('')+'</ul>';
 else if(U.ori==='aval')or=d.avalia.map(function(a){return '<div class="ava"><b>'+a[0]+'</b><p>'+t(a[1])+'</p></div>'}).join('');
 else or='<ul class="et sr">'+S.reunioes.concat(d.reunioes).sort(function(a,b){return a.d<b.d?1:-1}).slice(0,4).map(function(r){return '<li style="grid-template-columns:52px minmax(0,1fr) auto"><b class="n">'+br(r.d)+'</b><div><p>'+t(r.t)+'</p>'+(r.x?'<p style="font-weight:400;color:var(--txt)">'+t(r.x)+'</p>':'')+'</div>'+(r.fixo?'':'<button class="x" data-a="rdel" data-v="'+r.id+'" aria-label="Apagar reunião">'+ic('x')+'</button>')+'</li>'}).join('').replace(/<li /g,'<li class="sf" ')+'</ul><form class="fh" data-f="reu"><label><span class="lb">Assunto</span><input class="in" name="t" required autocomplete="off"></label><label><span class="lb">Dia</span><input class="in" type="date" name="d" value="'+td+'"></label><label class="t"><span class="lb">O que ficou combinado</span><textarea class="in" name="x" rows="2"></textarea></label><button class="bt p t">Guardar reunião</button></form>';
 o+='<section class="cd">'+cab('Orientação','Com a '+D.PROF,seg('ori',[['comb','Combinados'],['aval','Avaliação'],['reu','Reuniões']],U.ori))+(U.ori==='reu'?'<div class="g2">'+or+'</div>':U.ori==='comb'?or.replace('class="li"','class="rgr"'):'<div class="g2">'+or+'</div>')+'</section>';
 return o}

function pgCG(){var d=D.CG,c=cgConta(),o='';
 o+=capa('cg',d,'<div class="logo ban"><img src="'+IMG.banner+'" alt="XII Congresso de Ciência, Tecnologia e Inovação da PUC Goiás, Ciência Delas"></div>',d.titulo,'');
 o+=subs();var B=subA();if(B==='lei')return o+biblio('cg');if(B==='tar')return o+tarNotas('cg','Trechos, argumentos e perguntas para a '+D.PROF+'.');
 if(B==='art')return o+trilha(d.trilha,d.trilhaN)+'<section class="cd">'+cab('Do resumo ao artigo','Uma parte de cada vez','<span class="tag">'+c[0]+' de '+c[1]+' prontas</span>')+plano('cg',d.partes)+'</section>';
 o+='<div class="g64"><section class="cd">'+cab('Onde publicar','Caminhos conferidos em 29/10/2026')+'<ul class="on">'+d.onde.map(function(x){var on=S.chk['on:'+x.id];return '<li><div><h3>'+t(x.t)+'</h3><em>'+t(x.q)+'</em><p>'+t(x.r)+'</p></div><div class="fx" style="gap:6px"><button class="bt s q int" data-a="chk" data-v="on:'+x.id+'" aria-pressed="'+!!on+'" aria-label="'+(on?'Tirar dos preferidos':'Marcar como preferido')+'" title="Marcar como preferido">'+ic('est')+'</button><a class="bt s q" href="'+h(x.l)+'" target="_blank" rel="noopener" aria-label="Abrir página" title="Abrir página">'+ic('fora')+'</a></div></li>'}).join('')+'</ul></section>'+
 '<div style="display:flex;flex-direction:column;gap:20px;min-width:0"><section class="cd">'+cab('Pergunta de pesquisa','O que o artigo responde')+'<p class="cit" style="font-size:16px">'+t(d.pergunta)+'</p></section><section class="cd" style="flex:1">'+cab('Para aprofundar','Portas que o resumo abriu')+'<ul class="li">'+d.abrir.map(function(x,i){var on=S.chk['ap'+i];return '<li>'+ck('chk','ap'+i,on,x)+'<p class="'+(on?'fe':'')+'">'+t(x)+'</p></li>'}).join('')+'</ul></section></div></div>';
 return o}

var NUM=D.NUM;
var RES={pt:'Resumo',es:'Resumen',en:'Abstract'},CHV={pt:'Palavras-chave',es:'Palabras clave',en:'Keywords'};
function sitRes(n){return n<1?'Entre 200 e 250 palavras':n<200?'Faltam '+(200-n)+' para o mínimo':n>250?(n-250)+' acima do limite':'Dentro do tamanho pedido'}
function sitChv(v){var n=(v||'').split('.').map(function(x){return x.trim()}).filter(Boolean).length;return [n,n>=3&&n<=6]}
function totPag(){return D.US.partes.reduce(function(a,p){return a+num(S.pag[p.id])},0)}
function pgUS(){var d=D.US,pz=usPrazo(),alvo=pz||'2027-01-22',n=dias(alvo),o='';
 o+=capa('us',d,'<div class="logo selo"><img src="'+IMG.fdrp+'" alt="Faculdade de Direito de Ribeirão Preto da USP"></div>',ESP.us.titulo,'<div class="anel" role="img" aria-label="'+fal(n)+'">'+anel(Math.max(.03,1-n/60),'#CDB8F0','#ffffff26',118,10)+'<b>'+Math.max(0,n)+'</b><span>'+(n===1?'dia':'dias')+'<br>para enviar</span></div>')+subs();var B=subA();if(B==='lei')return o+biblio('us');if(B==='tar')return o+tarNotas('us','Dados para conferir, trechos e dúvidas.');
 var at=d.plano.find(function(p){return !S.chk[p.id]}),uc=usConta(),tp=totPag(),mx=14;
 if(B==='pra'){
 o+='<section class="cd">'+cab('Prazo do artigo completo',pz?'Confirmado: enviar até '+br(pz):'Duas datas oficiais, uma dúvida para resolver','<button class="bt" data-a="email">'+ic('cop')+'Copiar e-mail da comissão</button>')+'<div class="g2" style="gap:14px">'+[['2027-01-12','Edital','Publicado antes do resultado'],['2027-01-22','E-mail de 11/12','Chegou com a aprovação']].map(function(x){return '<div class="pf fx" style="justify-content:space-between;'+(pz===x[0]?'background:var(--c1);box-shadow:inset 0 0 0 2px var(--c)':'')+'"><div class="fx" style="gap:16px"><b class="n" style="font-size:24px;letter-spacing:-.02em">'+br(x[0])+'</b><div style="line-height:1.4"><b class="n" style="font-size:15px;display:block">'+x[1]+'</b>'+x[2]+'</div></div><button class="bt s" data-a="pzus" data-v="'+x[0]+'">'+(pz===x[0]?'Desfazer':'É esta')+'</button></div>'}).join('')+'</div>'+(pz?'':'<p style="margin-top:14px;text-wrap:pretty">Pergunte à comissão qual vale e marque aqui a resposta. Até lá, o plano abaixo termina em 12/01 e serve para os dois casos.</p>')+'</section>';
 o+=trilha(d.trilha,d.trilhaN);
 o+='<div class="g64"><section class="cd">'+cab('Plano até o envio','Seis passos, terminando em 12/01','<span class="tag">'+uc[0]+' de '+uc[1]+'</span>')+'<ol class="et">'+d.plano.map(function(p){var on=S.chk[p.id],a=p===at,k=dias(p.d);return '<li class="'+(a?'ag':'')+'">'+ck('chk',p.id,on,p.t)+'<div><p class="'+(on?'fe':'')+'">'+t(p.t)+'</p>'+(a?'<span class="tag">Agora, '+(k<0?'era para '+br(p.d):fal(k))+'</span>':'')+'</div><span class="d">'+br(p.d)+'</span></li>'}).join('')+'</ol></section>'+
 '<section class="cd">'+cab('Pergunta de pesquisa','O que o artigo responde')+'<p class="cit" style="font-size:16px">'+t(d.pergunta)+'</p><div class="pe">'+eb('Depois do envio')+'<ul class="li" style="margin-top:8px">'+['Fazer as correções em até 15 dias corridos, se pedirem','Receber o certificado de apresentação','Baixar os Anais com ISBN e guardar no currículo'].map(function(x,i){var on=S.chk['dp'+i];return '<li>'+ck('chk','dp'+i,on,x)+'<p class="'+(on?'fe':'')+'">'+t(x)+'</p></li>'}).join('')+'</ul></div></section></div>';return o}
 if(B==='art')o+='<section class="cd">'+cab('Artigo completo','Cinco partes, entre 7 e 12 páginas','<span class="tag"><span data-o="tp">'+dec(tp)+'</span>&nbsp;pág. escritas</span>')+'<div class="rg"><i style="left:'+7/mx*100+'%;width:'+5/mx*100+'%"></i><b data-o="rg" style="width:'+Math.min(100,tp/mx*100)+'%"></b></div><div class="rl" style="margin-bottom:8px"><span style="left:0">0</span><span style="left:'+7/mx*100+'%">mínimo 7</span><span style="left:'+12/mx*100+'%">máximo 12</span></div>'+plano('us',d.partes,1)+'</section>';
 var L=U.ling,tx=S.txt['res:'+L]||'',np=pal(tx),cv=S.txt['chv:'+L];if(cv==null)cv=L==='pt'?d.chaves:'';var sc=sitChv(cv),R=d.regras,rf=R.map(function(g,i){return g[1].filter(function(_,j){return S.chk['rg'+i+'-'+j]}).length}),rt=rf.reduce(function(a,b){return a+b},0),rn=R.reduce(function(a,g){return a+g[1].length},0);
 if(B==='art')o+='<div class="g2"><section class="cd">'+cab('Resumo em três línguas',RES[L],seg('ling',[['pt','PT'],['es','ES'],['en','EN']],L))+'<textarea class="in" rows="8" style="flex:1" data-i="res:'+L+'" placeholder="Cole ou escreva aqui. A contagem é automática." aria-label="'+RES[L]+'">'+h(tx)+'</textarea><div class="cnt"><span><b class="n" data-o="np">'+np+'</b> palavras</span><span data-o="sr" class="'+(np>=200&&np<=250?'bom':'')+'">'+sitRes(np)+'</span></div><label><span class="lb">'+CHV[L]+', separadas por ponto</span><textarea class="in" rows="3" data-i="chv:'+L+'">'+h(cv)+'</textarea></label><div class="cnt" style="margin-bottom:0"><span><b class="n" data-o="nc">'+sc[0]+'</b> de 3 a 6</span><span data-o="sc" class="'+(sc[1]?'bom':'')+'">'+(sc[1]?'Quantidade certa':'Precisa ter de 3 a 6')+'</span></div></section>'+
 '<section class="cd">'+cab('Números para citar','O que os dados mostram')+'<ul class="nm">'+NUM.map(function(x,i){return '<li><span><b>'+x[0].replace(/ /g,'\u00a0')+'</b>'+t(x[1])+'<small>'+x[2]+'</small></span><button class="bt s q" data-a="cnum" data-v="'+i+'" aria-label="Copiar dado com a fonte" title="Copiar dado com a fonte">'+ic('cop')+'</button></li>'}).join('')+'</ul><div class="pe"><p class="vz">São dados de esforço do Estado. Falta mostrar o resultado na vida das famílias, e essa lacuna é um achado do seu artigo.</p></div></section></div>';
 if(B==='edi')o+='<section class="cd">'+cab('Conferência do edital','Formato do arquivo, item por item','<span class="tag">'+rt+' de '+rn+' conferidos</span>')+'<div style="margin-bottom:18px">'+seg('reg',R.map(function(g,i){return[i,g[0]+' '+rf[i]+'/'+g[1].length]}),U.reg,'w r4')+'</div><ul class="rgr">'+R[U.reg][1].map(function(x,j){var id='rg'+U.reg+'-'+j,on=S.chk[id];return '<li>'+ck('chk',id,on,x)+'<span class="'+(on?'fe':'')+'">'+t(x)+'</span></li>'}).join('')+'</ul></section>';
 return o}

/* ---------- desenho ---------- */
var TIT={ini:['Minhas','pesquisas'],ic:['Iniciação','científica'],cg:['Artigo do','congresso'],us:['Seminário da','FDRP/USP']};
function draw(){
 if(!root)return;
 var a=document.activeElement,fk=null;
 if(a&&root.contains(a)){fk=a.dataset&&(a.dataset.a?'[data-a="'+a.dataset.a+'"][data-v="'+CSS.escape(a.dataset.v||'')+'"]':a.dataset.s?'[data-s="'+a.dataset.s+'"][data-v="'+CSS.escape(a.dataset.v||'')+'"]':a.dataset.b?'[data-b="'+a.dataset.b+'"]':null);var ps=a.selectionStart}
 root.style.minHeight=root.offsetHeight+'px';
 var T=TIT[U.tab];
 root.className='pz';root.dataset.e=U.tab==='ini'?'':U.tab;
 root.innerHTML='<header class="topo"><div>'+eb('Faculdade › Pesquisa',1)+'<h1>'+T[0]+' <em>'+T[1]+'</em></h1></div><nav class="tabs" role="tablist" aria-label="Pesquisas"><button role="tab" data-a="tab" data-v="ini" aria-selected="'+(U.tab==='ini')+'">Início</button>'+['ic','cg','us'].map(function(e){return '<button role="tab" data-a="tab" data-v="'+e+'" aria-selected="'+(U.tab===e)+'"><span class="pt" data-e="'+e+'"></span>'+(e==='ic'?'IC':ESP[e].curto)+'</button>'}).join('')+'</nav></header>'+({ini:pgIni,ic:pgIC,cg:pgCG,us:pgUS}[U.tab])();
 root.style.minHeight='';
 if(fk){var n=root.querySelector(fk);if(n){n.focus({preventScroll:true});if(ps!=null&&n.setSelectionRange&&n.type!=='date')try{n.setSelectionRange(ps,ps)}catch(e){}}}
}
var tt;function toast(m){var n=document.querySelector('.pz-toast');if(n)n.remove();n=document.createElement('div');n.className='pz-toast';n.setAttribute('role','status');n.textContent=m;document.body.appendChild(n);clearTimeout(tt);tt=setTimeout(function(){n.remove()},2600)}
function copiar(s,m){var ok=function(){toast(m)};function v(){var x=document.createElement('textarea');x.value=s;x.style.cssText='position:fixed;opacity:0';document.body.appendChild(x);x.select();var r=false;try{r=document.execCommand('copy')}catch(e){}x.remove();toast(r?m:'Não consegui copiar. Tente de novo.')}
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(s).then(ok,v);else v()}
function pqs(){try{pqSave()}catch(e){}}

/* ---------- banco ---------- */
var db=null,ts,sujo=false;
function salvar(){sujo=true;clearTimeout(ts);ts=setTimeout(grava,500)}
function grava(){clearTimeout(ts);if(!sujo)return;sujo=false;var o=JSON.parse(JSON.stringify(S));try{localStorage.setItem('painel:pesquisaesp',JSON.stringify(o))}catch(e){}
 if(db)Promise.resolve(db.doc('pesquisaesp/estado').set(o)).catch(function(){sujo=true;toast('Não consegui guardar agora. Tento de novo na próxima mudança.')})}
function recebe(v){if(!v||sujo)return;Object.keys(S).forEach(function(k){if(v[k]!=null)S[k]=v[k]});var a=document.activeElement;if(root&&a&&root.contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))return;draw()}
function liga(){try{recebe(JSON.parse(localStorage.getItem('painel:pesquisaesp')||'null'))}catch(e){}
 if(window.claude&&window.claude.use)Promise.resolve(window.claude.use('db')).then(function(x){db=x;db.doc('pesquisaesp/estado').onSnapshot(function(d){recebe(d&&d.exists?d.data():null)},function(){})}).catch(function(){})}
addEventListener('pagehide',grava);document.addEventListener('visibilitychange',function(){if(document.hidden)grava()});

/* ---------- ações ---------- */
function tog(o,k){if(o[k])delete o[k];else o[k]=1}
function tarSet(f){S.tarefas=f(tarefas());salvar();draw()}
var A={
 tab:function(v){if(U.tab===v)return;U.tab=v;U.bp=0;U.tl=0;U.form=null;U.busca=null;U.bf={e:'',s:'',q:''};draw();var y=root.getBoundingClientRect().top;if(y<0)root.scrollIntoView({block:'start'})},
 tm:function(v){U.tm=v;draw()},cm:function(v){U.cm=v;U.ab=null;U.hp=0;draw()},ab:function(v){U.ab=U.ab===v?null:v;draw()},ori:function(v){U.ori=v;draw()},ling:function(v){U.ling=v;draw()},reg:function(v){U.reg=+v;draw()},
 bib:function(v){U.bib=v;U.form=null;draw()},bp:function(v){U.bp=Math.max(0,+v);draw()},tl:function(v){U.tl=Math.max(0,+v);draw()},hp:function(v){U.hp=Math.max(0,+v);draw()},
 sub:function(v){U.sub[U.tab]=v;U.form=null;U.bp=0;U.tl=0;draw()},
 form:function(v){U.form=v||null;draw();if(v){var i=root.querySelector('.form .in');if(i)i.focus({preventScroll:true})}},
 parte:function(v){v=v.split('|');U.pt[v[0]]=U.pt[v[0]]===v[1]?null:v[1];draw()},
 chk:function(v){tog(S.chk,v);salvar();draw()},pronta:function(v){S.st[v]=3;salvar();draw()},
 feito:function(v){tog(P().feitos,v);pqs();draw()},
 pzok:function(v){S.chk['pz:'+v]=1;if(v==='us-artigo')S.chk[ultUs()]=1;salvar();draw();toast('Prazo cumprido. O próximo já está no lugar.')},
 pzus:function(v){if(S.st.prazoUs===v)delete S.st.prazoUs;else S.st.prazoUs=v;salvar();draw()},
 tar:function(v){tarSet(function(l){l.forEach(function(x){if(x.id===v)x.ok=!x.ok});return l})},
 tdel:function(v){tarSet(function(l){return l.filter(function(x){return x.id!==v})})},
 apag:function(v){S.fontes=S.fontes.filter(function(x){return x.id!==v});S.conceitos=S.conceitos.filter(function(x){return x.id!==v});if(D.CONCEITOS.concat(D.FONTES).some(function(x){return x.id===v}))S.apag[v]=1;salvar();draw()},
 abnt:function(v){var f=fontes().find(function(x){return x.id===v});if(f)copiar(f.r,'Referência copiada em ABNT.')},
 cnum:function(v){var x=NUM[v];copiar(x[0]+' '+x[1]+' ('+x[2]+').','Dado copiado com a fonte.')},
 email:function(){copiar(D.US.email,'E-mail da comissão copiado.')},
 hdel:function(v){delete P().horas[v];pqs();draw()},
 rdel:function(v){S.reunioes=S.reunioes.filter(function(x){return x.id!==v});salvar();draw()}
};
function clique(e){var b=e.target.closest('[data-a]');if(b&&!b.disabled&&A[b.dataset.a]){A[b.dataset.a](b.dataset.v||'')}}
function pagUp(){var tp=totPag(),q=function(s){return root.querySelector('[data-o="'+s+'"]')};if(q('tp')){q('tp').textContent=dec(tp);q('rg').style.width=Math.min(100,tp/14*100)+'%'}}
function digitou(e){var n=e.target,d=n.dataset,q=function(s){return root.querySelector('[data-o="'+s+'"]')};
 if(n.type==='date')return;
 if(d.i==='pq'){P().notas=n.value;clearTimeout(n._t);n._t=setTimeout(pqs,500);return}
 if(d.i){S.txt[d.i]=n.value;salvar();
  if(d.i.indexOf('res:')===0){var k=pal(n.value);q('np').textContent=k;q('sr').textContent=sitRes(k);q('sr').className=k>=200&&k<=250?'bom':''}
  if(d.i.indexOf('chv:')===0){var c=sitChv(n.value);q('nc').textContent=c[0];q('sc').textContent=c[1]?'Quantidade certa':'Precisa ter de 3 a 6';q('sc').className=c[1]?'bom':''}
  return}
 if(d.p){S.pag[d.p]=n.value;salvar();pagUp();return}
 if(d.b==='q'){U.bf.q=n.value;U.bp=0;draw();return}
 if(d.b==='busca'){U.busca=n.value;root.querySelectorAll('[data-u]').forEach(function(a){a.href=a.dataset.u+encodeURIComponent(n.value)})}}
function mudou(e){var n=e.target,s=n.dataset.s,v=n.dataset.v;
 if(n.type==='date'&&n.dataset.i){if(n.value){S.st[n.dataset.i]=n.value;salvar();draw()}return}
 if(!s)return;
 if(s==='f'){S.st['f:'+v]=+n.value;salvar();draw()}
 else if(s==='parte'){S.st[v]=+n.value;salvar();draw()}
 else if(s==='bfe'){U.bf.e=n.value;U.bp=0;draw()}
 else if(s==='bfs'){U.bf.s=n.value;U.bp=0;draw()}}
function enviou(e){e.preventDefault();var f=e.target.dataset.f,o={};new FormData(e.target).forEach(function(v,k){o[k]=String(v).trim()});
 if(f==='tar'){if(!o.t)return;U.tl=0;tarSet(function(l){return[{id:uid(),e:o.e,t:o.t}].concat(l)});var i=root.querySelector('[data-f="tar"] .in');if(i)i.focus({preventScroll:true})}
 else if(f==='hora'){var n=num(o.h);if(!n||n>24){toast('Escreva as horas em número, como 2 ou 1,5.');return}P().horas[uid()]={d:o.d,h:n,a:o.a};U.cm=MESES().some(function(m){return m.k===o.d.slice(0,7)})?o.d.slice(0,7):U.cm;U.hp=0;pqs();draw();toast('Horas registradas.')}
 else if(f==='reu'){S.reunioes.push({id:uid(),d:o.d||iso(hoje()),t:o.t,x:o.x});salvar();draw()}
 else if(f==='fon'){if(o.l&&!/^https?:\/\//i.test(o.l))o.l='';S.fontes.push({id:uid(),e:[o.e],k:'',t:o.t,a:o.a,n:o.n,i:o.i,l:o.l,r:o.r});U.form=null;U.bp=0;U.bf={e:'',s:'',q:o.t};salvar();draw();toast('Fonte guardada.')}
 else if(f==='con'){S.conceitos.push({id:uid(),e:o.e,t:o.t,d:o.d,f:o.f});U.form=null;salvar();draw()}}
window.PESQUISA2={montar:function(el){root=el;el.addEventListener('click',clique);el.addEventListener('input',digitou);el.addEventListener('change',mudou);el.addEventListener('submit',enviou);draw();liga()},desenhar:function(){var a=document.activeElement;if(root&&a&&root.contains(a)&&/INPUT|TEXTAREA/.test(a.tagName))return;draw()},ir:function(v){A.tab(v)},_S:S,_U:U,_draw:draw};
})();
