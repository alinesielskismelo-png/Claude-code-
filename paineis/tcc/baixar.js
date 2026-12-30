/* Baixar: PDF, Word ou texto; tudo, uma parte, um conjunto de partes ou páginas escolhidas.
   O PDF é montado aqui, com texto de verdade (dá para buscar e copiar), nas margens da ABNT.
   caps: [{t: título, n: nível, r: 1 para referências, m: modelo do editor ou tx: texto simples}] */
(function(){
"use strict";
var W=window.WX,h=W.h,PL='https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js',LW=595.28,LH=841.89,ME=85.04,MD=56.69,MT=85.04,MB=56.69,ES=1.15;
var CO={cz:'5A6070',bd:'5A1026',vm:'B81D38',rs:'B8326F',az:'1D3F82',ac:'2A66C4',vd:'1F6B45'},MA={am:'FFE58A',rs:'FBC4DA',vm:'F9B9BE',az:'BFD6FB',vd:'BFE6CC',cz:'DFE1E6'};
var pr;function lib(){return pr||(pr=window.PDFLib?Promise.resolve(window.PDFLib):new Promise(function(ok,no){var s=document.createElement('script');s.src=PL;s.onload=function(){ok(window.PDFLib)};s.onerror=function(){pr=null;s.remove();no(new Error('rede'))};document.head.appendChild(s)}))}
/* as letras de base do PDF não têm todos os sinais: os raros viram o equivalente mais próximo */
var TR={'\u2212':'-','\u2010':'-','\u2011':'-','\u2012':'-','\u2192':'->','\u2190':'<-','\u2265':'>=','\u2264':'<=','\u2260':'!=','\u2248':'~','\u00AD':'','\u200B':'','\u2009':' ','\u202F':' ','\u2002':' ','\u2003':' ','\t':' '};
function lim(s){return String(s==null?'':s).normalize('NFC').replace(/[^\x20-\x7E\xA0-\xAC\xAE-\xFF]/g,function(c){if(TR[c]!=null)return TR[c];return '\u20AC\u201A\u0192\u201E\u2026\u2020\u2021\u02C6\u2030\u0160\u2039\u0152\u017D\u2018\u2019\u201C\u201D\u2022\u2013\u2014\u02DC\u2122\u0161\u203A\u0153\u017E\u0178'.indexOf(c)>=0?c:''})}
function runs(s,b0){return String(s).split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/).filter(Boolean).map(function(q){var b=/^\*\*[^*\n]+\*\*$/.test(q),i=!b&&/^\*[^*\n]+\*$/.test(q);return{x:b?q.slice(2,-2):i?q.slice(1,-1):q,s:{b:b||b0?1:0,i:i?1:0}}})}
/* o PDF desenha cada letra com a largura cheia, sem aproximar pares: medir do mesmo jeito mantém os espaços iguais */
function lgT(f,x,z){var c=f._lg||(f._lg={}),t=0,h;for(h of String(x))t+=c[h]!=null?c[h]:(c[h]=f.widthOfTextAtSize(h,1000));return t*z/1000}
function modelo(c){return c.m||String(c.tx||'').split(/\n+/).map(function(l){l=l.trim();return !l?null:/^#+\s/.test(l)?{k:'h4',r:runs(l.replace(/^#+\s*/,''))}:/^>\s?/.test(l)?{k:'blockquote',r:runs(l.replace(/^>\s?/,''))}:{k:'p',r:runs(l)}}).filter(Boolean)}
/* monta as páginas: cada uma guarda o que desenhar e quais blocos caíram nela */
function pagina(caps,cp,ti,fm,F){fm=Object.assign({ff:'tnr',fz:12,lh:1.5,al:'j',in:1},fm||{});var ps=[],p,nt=0;
 function fam(s){var f=s.ff||fm.ff;return f==='cou'?'c':f==='tnr'||f==='geo'?'t':'h'}
 function fo(s){return F[fam(s)][(s.b?1:0)+(s.i?2:0)]}
 function nova(){p={o:[],y:MT,nh:0,n:[],bl:{}};ps.push(p)}
 function larg(q){return lgT(q.f,q.x,q.z)}
 /* quebra em linhas; cada palavra pode ter pedaços com formatos diferentes */
 function linhas(r,z0,L,L1,ex){var ws=[],cur=null,ls=[],ln={w:[],l:0},n1=1;function fecha(){if(cur&&cur.p.length)ws.push(cur);cur=null}
  r.forEach(function(q){if(q.br){fecha();ws.push({br:1});return}if(q.nt!=null){nt++;var nq={x:String(nt),f:F.t[0],z:z0*.66,s:{},su:1};nq.l=larg(nq);if(!cur)cur={p:[],l:0};cur.p.push(nq);cur.l+=nq.l;(cur.nt=cur.nt||[]).push([nt,q.nt]);return}
   var s=Object.assign({},q.s||{});if(ex)s.b=1;var z=(s.fz||z0)*(s.v?.66:1);lim(q.x).split(/([ \n]+)/).forEach(function(x){if(!x)return;if(/^[ \n]+$/.test(x)){fecha();return}var a={x:x,f:fo(s),z:z,s:s,su:s.v?(s.v==='b'?-1:1):0};a.l=larg(a);if(!cur)cur={p:[],l:0,s:s};cur.p.push(a);cur.l+=a.l})});fecha();
  var es=F[fam({})][0].widthOfTextAtSize(' ',z0);
  function solta(fim){if(ln.w.length){ln.fim=fim;ln.L=n1?L1:L;ln.es=es;ls.push(ln);n1=0}ln={w:[],l:0}}
  ws.forEach(function(w){if(w.br){solta(1);return}var M=n1?L1:L;
   while(w.l>M&&w.p.length===1&&w.p[0].x.length>1){if(ln.w.length)solta(0);var a=w.p[0],k=a.x.length;while(k>1&&lgT(a.f,a.x.slice(0,k),a.z)>(n1?L1:L))k--;var b=Object.assign({},a,{x:a.x.slice(0,k)});b.l=larg(b);ln.w.push({p:[b],l:b.l});ln.l=b.l;solta(1);a.x=a.x.slice(k);a.l=larg(a);w.l=a.l;M=L}
   if(ln.w.length&&ln.l+es+w.l>M)solta(0);ln.l+=(ln.w.length?es:0)+w.l;ln.w.push(w)});solta(1);return ls}
 function poe(ln,x,y,al,z0,pg){var sb=ln.L-ln.l,g=al==='j'&&!ln.fim&&ln.w.length>1?sb/(ln.w.length-1):0,q=x+(al==='c'?sb/2:al==='r'?sb:0);
  ln.w.forEach(function(w,i){var x0=q;w.p.forEach(function(a){pg.o.push({x:q,y:y-a.su*z0*.32,a:a,l:a.l,by:y});q+=a.l});if(i<ln.w.length-1){var A=w.p[w.p.length-1],B=ln.w[i+1].p[0];if((A.s.mt&&A.s.mt===B.s.mt)||(A.s.u&&B.s.u)||(A.s.a&&A.s.a===B.s.a))pg.o.push({x:q,y:y,a:Object.assign({},A,{x:''}),l:ln.es+g,by:y});q+=ln.es+g}})}
 /* a nota começa pelo número, e as linhas seguintes ficam abaixo da primeira letra */
 function linNota(n){var rc=[0,7,10.500,14][String(n[0]).length]||14,l=linhas([{x:n[1],s:{}}],10,LW-ME-MD-rc,LW-ME-MD-rc);l.forEach(function(q){q.rc=rc});l[0].nu=String(n[0]);return l}
 function escreve(r,o,id){var L=LW-ME-MD-(o.x||0)-(o.w!=null?LW-ME-MD-(o.x||0)-o.w:0),ls=linhas(r,o.z,L,L-(o.in||0),o.b),A=o.z*o.lh*ES;if(p.y>MT&&!o.nt)p.y+=o.an||0;
  ls.forEach(function(ln,i){var ns=[];ln.w.forEach(function(w){(w.nt||[]).forEach(function(n){ns=ns.concat(linNota(n))})});var nh=ns.length*10*ES+(ns.length&&!p.n.length?12:0),pre=o.jun&&!i?A*(1+Math.min(ls.length-1,1))+30:A;if(p.y+pre+nh+p.nh>LH-MB&&p.y>MT)nova(),nh=ns.length*10*ES+(ns.length?12:0);
   if(id!=null)p.bl[id]=1;poe(ln,ME+(o.x||0)+(i?0:o.in||0),p.y+A-o.z*o.lh*ES*.28,o.al,o.z,p);if(o.mk&&!i){var a={x:o.mk,f:F.t[0],z:o.z,s:{},su:0};p.o.push({x:ME+o.x-16,y:p.y+A-o.z*o.lh*ES*.28,a:a,l:larg(a),by:p.y+A})}p.y+=A;p.n=p.n.concat(ns);p.nh+=nh});p.y+=o.de||0}
 function tabela(b,id){var n=Math.max.apply(0,b.l.map(function(l){return l.length})),L=(LW-ME-MD)/n,ln=function(y,g,c){p.o.push({r:1,x:ME,y:y,w:LW-ME-MD,g:g,c:c||'000000'})},pr1=1;
  b.l.forEach(function(l){var cs=l.map(function(c){return linhas(c.r,10,L-9,L-9,c.h)}),H=Math.max.apply(0,cs.map(function(c){return c.length}).concat(1))*10*ES+6;if(p.y+H+p.nh>LH-MB&&p.y>MT){ln(p.y,1);nova();pr1=1}if(pr1)ln(p.y,1);p.bl[id]=1;cs.forEach(function(c,i){c.forEach(function(q,j){poe(q,ME+i*L+4.500,p.y+3+(j+1)*10*ES-2.800,l[i].al||'l',10,p)})});p.y+=H;ln(p.y,l.every(function(c){return c.h})?.75:.25,l.every(function(c){return c.h})?'000000':'A6A6A6');pr1=0});ln(p.y,1);p.y+=14}
 nova();if(cp){var cz=function(s,b){escreve(runs(s.toUpperCase(),b),{z:12,lh:1.5,al:'c'})};cp[0].forEach(function(s){cz(s)});p.y+=90;cz(cp[1]);p.y+=150;cz(ti,1);p.y=LH-MB-cp[2].length*21-4;cp[2].forEach(function(s){cz(s)});p.capa=1;nova()}
 var tf=fm.f1&&fm.f1[0]&&!cp;if(tf){escreve([{x:fm.f1[0].toUpperCase(),s:{}}],{b:1,z:fm.fz,lh:fm.lh,al:'c'});if(fm.f1[1])escreve([{x:fm.f1[1],s:{}}],{z:fm.fz,lh:fm.lh,al:'c'})}
 caps.forEach(function(c,i){var id=i+':t',cb=function(s){return{b:1,z:fm.fz,lh:fm.lh,al:c.c?'c':'l',jun:1,de:18,an:s?18:0}},seg=c.n>1||fm.pn===0||tf&&!i;if(!seg&&(p.y>MT||p.o.length))nova();if(c.t)escreve([{x:c.n>1?c.t:c.t.toUpperCase(),s:{}}],cb(seg),id);var cn=0;
  modelo(c).forEach(function(b,j){var id=i+':'+j;if(b.k!=='li')cn=0;if(b.k==='tb'){tabela(b,id);return}var rc=(b.rc||0)*18,z=fm.fz,o;
   if(b.leg)o={z:10,lh:1,al:'c',an:6,de:4,jun:1};else if(b.k==='h4')o={b:1,z:z,lh:fm.lh,al:'l',an:12,de:12,jun:1};
   else if(b.k==='blockquote')o={x:113.39+rc,z:10,lh:1,al:'j',an:12,de:12};else if(b.k==='li'){cn++;o={x:53+rc,z:z,lh:fm.lh,al:fm.al,mk:b.ls==='ul'?'\u2022':b.ls==='al'?String.fromCharCode(96+cn)+')':cn+'.'}}
   else if(c.r)o={z:z,lh:1,al:'l',de:12};else o={x:rc,z:z,lh:fm.lh,al:fm.al,in:fm.in==0?0:35.45};
   if(b.al)o.al=b.al;if(b.lh)o.lh=b.lh;if(b.in!=null&&b.in!==''&&b.k!=='li')o.in=b.in==1?35.45:0;if(b.es!=null&&b.es!=='')o.de=b.es==1?12:0;escreve(b.r,o,id)})});
 if(ps.length>1&&!p.o.length)ps.pop();return ps}
function cor(K,x){x=parseInt(x,16);return K.rgb((x>>16)/255,(x>>8&255)/255,(x&255)/255)}
function fontes(K,doc){var S=K.StandardFonts,l={t:['TimesRoman','TimesRomanBold','TimesRomanItalic','TimesRomanBoldItalic'],h:['Helvetica','HelveticaBold','HelveticaOblique','HelveticaBoldOblique'],c:['Courier','CourierBold','CourierOblique','CourierBoldOblique']};return Promise.all(Object.keys(l).map(function(k){return Promise.all(l[k].map(function(n){return doc.embedFont(S[n])}))})).then(function(r){return{t:r[0],h:r[1],c:r[2]}})}
function prepara(o,caps){return lib().then(function(K){return K.PDFDocument.create().then(function(doc){return fontes(K,doc).then(function(F){return{K:K,doc:doc,F:F,ps:pagina(caps,o.capa,o.titulo||'',o.fm,F)}})})})}
function pdf(P,o,quais){var K=P.K,doc=P.doc,pt=cor(K,'000000');P.ps.forEach(function(p,i){if(quais&&quais.indexOf(i+1)<0)return;var g=doc.addPage([LW,LH]);
  p.o.forEach(function(q){if(q.r)return;if(q.a.s.mt&&MA[q.a.s.mt])g.drawRectangle({x:q.x,y:LH-q.by-q.a.z*.25,width:q.l+.2,height:q.a.z*1.1,color:cor(K,MA[q.a.s.mt])})});
  p.o.forEach(function(q){if(q.r){g.drawLine({start:{x:q.x,y:LH-q.y},end:{x:q.x+q.w,y:LH-q.y},thickness:q.g,color:cor(K,q.c)});return}var s=q.a.s,c=s.a?cor(K,'1D3F82'):CO[s.co]?cor(K,CO[s.co]):pt;if(q.a.x)g.drawText(q.a.x,{x:q.x,y:LH-q.y,size:q.a.z,font:q.a.f,color:c});if(s.u||s.a)g.drawLine({start:{x:q.x,y:LH-q.y-1.600},end:{x:q.x+q.l,y:LH-q.y-1.600},thickness:.6,color:c});if(s.s)g.drawLine({start:{x:q.x,y:LH-q.y+q.a.z*.28},end:{x:q.x+q.l,y:LH-q.y+q.a.z*.28},thickness:.6,color:c});
   if(s.a&&/^https?:/.test(s.a)){var n=doc.context.register(doc.context.obj({Type:'Annot',Subtype:'Link',Rect:[q.x,LH-q.y-2,q.x+q.l,LH-q.y+q.a.z],Border:[0,0,0],A:{Type:'Action',S:'URI',URI:K.PDFString.of(encodeURI(decodeURI(s.a)))}}));g.node.addAnnot(n)}});
  if(p.n.length){var y=LH-MB-p.n.length*10*ES;g.drawLine({start:{x:ME,y:LH-y+4},end:{x:ME+142,y:LH-y+4},thickness:.5,color:pt});p.n.forEach(function(ln,j){var x=ME+(ln.rc||0),yy=LH-(y+(j+1)*10*ES-2.500),sb=ln.fim?0:(ln.L-ln.l)/Math.max(1,ln.w.length-1);if(ln.nu)g.drawText(ln.nu,{x:ME,y:yy+3,size:6.600,font:P.F.t[0],color:pt});ln.w.forEach(function(w){w.p.forEach(function(a){g.drawText(a.x,{x:x,y:LH-(y+(j+1)*10*ES-2.500)+(a.su?3:0),size:a.z,font:a.f,color:pt});x+=a.l});x+=ln.es+sb})})}
  if(!p.capa){var s=String(i+1);g.drawText(s,{x:LW-MD-P.F.t[0].widthOfTextAtSize(s,10),y:LH-MD,size:10,font:P.F.t[0],color:pt})}});
 doc.setTitle(o.nome);doc.setLanguage('pt-BR');return doc.save().then(function(b){return new Blob([b],{type:'application/pdf'})})}
function txt(caps){return caps.map(function(c){return (c.t?c.t+'\n\n':'')+modelo(c).map(function(b){var f=function(r){return r.map(function(q){return q.br?'\n':q.nt!=null?' ('+q.nt+')':q.x||''}).join('')};return b.k==='tb'?b.l.map(function(l){return l.map(function(q){return f(q.r)}).join(' | ')}).join('\n'):(b.k==='li'?'• ':b.k==='blockquote'?'    ':'')+f(b.r)}).join('\n\n')}).join('\n\n\n')}
/* "1-3, 7" vira [1,2,3,7]; o que passa do fim é ignorado */
function intervalo(s,n){var o=[],ruim=0;String(s||'').split(/[,;\s]+/).filter(Boolean).forEach(function(q){var m=/^(\d+)(?:[-–](\d+)?)?$/.exec(q);if(!m){ruim=1;return}var a=+m[1],b=/[-–]/.test(q)?(m[2]?+m[2]:n):a;if(b<a){var z=a;a=b;b=z}for(var i=Math.max(1,a);i<=Math.min(n,b);i++)if(o.indexOf(i)<0)o.push(i)});return ruim?null:o.sort(function(a,b){return a-b})}

/* título de parte em caixa normal na janela; no arquivo, segue como a ABNT pede */
function nomeC(t){return t===t.toUpperCase()?t.toLowerCase().replace(/[a-zà-ú]/,function(c){return c.toUpperCase()}):t}
/* ---------- janela ---------- */
var D=null,FT=[['pdf','PDF'],['docx','Word'],['txt','Texto']];
function pega(k,v){try{return localStorage.getItem('tcc-bx')||v}catch(e){return v}}
function capsDe(o){if(typeof o.caps0!=='function')return o.caps;var v={};(o.op||[]).forEach(function(q){v[q[0]]=q[2]});return o.caps=o.caps0(v)}
function conta(){var eu=D;eu.n=0;eu.P=null;prepara(eu.o,eu.cs).then(function(P){if(D!==eu)return;eu.P=P;eu.n=P.ps.length;if(!eu.mx)eu.ate=String(eu.n);pinta()}).catch(function(){if(D!==eu)return;eu.semP=1;pinta()})}
function abrir(o){fecha();if(typeof o.caps==='function'){o.caps0=o.caps;capsDe(o)}if(o.folha1)o.fm=Object.assign({},o.fm,{f1:o.folha1});var cs=o.caps.map(function(c,i){return Object.assign({i:i},c)}),mu=cs.length>1;if(o.atualP!=null)o.atual=Math.max(0,cs.findIndex(function(c){return c.pi===o.atualP}));D={o:o,cs:cs,f:pega('f','pdf'),q:o.so!=null?'uma':'tudo',at:o.so!=null?o.so:o.atual||0,de:'1',ate:'',n:0};if(!/^(pdf|docx|txt)$/.test(D.f))D.f='pdf';
 var x=D.x=document.createElement('dialog');x.id='tb-dl';x.className='tz wx tb-dl';x.setAttribute('aria-labelledby','tb-ti');x.addEventListener('click',clique);x.addEventListener('input',function(e){e.stopPropagation();var n=e.target;if(n.name==='de'||n.name==='ate'){var v=n.value.replace(/\D/g,'').slice(0,4);if(v!==n.value)n.value=v;D[n.name]=v;D.mx=1;paginas();resumo()}});x.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Enter'&&/^(de|ate)$/.test(e.target.name)){e.preventDefault();vai()}});x.addEventListener('focusin',function(e){if(/^(de|ate)$/.test(e.target.name)){paginas();resumo();e.target.select()}});x.addEventListener('close',function(){if(D&&D.x===x)D=null;x.remove()});
 document.body.appendChild(x);pinta();if(x.showModal)x.showModal();else x.setAttribute('open','');
 conta()}
function fecha(){if(D){var x=D.x;D=null;if(x.close)try{x.close()}catch(e){}x.remove()}}
function op(v,t1,s){return '<button type="button" class="tb-op" role="radio" data-b="q" data-v="'+v+'" aria-checked="'+(D.q===v)+'"><i></i><b>'+t1+'</b><span>'+s+'</span></button>'}
/* ao entrar em um dos dois campos, a opção Páginas já fica marcada */
function paginas(){if(D.q==='pag')return;D.q='pag';D.x.querySelectorAll('[data-b=q]').forEach(function(b){b.setAttribute('aria-checked',b.dataset.v==='pag')})}
function pinta(){var o=D.o,cs=D.cs,a=document.activeElement,fo=D.x.contains(a)&&/^(de|ate)$/.test(a.name)?a.name:'';
 D.x.innerHTML='<div class="tb-cx"><header><h2 id="tb-ti">'+h(o.rot||'Baixar o texto')+'</h2><button type="button" class="tb-x" data-b="x" aria-label="Fechar" title="Fechar">'+W.i('x')+'</button></header><h3>Formato</h3><div class="tb-ft" role="radiogroup" aria-label="Formato">'+FT.map(function(f){return '<button type="button" role="radio" data-b="f" data-v="'+f[0]+'" aria-checked="'+(D.f===f[0])+'"><b>'+f[1]+'</b></button>'}).join('')+'</div><h3>O que levar</h3><div class="tb-qs" role="radiogroup" aria-label="O que levar">'+
  (o.so!=null?op('uma','Só esta parte',h(nomeC(cs[D.at].t))):'')+op('tudo','Tudo',D.n?D.n===1?'1 página':D.n+' páginas':D.semP?'':'Contando as páginas')+
  (D.semP?'':'<div class="tb-iv">'+op('pag','Páginas','')+'<label>de<input name="de" value="'+h(D.de)+'" inputmode="numeric" autocomplete="off" aria-label="Da página"></label><label>a<input name="ate" value="'+h(D.ate)+'" inputmode="numeric" autocomplete="off" aria-label="Até a página"></label></div>')+
  '</div>'+((o.op||[]).length?'<h3>Ajustes</h3><ul class="tb-pt k-aj">'+o.op.map(function(q,i){return '<li><button type="button" role="checkbox" data-b="a" data-v="'+i+'" aria-checked="'+!!q[2]+'"><i>'+W.i('ck')+'</i><span>'+h(q[1])+'</span></button></li>'}).join('')+'</ul>':'')+'<footer><p role="status"></p><button type="button" class="wx-bt wx-p" data-b="ok">'+W.i('baixar')+'<span>Baixar</span></button></footer></div>';
 var n=(fo||D.foca)&&D.x.querySelector('[name='+(fo||'de')+']');if(n)n.focus();D.foca=0;resumo()}
function resumo(m){var p=D.x.querySelector('footer p'),b=D.x.querySelector('[data-b=ok]'),s='',ok=1;
 if(D.q==='pag'){var a=+D.de,z=+(D.ate||D.de);if(!a){s='Escreva a primeira página.';ok=0}else if(D.n&&Math.max(a,z)>D.n){s='O texto vai até a página '+D.n+'.';ok=0}else if(z<a){s='A última página vem depois da primeira.';ok=0}else{D.pg=a===z?String(a):a+'-'+z;s=a===z?'Página '+a:(z-a+1)+' páginas'}if(!D.n)ok=0}
 p.textContent=m||s;b.disabled=!ok}
function clique(e){if(e.target===D.x){fecha();return}var b=e.target.closest('[data-b]');if(!b)return;e.stopPropagation();var k=b.dataset.b,v=b.dataset.v;
 if(k==='x')fecha();else if(k==='f'){D.f=v;try{localStorage.setItem('tcc-bx',v)}catch(x){}pinta()}else if(k==='q'){D.q=v;D.foca=v==='pag';pinta()}else if(k==='a'){var q0=D.o.op[+v];q0[2]=q0[2]?0:1;D.cs=capsDe(D.o).map(function(c,i){return Object.assign({i:i},c)});if(D.at>=D.cs.length)D.at=0;pinta();var n0=D.x.querySelector('[data-b=a][data-v="'+v+'"]');if(n0)n0.focus({preventScroll:true});conta()}else if(k==='ok')vai();if(D&&(k==='f'||k==='q')){var z=D.x.querySelector('[data-b='+k+'][data-v="'+v+'"]');if(z&&v!=='pag')z.focus({preventScroll:true})}}
function vai(){var b=D.x.querySelector('[data-b=ok]');if(b.disabled)return;var o=D.o,eu=D,cs=D.cs,q=D.q,pg=null,cp=o.capa;
 var fm=o.fm;if(q==='uma'){cs=[cs[D.at]];cp=null}if(q==='uma')fm=Object.assign({},fm,{f1:null});
 if(q==='pag'){pg=intervalo(D.pg,D.n);if(D.f!=='pdf'){var bl={};pg.forEach(function(n){Object.assign(bl,eu.P.ps[n-1].bl)});if(!eu.P.ps[pg[0]-1].capa)cp=null;cs=cs.map(function(c){return Object.assign({},c,{t:bl[c.i+':t']?c.t:'',m:modelo(c).filter(function(_,j){return bl[c.i+':'+j]})})}).filter(function(c){return c.t||c.m.length})}}
 var nm=((q==='uma'?nomeC(cs[0].t):o.nome)+(q==='pag'?', página'+(pg.length>1?'s ':' ')+D.pg.replace(/\s+/g,'').replace(/,/g,' e '):'')).replace(/[\\/:*?"<>|]+/g,' ').slice(0,110);
 b.disabled=true;resumo('Preparando o arquivo');b.disabled=true;
 var r=D.f==='txt'?Promise.resolve(new Blob(['\uFEFF'+(fm&&fm.f1&&fm.f1[0]?fm.f1.filter(Boolean).join('\n')+'\n\n\n':'')+txt(cs)],{type:'text/plain;charset=utf-8'})):D.f==='docx'?Promise.resolve().then(function(){return window.TCC_WORD.gera(cs,cp,o.titulo||'',fm)}):prepara({capa:cp,titulo:o.titulo,fm:fm},cs).then(function(P){return pdf(P,{nome:nm},pg)}),f=D.f;
 r.then(function(bb){return window.TCC_LEITOR.guarda(nm+'.'+f,bb)}).then(function(){if(D===eu)fecha();window.TCC.toast({pdf:'PDF baixado.',docx:'Word baixado.',txt:'Texto baixado.'}[f])}).catch(function(e){if(D!==eu)return;b.disabled=false;resumo(/declin|cancel|denied/i.test(e&&(e.code||e.message)||'')?'':e&&e.message==='rede'?'Sem internet para montar o PDF. Tente de novo.':'Não consegui baixar agora. Tente de novo.')})}
window.TCC_BAIXAR={abrir:abrir,fecha:fecha,intervalo:intervalo,prepara:prepara,pdf:pdf};
})();
