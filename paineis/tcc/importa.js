/* Lê um arquivo do Word ou um PDF e devolve o texto em partes e tópicos, já sem capa, sumário, cabeçalho e número de página.
   Não usa biblioteca para o Word: o navegador abre o arquivo sozinho. Para o PDF, usa o mesmo motor do leitor. */
(function(){
"use strict";
var T=window.TCC,norm=T.norm;
var FIXAS=/^(introducao|consideracoes finais|conclusao|conclusoes|consideracoes conclusivas|referencias( bibliograficas| normativas| normativas e documentais)?|bibliografia|resumo|abstract|resumen|glossario|apendices?( [a-z0-9]+)?|anexos?( [a-z0-9]+)?|notas finais|metodologia|cronograma|justificativa|objetivos|hipoteses|problema( de pesquisa)?|tema e delimitacao|referencial teorico|resultados( e discussao)?|discussao|desenvolvimento)$/;
var FORA=/^(sumario|lista de (ilustracoes|figuras|tabelas|quadros|siglas|abreviaturas|abreviaturas e siglas|simbolos)|agradecimentos|dedicatoria|epigrafe|folha de aprovacao|ficha catalografica|errata)$/;
var NUMT=/^(\d{1,2}(?:\.\d{1,2}){0,4})\.?(?:\s*[\u2013\u2014-])?\s+(?=\S)/;
function limpaT(s){return String(s||'').replace(/[\s\u00a0]+/g,' ').trim()}
function nT(s){return norm(limpaT(s).replace(NUMT,'')).replace(/[.:;]+$/,'').trim()}
function txt(r){return r.map(function(q){return q.br?' ':q.x||''}).join('')}
function poeR(r,x,s){if(!x)return;var u=r[r.length-1];s=s||{};if(u&&u.x!=null&&['b','i','u','s','v'].every(function(k){return(u.s[k]||'')===(s[k]||'')}))u.x+=x;else r.push({x:x,s:Object.assign({},s)})}
function apara(r){r=r.filter(function(q){return q.br||q.nt!=null||q.x});while(r.length&&(r[0].br||r[0].x!=null&&!r[0].x.trim()))r.shift();while(r.length&&(r[r.length-1].br||r[r.length-1].x!=null&&!r[r.length-1].x.trim()))r.pop();if(r[0]&&r[0].x)r[0].x=r[0].x.replace(/^\s+/,'');var u=r[r.length-1];if(u&&u.x)u.x=u.x.replace(/\s+$/,'');return r}

/* ---------- Word ---------- */
function infla(u){if(!window.DecompressionStream)return Promise.reject(new Error('Este navegador não abre arquivos do Word. Atualize o navegador ou suba em PDF.'));return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(function(b){return new Uint8Array(b)})}
function abreZip(u){var d=new DataView(u.buffer,u.byteOffset,u.byteLength),i=u.length-22,o={};while(i>=0&&d.getUint32(i,true)!==0x06054b50)i--;if(i<0)throw new Error('Este arquivo do Word está incompleto. Abra no Word ou no Google Docs, salve de novo em .docx e suba.');
 var n=d.getUint16(i+10,true),p=d.getUint32(i+16,true),td=new TextDecoder();for(var k=0;k<n&&d.getUint32(p,true)===0x02014b50;k++){var nl=d.getUint16(p+28,true),xl=d.getUint16(p+30,true),cl=d.getUint16(p+32,true);o[td.decode(u.subarray(p+46,p+46+nl)).replace(/^\//,'')]={m:d.getUint16(p+10,true),c:d.getUint32(p+20,true),p:d.getUint32(p+42,true)};p+=46+nl+xl+cl}
 return function(nome){var e=o[nome];if(!e)return Promise.resolve(null);var q=e.p+30+d.getUint16(e.p+26,true)+d.getUint16(e.p+28,true),x=u.subarray(q,q+e.c);return(e.m===8?infla(x):Promise.resolve(x)).then(function(b){return new DOMParser().parseFromString(td.decode(b),'application/xml')})}}
var WN='http://schemas.openxmlformats.org/wordprocessingml/2006/main',WS='http://purl.oclc.org/ooxml/wordprocessingml/main';
function eW(n){return n.nodeType===1&&(n.namespaceURI===WN||n.namespaceURI===WS)}
function fi(n,k){if(!n)return null;for(var c=n.firstElementChild;c;c=c.nextElementSibling)if(eW(c)&&c.localName===k)return c;return null}
function fis(n,k){var o=[];if(n)for(var c=n.firstElementChild;c;c=c.nextElementSibling)if(eW(c)&&c.localName===k)o.push(c);return o}
function at(n,k){if(!n)return null;var v=n.getAttributeNS(WN,k);return v==null||v===''?n.getAttributeNS(WS,k)||n.getAttribute('w:'+k):v}
function liga(n){if(!n)return null;var v=at(n,'val');return !(v==='0'||v==='false'||v==='none'||v==='off')}
function todos(n,k){return n?Array.from(n.getElementsByTagNameNS('*',k)):[]}
function lePr(rp){var o={};if(!rp)return o;[['b','b'],['i','i'],['caps','c'],['strike','s'],['vanish','h']].forEach(function(x){var v=liga(fi(rp,x[0]));if(v!=null)o[x[1]]=v});var u=fi(rp,'u');if(u)o.u=at(u,'val')!=='none';var v=fi(rp,'vertAlign');if(v)o.v={superscript:'p',subscript:'b'}[at(v,'val')]||'';var z=fi(rp,'sz');if(z)o.z=+at(z,'val')/2;return o}
function lePp(pp){var o={};if(!pp)return o;var x=fi(pp,'outlineLvl');if(x)o.ol=+at(x,'val');x=fi(pp,'jc');if(x)o.jc=at(x,'val');x=fi(pp,'ind');if(x){var l=at(x,'left')||at(x,'start');if(l!=null)o.l=+l;var f=at(x,'firstLine');if(f!=null)o.f=+f}x=fi(pp,'numPr');if(x){var i=fi(x,'numId'),v=fi(x,'ilvl');if(i)o.nu=at(i,'val');if(v)o.nl=+at(v,'val')}return o}
function docx(u){var z;try{z=abreZip(u)}catch(e){return Promise.reject(e)}
 return Promise.all(['word/document.xml','word/styles.xml','word/numbering.xml','word/footnotes.xml','word/comments.xml','word/endnotes.xml'].map(z)).then(function(a){var doc=a[0];if(!doc)throw new Error('Não encontrei o texto neste arquivo. Salve de novo em .docx e suba.');
  var E={},DP={p:{},r:{}},st=a[1]&&a[1].documentElement;if(st){var dd=fi(st,'docDefaults');DP.r=lePr(fi(fi(dd,'rPrDefault'),'rPr'));DP.p=lePp(fi(fi(dd,'pPrDefault'),'pPr'));fis(st,'style').forEach(function(s){E[at(s,'styleId')]={n:norm(at(fi(s,'name'),'val')||''),de:at(fi(s,'basedOn'),'val'),p:lePp(fi(s,'pPr')),r:lePr(fi(s,'rPr')),t:at(s,'type'),df:at(s,'default')}})}
  var padrao=Object.keys(E).find(function(k){return E[k].t==='paragraph'&&E[k].df==='1'});
  function est(id,v){var e=E[id];v=v||0;if(!e||v>12)return{p:Object.assign({},DP.p),r:Object.assign({},DP.r),n:[]};var b=est(e.de,v+1);return{p:Object.assign(b.p,e.p),r:Object.assign(b.r,e.r),n:[e.n].concat(b.n)}}
  var CE={};function estC(id){return CE[id]||(CE[id]=est(id))}
  /* listas */
  var AB={},NU={},nm=a[2]&&a[2].documentElement;if(nm){fis(nm,'abstractNum').forEach(function(x){var o={};fis(x,'lvl').forEach(function(l){o[at(l,'ilvl')]=at(fi(l,'numFmt'),'val')});AB[at(x,'abstractNumId')]=o});fis(nm,'num').forEach(function(x){NU[at(x,'numId')]=AB[at(fi(x,'abstractNumId'),'val')]||{}})}
  var NO={};function notas(d,k,pre){if(d)fis(d.documentElement,k).forEach(function(x){if(at(x,'type')&&at(x,'type')!=='normal')return;NO[pre+at(x,'id')]=limpaT(todos(x,'p').map(function(p){return todos(p,'t').map(function(t1){return t1.textContent}).join('')}).join(' '))})}notas(a[3],'footnote','f');notas(a[5],'endnote','e');
  var CO={};if(a[4])fis(a[4].documentElement,'comment').forEach(function(x){CO[at(x,'id')]={t:todos(x,'p').map(function(p){return todos(p,'t').map(function(t1){return t1.textContent}).join('')}).join('\n').trim(),x:''}});
  var ab={},img=0;
  function runs(p,base,o){o=o||{r:[],c:[]};function solta(x,s){poeR(o.r,x,s);Object.keys(ab).forEach(function(i){if(CO[i])CO[i].x+=x})}
   (function anda(n){for(var c=n.firstElementChild;c;c=c.nextElementSibling){if(!eW(c)){if(/^(AlternateContent)$/.test(c.localName))img++;continue}var k=c.localName;
    if(k==='r'){var rp=fi(c,'rPr'),es=rp&&at(fi(rp,'rStyle'),'val'),s=Object.assign({},base,es?E[es]&&E[es].r:{},lePr(rp));if(s.h)continue;var q={};if(s.b)q.b=1;if(s.i)q.i=1;if(s.u)q.u=1;if(s.s)q.s=1;if(s.v)q.v=s.v;if(s.z>(o.z||0))o.z=s.z;
     for(var d=c.firstElementChild;d;d=d.nextElementSibling){var t1=d.localName;if(t1==='t'){var x=d.textContent;solta(s.c?x.toLocaleUpperCase('pt-BR'):x,q)}else if(t1==='tab')solta(' ',q);else if(t1==='noBreakHyphen')solta('-',q);else if(t1==='br'){if(!at(d,'type')||at(d,'type')==='textWrapping')o.r.push({br:1});else o.pb=1}else if(t1==='lastRenderedPageBreak'){}else if(t1==='footnoteReference'||t1==='endnoteReference'){var nt=NO[(t1[0])+at(d,'id')];if(nt)o.r.push({nt:nt})}else if(t1==='drawing'||t1==='pict')img++;else if(t1==='commentReference'){var ci=at(d,'id');if(CO[ci])o.c.push(ci)}}}
    else if(k==='commentRangeStart')ab[at(c,'id')]=1;else if(k==='commentRangeEnd')delete ab[at(c,'id')];
    else if(!/^(del|moveFrom|pPr|rPr)$/.test(k))anda(c)}})(p);return o}
  var out=[];
  function par(p){var pp=fi(p,'pPr'),sid=at(fi(pp,'pStyle'),'val')||padrao,e=estC(sid),l=Object.assign({},e.p,lePp(pp)),n=e.n.join('|');if(/(^|\|)(toc \d|toc heading|sumario ?\d?|table of figures)/.test(n))return null;
   var o=runs(p,e.r),r=apara(o.r),x=limpaT(txt(r));if(!r.length)return{v:1,c:o.c};
   var lv=0;if(l.ol!=null&&l.ol<9)lv=l.ol+1;else{var m=/(?:^|\|)(?:heading|titulo) (\d)/.exec(n);if(m)lv=+m[1]}
   var f=NU[l.nu]&&l.nu!=='0'?NU[l.nu][l.nl||0]||'bullet':'',tb=r.filter(function(q){return q.x&&q.x.trim()}),neg=tb.length&&tb.every(function(q){return q.s.b});
   return{r:r,x:x,lv:lv,nu:f&&f!=='none'?f:'',nl:l.nl||0,ce:l.jc==='center',re:(l.l||0)>=1700&&!f,z:o.z||DP.r.z||0,b:neg,c:o.c,ti:/(^|\|)title(\||$)/.test(n)}}
  function corpo(b){for(var c=b.firstElementChild;c;c=c.nextElementSibling){if(!eW(c))continue;var k=c.localName;
    if(k==='p'){var q=par(c);if(q)out.push(q)}else if(k==='tbl')out.push({tb:fis(c,'tr').map(function(tr){return fis(tr,'tc').map(function(tc){var r=[],ps=[];fis(tc,'p').forEach(function(p){var q=par(p);if(q&&q.r){if(r.length)r.push({br:1});r=r.concat(q.r)}if(q&&q.c)ps=ps.concat(q.c)});fis(tc,'tbl').forEach(function(t2){r.push({br:1});poeR(r,limpaT(t2.textContent),{})});return{h:0,r:r}})})});
    else if(k==='sdt'){var g=at(todos(fi(c,'sdtPr'),'docPartGallery')[0],'val')||'';if(!/table of contents/i.test(g))corpo(fi(c,'sdtContent')||c)}
    else if(/^(ins|customXml|smartTag|moveTo)$/.test(k))corpo(c)}}
  corpo(fi(doc.documentElement,'body'));return{l:out,co:CO,img:img}})}

/* ---------- PDF ---------- */
function motor(){if(window.TCC_LEITOR&&window.TCC_LEITOR.abrePdf)return Promise.resolve(window.TCC_LEITOR.abrePdf);var b='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/';return new Promise(function(ok,no){if(window.pdfjsLib)return ok();var s=document.createElement('script');s.src=b+'pdf.min.js';s.onload=ok;s.onerror=function(){no(new Error('O leitor de PDF não carregou agora. Confira a internet e tente de novo.'))};document.head.appendChild(s)}).then(function(){window.pdfjsLib.GlobalWorkerOptions.workerSrc=b+'pdf.worker.min.js';return function(u){return window.pdfjsLib.getDocument({data:u.slice(0)}).promise}})}
function moda(l,p){var o={},m=null;l.forEach(function(x){var k=x[0];o[k]=(o[k]||0)+(x[1]||1);if(m==null||o[k]>o[m])m=k});return m==null?p:+m}
function falaP(e){var n=(e&&e.name)||'',m=(e&&e.message)||'';if(n==='PasswordException'||/password/i.test(m))return new Error('Este PDF pede senha. Salve uma cópia sem senha e suba de novo.');if(/PDF|Format|Unknown|Response/.test(n)||/invalid|structure|xref|stream|corrupt/i.test(m))return new Error('Este PDF está incompleto ou danificado. Baixe ou salve o arquivo de novo e suba outra vez.');return e}
function pdf(u,av){return pdf0(u,av).catch(function(e){throw falaP(e)})}
function pdf0(u,av){return motor().then(function(ab){return ab(u)}).then(function(d){var P=[],i=1;
 function pag(){if(i>d.numPages)return P;return d.getPage(i).then(function(p){var v=p.getViewport({scale:1});return Promise.all([p.getTextContent(),p.getOperatorList()]).then(function(a){var fo={},its=[];
  a[0].items.forEach(function(q){if(q.str==null||!q.str&&!q.width)return;var f=fo[q.fontName];if(!f){var n='';try{n=(p.commonObjs.get(q.fontName)||{}).name||''}catch(e){}f=fo[q.fontName]={b:/bold|black|heavy|-?bd\b|semibold|demi/i.test(n),i:/ital|obliq/i.test(n)}}
   var m=q.transform,z=Math.hypot(m[2],m[3])||Math.abs(m[0]);if(Math.abs(m[1])>Math.abs(m[0]))return;var c=window.pdfjsLib.Util.transform(v.transform,m);its.push({x:c[4],y:c[5],w:q.width,z:Math.round(z*2)/2,t:q.str,b:f.b,i:f.i})});
  var G=grades(a[1],v);P.push(paginaP(v,its,G));if(av)av(i,d.numPages);i++;p.cleanup();return pag()})})}
 return Promise.resolve(pag()).then(function(P){try{d.destroy()}catch(e){}return junta(P)})})}
/* os fios da página: dizem onde há quadro e onde começa cada linha e cada coluna */
function grades(ol,v){var O=window.pdfjsLib.OPS,U=window.pdfjsLib.Util,m=[1,0,0,1,0,0],pi=[],H=[],VV=[],PE=[],PI=[O.stroke,O.closeStroke,O.fill,O.eoFill,O.fillStroke,O.eoFillStroke,O.closeFillStroke,O.closeEOFillStroke];
 function seg(x,y,x2,y2){var a=U.applyTransform([x,y],m),b=U.applyTransform([x2,y2],m);a=U.applyTransform(a,v.transform);b=U.applyTransform(b,v.transform);var l=Math.min(a[0],b[0]),r=Math.max(a[0],b[0]),t1=Math.min(a[1],b[1]),d=Math.max(a[1],b[1]);if(d-t1<2.5&&r-l>14)PE.push([0,{y:(t1+d)/2,a:l,b:r}]);else if(r-l<2.5&&d-t1>7)PE.push([1,{x:(l+r)/2,a:t1,b:d}])}
 ol.fnArray.forEach(function(f,i){var g=ol.argsArray[i];if(PI.indexOf(f)>=0){PE.forEach(function(x){(x[0]?VV:H).push(x[1])});PE=[]}else if(f===O.endPath)PE=[];else if(f===O.save)pi.push(m.slice());else if(f===O.restore)m=pi.pop()||m;else if(f===O.transform)m=U.transform(m,g);else if(f===O.paintFormXObjectBegin){pi.push(m.slice());if(g&&g[0])m=U.transform(m,g[0])}else if(f===O.paintFormXObjectEnd)m=pi.pop()||m;
  else if(f===O.constructPath){var c=g[1],k=0,px=0,py=0,ix=0,iy=0;g[0].forEach(function(o){if(o===O.rectangle){var x=c[k],y=c[k+1],w=c[k+2],h1=c[k+3];k+=4;if(Math.abs(h1)<2.5||Math.abs(w)<2.5)seg(x,y,x+w,y+h1);else{seg(x,y,x+w,y);seg(x,y+h1,x+w,y+h1);seg(x,y,x,y+h1);seg(x+w,y,x+w,y+h1)}}else if(o===O.moveTo){ix=px=c[k++];iy=py=c[k++]}else if(o===O.lineTo){seg(px,py,c[k],c[k+1]);px=c[k++];py=c[k++]}else if(o===O.curveTo)k+=6;else if(o===O.curveTo2||o===O.curveTo3)k+=4;else if(o===O.closePath)seg(px,py,ix,iy)})}});
 /* fios verticais que se tocam formam um quadro */
 VV.sort(function(a,b){return a.a-b.a});var Q=[];VV.forEach(function(l){var q=Q[Q.length-1];if(q&&l.a<q.b+4){q.b=Math.max(q.b,l.b);q.v.push(l)}else Q.push({a:l.a,b:l.b,v:[l]})});
 function unicos(l){l=l.sort(function(a,b){return a-b});return l.filter(function(x,i){return !i||x-l[i-1]>3})}
 return Q.map(function(q){return{a:q.a,b:q.b,x:unicos(q.v.map(function(l){return l.x})),y:unicos(H.filter(function(l){return l.y>q.a-4&&l.y<q.b+4}).map(function(l){return l.y}).concat(q.a,q.b))}}).filter(function(q){return q.x.length>2&&q.y.length>2&&q.x[q.x.length-1]-q.x[0]>120})}
function paginaP(v,its,G){var T1=[];G.forEach(function(q){var de=[];its=its.filter(function(i){var d=i.y>q.a&&i.y<q.b+2&&i.x>q.x[0]-3&&i.x<q.x[q.x.length-1]+3;if(d)de.push(i);return !d});if(!de.length)return;var l=[];for(var r=0;r<q.y.length-1;r++){var ln=[];for(var c=0;c<q.x.length-1;c++){var ce=de.filter(function(i){var m=i.x+Math.min(i.w,6)/2;return i.y>q.y[r]&&i.y<=q.y[r+1]+1&&m>=q.x[c]&&m<q.x[c+1]}),rr=[];linhas(ce).forEach(function(k){if(rr.length)emenda(rr,k.r);k.r.forEach(function(z){if(z.x!=null)poeR(rr,z.x,z.s)})});ln.push({h:0,r:apara(rr)})}if(ln.some(function(z){return z.r.length}))l.push(ln)}if(l.length)T1.push({y:q.a,z:0,x0:0,x1:0,t:'',r:[],tb:l,yb:q.b})});
 return{w:v.width,h:v.height,l:linhas(its).concat(T1).sort(function(a,b){return a.y-b.y})}}
/* junta o fim de uma linha com o começo da outra: hífen de quebra some, hífen da palavra fica */
function emenda(r,p2){var u=r[r.length-1],pr=p2[0];if(u&&u.x!=null&&pr&&pr.x!=null){if(/[a-zà-ú]-$/i.test(u.x)&&/^[a-zà-ú]/.test(pr.x)){var w1=(/[\wà-ú-]+-$/i.exec(u.x)||[''])[0],w2=(/^[\wà-ú]+/i.exec(pr.x)||[''])[0];if(hif(w1,w2))u.x=u.x.slice(0,-1)}else if(!/([\/\s]|\S-)$/.test(u.x))u.x+=' '}else poeR(r,' ',{})}
/* pedaços soltos viram linhas; número pequeno e levantado é chamada de nota */
function linhas(its){var L=[];its.filter(function(q){return q.t.trim()}).sort(function(a,b){return a.y-b.y||a.x-b.x}).forEach(function(q){var l=null;for(var i=L.length-1;i>=0&&i>L.length-5;i--){var c=L[i];if(Math.abs(c.y-q.y)<Math.max(c.z,q.z)*.45){l=c;break}}if(!l){l={y:q.y,z:q.z,q:[]};L.push(l)}l.q.push(q);if(q.t.trim().length>1&&q.z>=l.z){l.z=q.z;l.y=q.y}});
 L.forEach(function(l){l.q.sort(function(a,b){return a.x-b.x});var r=[],f=null,tam=0,ne=0;l.q.forEach(function(q){var s={};if(q.b)s.b=1;if(q.i)s.i=1;var g=f==null?0:q.x-f,sob=q.z<l.z*.78&&q.y<l.y-l.z*.12;if(g>q.z*.16&&!/\s$/.test(txt(r))&&!/^\s/.test(q.t)&&!sob)poeR(r,' ',s);if(sob&&/^\d{1,3}$/.test(q.t.trim()))r.push({ch:q.t.trim()});else{if(sob)s.v='p';poeR(r,q.t,s)}f=q.x+q.w;tam+=q.t.trim().length;if(q.b)ne+=q.t.trim().length});l.r=r;l.x0=l.q[0].x;l.x1=f;var tg=/^(\S{1,3})\s*$/.exec(l.q[0].t)&&l.q.find(function(q,i){return i&&q.t.trim()});l.mk=tg?tg.x-l.q[0].x:0;l.t=limpaT(txt(r));l.b=ne>tam*.8;l.q=null});
 return L.filter(function(l){return l.t||l.r.length}).sort(function(a,b){return a.y-b.y})}
var MARC=/^([\u2022\u25cf\u25aa\u2013\uf0b7]|[a-z]\)|\d{1,2}[.)])\s+/;
function junta(P){var tz=[],tt=0;P.forEach(function(p){p.l.forEach(function(l){if(l.tb){tt+=200;return}tz.push([l.z,l.t.length]);tt+=l.t.length})});if(tt<P.length*40)throw new Error('Este PDF é imagem, sem texto que eu possa ler. Suba o arquivo em Word ou um PDF gerado pelo editor.');
 var cz=moda(tz,12),rep={};
 /* cabeçalho, rodapé e número de página repetidos */
 P.forEach(function(p){p.l.forEach(function(l){if(!l.tb&&(l.y<p.h*.11||l.y>p.h*.91)){var k=l.t.replace(/\d+/g,'#')+Math.round(l.y/6);rep[k]=(rep[k]||0)+1}})});
 P.forEach(function(p){p.l=p.l.filter(function(l){var bo=!l.tb&&(l.y<p.h*.11||l.y>p.h*.91);return !(bo&&(/^[-\u2013 ]*(p[aá]g(ina|\.)?\s*)?(\d{1,4}|[ivxlc]{1,7})(\s*(de|\/)\s*\d+)?[-\u2013 ]*$/i.test(l.t)||l.t.length>3&&P.length>3&&rep[l.t.replace(/\d+/g,'#')+Math.round(l.y/6)]>=Math.max(3,P.length*.3)))})});
 /* páginas de sumário e listas */
 var su=false;P.forEach(function(p){var li=p.l.filter(function(l){return /(\.\s?){4,}\s*\d+$/.test(l.t)||/\S\s+\d{1,3}$/.test(l.t)&&(NUMT.test(l.t)||l.t===l.t.toUpperCase())}).length,ini=p.l.slice(0,4).some(function(l){return FORA.test(nT(l.t))});if(ini||su&&li>p.l.length*.35){su=true;p.l=[]}else su=false});
 var x0=moda([].concat.apply([],P.map(function(p){return p.l.filter(function(l){return l.t.length>50}).map(function(l){return[Math.round(l.x0),1]})})),85),x1=moda([].concat.apply([],P.map(function(p){return p.l.filter(function(l){return l.t.length>50}).map(function(l){return[Math.round(l.x1),1]})})),538);
 var vs=[];P.forEach(function(p){p.l.forEach(function(l,i){var a=p.l[i-1];if(a&&l.z===cz&&a.z===cz&&l.y-a.y<cz*3.2)vs.push([Math.round((l.y-a.y)*2)/2,1])})});var en=moda(vs,cz*1.7);
 /* notas no pé da página */
 P.forEach(function(p){p.n={};var i=p.l.length-1;while(i>=0&&!p.l[i].tb&&p.l[i].z<cz-.4&&p.l[i].x0<x0+40)i--;var pe=p.l.slice(i+1),a=null;var ini=pe.findIndex(function(l){return l.r[0]&&l.r[0].ch||/^\d{1,3}\s\S/.test(l.t)});if(ini<0||pe[ini].y<p.h*.3)return;pe.slice(ini).forEach(function(l){var c=l.r[0]&&l.r[0].ch,m=c?null:/^(\d{1,3})\s+(\S.*)/.exec(l.t),n=c||m&&(!a||+m[1]===+a+1)&&m[1];if(n){a=n;p.n[n]=limpaT(c?txt(l.r.slice(1)):m[2])}else if(a)p.n[a]=une1(p.n[a],l.t)});p.l=p.l.slice(0,i+1+ini)});
 /* linhas viram parágrafos */
 var voc={};P.forEach(function(p){p.l.forEach(function(l){(norm(l.t).match(/[a-z]+(?:-[a-z]+)*/g)||[]).forEach(function(w){voc[w]=1})})});VOC=voc;var qh=0,ql=0;P.forEach(function(p){p.l.forEach(function(l){if(l.t.length>50){ql++;if(/[a-zà-ú]-$/i.test(l.t))qh++}})});HY=qh>ql*.05; /* sem hifenização automática, todo hífen de fim de linha é da palavra */
 var out=[],at1=null,re=false;function fecha(){if(at1){at1.r=apara(at1.r);at1.x=limpaT(txt(at1.r));if(at1.x)out.push(at1)}at1=null}
 P.forEach(function(p,pi){p.l.forEach(function(l,i){if(l.tb){fecha();var ut=out[out.length-1];if(ut&&ut.tb&&!i&&ut.tb[0].length===l.tb[0].length){var c0=function(x){return x.map(function(z){return txt(z.r)}).join('|')};out[out.length-1].tb=ut.tb.concat(c0(l.tb[0])===c0(ut.tb[0])?l.tb.slice(1):l.tb)}else out.push({tb:l.tb});return}var a=i&&!p.l[i-1].tb?p.l[i-1]:null,vira=!i,gap=a?l.y-a.y:0,ce=Math.abs((l.x0+l.x1)/2-(x0+x1)/2)<9&&l.x0>x0+18&&l.x1<x1-12,t1=l.t,cx=t1.length>2&&t1===t1.toLocaleUpperCase('pt-BR')&&/[A-ZÀ-Ú]/.test(t1),nu=NUMT.exec(t1),fx=FIXAS.test(nT(t1));
  var ti=(nu&&t1.length<170&&(l.b||cx||l.z>cz+.5)&&!/[;,]$/.test(t1))||(fx&&(cx||l.b||l.z>cz+.5)&&t1.length<70);
  if(ti&&nu&&!l.b&&cx&&re)ti=!/,/.test(t1.slice(0,40));
  var rec=l.x0-x0,cit=rec>80&&!ce&&l.x1<x1+14;
  var nova=!at1||ti||(at1.h&&!(gap<=en*1.15&&gap>0&&(l.b===at1.b&&(l.b||cx===at1.cx)&&l.z===at1.z)&&!/[.:]$/.test(at1.ut)))||(!at1.h&&(cit!==!!at1.re||Math.abs(l.z-at1.z)>.9||(a&&gap>en*1.35)||(ce!==!!at1.ce&&!at1.li)));
  if(!nova&&!at1.h&&!cit&&!ce){var cur=at1.x1<x1-26,fim=/[.:;!?”")\]\d]$/.test(at1.ut);if(re)nova=(a?gap>(at1.lg||cz*1.15)*1.22:/^[A-ZÀ-Ú_][A-ZÀ-Ú'’ _-]{2,}[,.;]/.test(t1)&&fim)||(cur&&fim&&/^[A-ZÀ-Ú_]{2}/.test(t1)&&/^[A-ZÀ-Ú_][A-ZÀ-Ú'’ _-]{1,}[,.;]/.test(t1));else nova=(rec>12&&rec<70&&Math.abs(at1.ini?at1.xl-x0:0)<12&&(at1.n>1||fim))||(cur&&fim)||/^([\u2022\u25cf\u25aa\u2013\uf0b7\-]|[a-z]\)|\d{1,2}[.)])\s/.test(t1);if(nova&&at1.li&&!MARC.test(t1)&&Math.abs(l.x0-(at1.n>1?at1.xl:at1.lx))<6&&!(cur&&fim))nova=false}
  else if(!nova&&cit&&at1.re&&a&&gap>(at1.lg||en)*1.3)nova=true;
  if(nova){fecha();at1={r:[],h:ti,b:l.b,cx:cx,z:l.z,ce:ce,re:cit&&!ti,n:0,ini:1,xl:l.x0,pg:pi+1,li:MARC.test(t1)&&!ti,lx:l.x0+(l.mk||0)};if(ti)re=/^(referencias|bibliografia)/.test(nT(t1))}
  else if(gap>0&&!at1.lg)at1.lg=gap;
  if(at1.n)emenda(at1.r,l.r);
  l.r.forEach(function(q){if(q.ch){var nt=p.n[q.ch];if(nt)at1.r.push({nt:nt});else poeR(at1.r,q.ch,{v:'p'})}else poeR(at1.r,q.x,q.s)});at1.n++;at1.x1=l.x1;at1.xl=l.x0;at1.ini=at1.n===1;at1.ut=l.t})});fecha();
 return{l:out.map(function(o){if(o.tb)return o;var m=/^([\u2022\u25cf\u25aa\uf0b7]|[a-z]\)|\d{1,2}[.)])\s+/.exec(o.x),f='';if(m&&!o.h){f=/^\d/.test(m[1])?'decimal':/^[a-z]/.test(m[1])?'lowerLetter':'bullet';corta(o.r,m[0].length)}var nn=NUMT.exec(o.x);return{r:o.r,x:limpaT(txt(o.r)),lv:o.h?(nn?nn[1].split('.').length:1):0,nu:f,nl:0,ce:o.ce,re:o.re,z:o.z,b:o.b,c:[],h:o.h}}),co:{},img:0,pdf:1}}
var VOC={},HY=true;function hif(a,b){if(!HY)return false;a=norm(a).replace(/-$/,'');b=norm(b);if(VOC[a+b])return true;if(VOC[a+'-'+b]||/^(se|lo|la|los|las|lhe|lhes|me|nos|vos|te|o|a|os|as|no|na)$/.test(b)||/^(pos|pre|pro|recem|bem|mal|alem|ex|vice|auto|anti|inter|sub|super|co|socio|medico|juridico|psico|bio)$/.test(a))return false;return true}
function une1(a,b){if(/[a-zà-ú]-$/i.test(a)&&/^[a-zà-ú]/.test(b)){var w1=/[\wà-ú-]+-$/i.exec(a)[0],w2=/^[\wà-ú]+/i.exec(b)[0];return hif(w1,w2)?a.slice(0,-1)+b:a+b}return a+(/[\/]$/.test(a)?'':' ')+b}
function corta(r,n){while(n>0&&r.length){if(r[0].x==null){r.shift();continue}if(r[0].x.length<=n){n-=r[0].x.length;r.shift()}else{r[0].x=r[0].x.slice(n);n=0}}if(r[0]&&r[0].x)r[0].x=r[0].x.replace(/^\s+/,'');return r}

/* ---------- da lista de parágrafos para partes e tópicos ---------- */
function ehTit(p){if(!p.r)return 0;if(p.h)return p.lv||1;var x=p.x,m=NUMT.exec(x);if(x.length>190)return 0;if(p.lv&&!FORA.test(nT(x)))return m?m[1].split('.').length:p.lv;if(p.re||p.nu&&p.nu!=='decimal')return 0;var cx=x===x.toLocaleUpperCase('pt-BR')&&/[A-ZÀ-Ú]{3}/.test(x);if(FIXAS.test(nT(x))&&(p.b||cx))return m?m[1].split('.').length:1;if(m&&x.length<170&&(p.b||cx)&&!/[;,.]$/.test(x)&&!/^\d+\s+(de|a|ano|dia|mes|art)\b/i.test(x))return m[1].split('.').length;return 0}
var INST=/universidade|faculdade|instituto|centro universit|curso de|bacharel|graduacao|trabalho de conclusao|monografia|orientador|projeto de pesquisa|projeto de tcc|apresentad[ao]|requisito|aluna|discente|academic[ao]|disciplina|professor|banca|goiania|sao paulo|^\d{4}$|folha de/;
function achaTit(l){var c=l.filter(function(p){return p.r&&p.x.length>14&&p.x.length<330&&!INST.test(norm(p.x))&&/\s/.test(p.x)}),o={};if(!c.length)return['',''];var T1=c.find(function(p){return p.ti});if(!T1){c.forEach(function(p,i){var k=norm(p.x),v=o[k]=o[k]||{p:p,v:0};v.v+=(v.n?6:0)+(p.b?2:0)+(p.ce?1:0)+(/:/.test(p.x)?2:0)+(p.x===p.x.toLocaleUpperCase('pt-BR')?1:0)+Math.min(3,p.x.length/40)+(p.z||0)/14-(/[.]$/.test(p.x)?3:0);v.n=1});T1=Object.keys(o).map(function(k){return o[k]}).sort(function(a,b){return b.v-a.v})[0].p}
 var i=l.indexOf(T1),t1=T1.x.replace(/\s*:\s*$/,':'),q=t1.indexOf(':');if(q>8&&q<t1.length-3)return[t1.slice(0,q),t1.slice(q+1).trim()];if(q===t1.length-1){var s=l.slice(i+1).find(function(p){return p.r});return[t1.slice(0,-1),s&&s.x.length<220&&!INST.test(norm(s.x))?s.x:'']}return[t1,'']}
function nomeT(x){x=limpaT(x);if(x.length<=62)return x.replace(/[.:;,]$/,'');var s=x.slice(0,62).replace(/\s\S*$/,'').split(' ');while(s.length>3&&/^(a|o|as|os|e|ou|de|da|do|das|dos|em|na|no|nas|nos|que|para|por|com|um|uma|ao|à|às|aos|se|sua|seu|como|mais|entre|sobre|sob|cuja|cujo|é|art\.)$/i.test(s[s.length-1]))s.pop();return s.join(' ').replace(/[.:;,(]+$/,'')}
var COMX=/^(quadro|tabela|figura|grafico|fonte|elaborad[oa])\b/;
function caixa(p){var b;if(p.re)b={k:'blockquote',r:p.r};else if(p.nu)b=Object.assign({k:'li',ls:p.nu==='bullet'?'ul':/letter/i.test(p.nu)?'al':'ol',r:p.r},p.nl?{rc:Math.min(5,p.nl)}:{});else{b={k:'p',r:p.r};if(COMX.test(norm(p.x))&&p.x.length<220&&/^(quadro|tabela|figura|grafico) \d|^fonte\s*:/.test(norm(p.x)))b.leg=1;else if(p.ce)b.al='c'}return b}
function monta(R,nome){var l=R.l,ini=-1,i,sumv=0,co=[];
 /* começa na primeira parte de verdade: depois da capa, das listas e do sumário */
 var tit=l.map(function(p){return p.v||p.tb?0:ehTit(p)});
 for(i=0;i<l.length;i++)if(tit[i]){var n=nT(l[i].x);if(FORA.test(n)||/\s\d{1,3}$/.test(l[i].x)&&!/\b(19|20)\d\d$/.test(l[i].x)&&l.slice(i+1,i+4).filter(function(q,j){return q.x&&/\s\d{1,3}$/.test(q.x)}).length>1)continue;var dep=l.slice(i+1).findIndex(function(p){return p.r}),pq=l[i+1+dep];if(dep>=0&&pq&&(tit[i+1+dep]||pq.x.length>40||pq.nu)||FIXAS.test(n)){ini=i;break}}
 var capa=l.slice(0,ini<0?0:ini),tt=ini<0?['','']:achaTit(capa);if(!tt[0]){tt=[limpaT(nome.replace(/\.[a-z0-9]+$/i,'').replace(/[_]+/g,' ')),'']}
 var S=[],B=[],s=-1,at1=null,ref=false,pula=false;
 function parte(t,lv,sem){S.push({t:t,lv:lv,sem:sem});s=S.length-1;at1=null}
 function bloco(){at1={s:s,m:[],n:0,k:''};B.push(at1);return at1}
 function coms(p,b){(p.c||[]).forEach(function(c){var q=R.co[c];if(q&&q.t)co.push({b:b,tr:limpaT(q.x).slice(0,300),t:q.t})})}
 if(ini<0){parte('Texto',1,1);ini=0}
 l.slice(ini).forEach(function(p,q){var lv=tit[ini+q];
  if(p.v){if(at1&&p.c)coms(p,at1);if(!ref&&at1&&at1.n>320)at1.x9=1;return}
  if(p.tb){var tl=p.tb.filter(function(x){return x.length});if(!tl.length)return;if(tl.length===1&&tl[0].length===1){var b1=at1||bloco();b1.m.push({k:'p',r:tl[0][0].r});b1.n+=200;return}var b0=at1&&at1.m.length&&at1.m[at1.m.length-1].leg?at1:null,lg=null;if(b0&&b0.m.length>1){lg=b0.m.pop();b0=null}var b=b0||bloco();if(lg)b.m.push(lg);tl[0].forEach(function(c){c.h=1});b.m.push({k:'tb',l:tl});b.n=2e3;b.tb=1;return}
  if(lv){var x=limpaT(p.x),n=nT(x),m=NUMT.exec(x);if(FORA.test(n)){pula=true;return}pula=false;if(m)x=x.slice(m[0].length);
   if(lv<=2){ref=/^(referencias|bibliografia)/.test(n);parte(x,s<0?1:lv,!m&&!p.nu);return}
   var b2=at1&&!at1.m.length?at1:bloco();if(m)corta(p.r,0);b2.m.push({k:'h4',r:p.r.map(function(q){return q.x!=null?{x:q.x,s:{}}:q})});b2.h=1;return}
  if(pula)return;if(s<0)parte('Texto',1,1);
  if(ref&&!p.nu){if(/^(legisla|doutrina|jurisprud|sites?\b|artigos?\b|livros?\b)/.test(norm(p.x))&&p.x.length<60){bloco().m.push({k:'h4',r:p.r});return}var rb=bloco();rb.k='ref';rb.m.push({k:'p',r:p.r});coms(p,rb);return}
  var c=caixa(p),novo=!at1||at1.tb&&!/^fonte/.test(norm(p.x))||at1.k==='ref'||(c.k==='p'&&!c.leg&&(at1.x9||at1.n>420||at1.n+p.x.length>1300))||(c.leg&&/^(quadro|tabela|figura|grafico)/.test(norm(p.x))&&at1.n>0);
  if(novo&&!(at1&&at1.h&&!at1.n))bloco();at1.m.push(c);at1.n+=p.x.length;coms(p,at1)});
 B=B.filter(function(b){return b.m.length});
 B.forEach(function(b){var p=b.m[0];if(p.k==='h4')p=b.m[0];b.t=nomeT(b.k==='ref'?txt(p.r).replace(/\.\s[\s\S]*$/,''):p.k==='tb'?'Quadro':txt(p.r))||'Tópico'});
 if(!B.length)throw new Error('Não encontrei texto neste arquivo.');
 return{t:maisT(tt[0]),st:tt[1],s:S,b:B,co:co.map(function(c){return{b:B.indexOf(c.b),tr:c.tr,t:c.t}}).filter(function(c){return c.b>=0}),img:R.img,pdf:R.pdf}}
/* título todo em maiúsculas continua como veio: a folha já mostra em maiúsculas */
function maisT(x){return limpaT(x)}
function texto(u){var x=new TextDecoder().decode(u);return{l:x.replace(/\r/g,'').split(/\n+/).filter(function(s){return s.trim()}).map(function(s){return{r:[{x:limpaT(s),s:{}}],x:limpaT(s),c:[]}}),co:{},img:0}}
function abre(f,av){var n=f.name||'',e=(/\.([a-z0-9]+)$/i.exec(n)||['',''])[1].toLowerCase();return f.arrayBuffer().then(function(b){var u=new Uint8Array(b),z=u[0]===0x50&&u[1]===0x4b,p=u[0]===0x25&&u[1]===0x50;
 if(p||e==='pdf')return pdf(u,av);if(z&&/^(docx|docm|dotx|)$/.test(e))return docx(u);if(e==='txt'||e==='md')return texto(u);if(e==='doc')throw new Error('Este é o formato antigo do Word (.doc). Abra, salve como .docx e suba de novo.');throw new Error('Aqui entram PDF e Word (.docx).')}).then(function(r){return monta(r,n)})}
window.TCC_IMP={abre:abre,monta:monta};
})();
