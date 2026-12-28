/* Citações no sistema autor-data, no formato da NBR 10520:2023. Só cálculo: não toca na página. */
(function(){
"use strict";
var SIG=/^(APA|CNJ|STJ|STF|TST|TJ[A-Z]{2}|TJDFT|OMS|WHO|ACOG|IBGE|DSM|TR|CID|NICE|CAPES|ONU|OPAS|INPEN|DEPEN|MPF|CFM|ABP|ABNT|IPEA|FIOCRUZ|UNICEF|SUS|EUA|USP|PUC|UFG|UFMG|GBD|PBS|BBC|CNN|FBSP|OAB|MNPCT|SISDEPEN|DMF|[IVX]{2,})$/;
var PEQ={de:1,da:1,do:1,das:1,dos:1,e:1,of:1,and:1,the:1,'for':1,on:1,'in':1,la:1,del:1,y:1,von:1,van:1,di:1,na:1,no:1,a:1,o:1,para:1};
/* prenomes comuns: servem só para achar o sobrenome quando a fonte ainda não tem a referência completa */
var PRE={};'adriana alessandra alexandre alfredo aline alvaro amanda ana andre andrea angela anibal antonio beatriz bernardo bruna bruno caio camila carla carlos carolina cassio celso cesar cezar cirino claudia claudio cristiano cristina damasio daniel daniela debora delton denise diego edgard edson eduardo elaine eliana elias elisa emerson enrico ernesto eugenio fabiana fabio felipe fernanda fernando flavia flavio francisco gabriel gabriela genival gilberto giovana guido guilherme gustavo heitor helena heleno henrique hugo hygino isabel isabela jair joao joaquim jorge jose juarez julia juliana julio karina laura leandro leonardo leticia lucas lucia luciana luis luisa luiz luiza magalhaes marcelo marcia marcio marco marcos maria mariana marina mario marta mateus maximiliano miguel mirabete monica nelson nilo odon orlando patricia paula paulo pedro rafael raquel raul regina renata renato ricardo roberta roberto rodrigo rogerio romulo salo samuel sergio silvia simone soraia sigmund tatiana thiago tiago valeria vanessa vera vinicius virgilio vitor viviane wagner walter wanderley'.split(' ').forEach(function(x){PRE[x]=1});
function sobre(x){var w=x.split(/\s+/);if(w.length<2||!PRE[norm(w[0])])return x;return w.length>2&&/^(filho|junior|neto|sobrinho)$/.test(norm(w[w.length-1]))?w.slice(-2).join(' '):w[w.length-1]}
var ORG=/^(Mecanismo|Conselho|Ministério|Secretaria|Organização|Instituto|Associação|Tribunal|Departamento|Universidade|Fundo|Fundação|Centro|Comissão|Comitê|Sociedade|Federação|Superior|Supremo|Defensoria|Rede|Academia|Faculdade|Academy|American|National|World|Royal|Law)\b/;
var ABRE={o:1,a:1,os:1,as:1,um:1,uma:1,em:1,no:1,na:1,nos:1,nas:1,ao:1,'à':1,se:1,quando:1,para:1,por:1,'há':1,'é':1,esse:1,essa:1,este:1,esta:1,embora:1,enquanto:1,como:1,mas:1,cada:1,todo:1,toda:1,nem:1,'não':1,mesmo:1,entre:1,sem:1,com:1,mulheres:1,crises:1,'sua':1,seu:1};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function norm(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
/* SOBRENOME em caixa alta vira Sobrenome; sigla continua como sigla */
function caixa(s,dica){var n=0;return String(s||'').replace(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'’]*/g,function(w,p,tudo){n++;if(n>1&&w.length===1&&w===w.toUpperCase()&&PEQ[w.toLowerCase()]&&tudo[p+1]!=='.')return w.toLowerCase();var mc=/^Mc[A-ZÀ-Ý]+$/.test(w);if(!mc&&(w!==w.toUpperCase()||w.length<2||SIG.test(w)))return w;var l=w.toLowerCase();if(PEQ[l]&&n>1)return l;var d=dica&&new RegExp('(^|[^A-Za-zÀ-ÿ])('+l.replace(/['’]/g,'.')+')(?![A-Za-zÀ-ÿ])','i').exec(dica);if(d&&d[2]!==d[2].toUpperCase())return d[2];if(/^mc[a-z]{3,}/.test(l))return 'Mc'+l[2].toUpperCase()+l.slice(3);return l.replace(/(^|['’])([a-zà-ÿ])/g,function(_,a,b){return a+b.toUpperCase()})})}
/* lê autoria e ano da referência completa e, na falta dela, do campo "autoria, ano" */
function autores(f){f=f||{};var r=String(f.ref||''),au=String(f.au||'').trim(),l=[],m,re=/(^|; )((?:Mc)?[A-ZÀ-Ý][A-ZÀ-Ý'’ -]*[A-ZÀ-Ý])(?: (?:Filho|Júnior|Neto))?,/g,ca=r.split(/ In: /)[0].slice(0,320);
 while((m=re.exec(ca)))if(!l.length?m.index===0:1)l.push(caixa(m[2],au));
 var et=/ et al\b/.test(r.slice(0,160))||/ et al| e outros/.test(au),ent=0,y=(/(?:^|,|\s|\()(\d{4}[a-z]?|s\.\s?d\.)\)?$/.exec(au)||[])[1]||'';
 if(!l.length&&(m=/^([A-ZÀ-Ý][A-ZÀ-Ý' -]{2,}[A-ZÀ-Ý])(?=[.( ,;])/.exec(r))){ent=1;var pr=r.slice(m[0].length).trim();if(/^[a-zà-ÿ]/.test(pr))l=[caixa(m[1])+' [...]'];else{l=[caixa(m[1],au)];(/^((?:; [A-ZÀ-Ý][A-ZÀ-Ý' -]{2,}[A-ZÀ-Ý](?=[.;(]))+)/.exec(pr)||['',''])[1].split('; ').forEach(function(x){if(x)l.push(caixa(x,au))})}}
 if(!l.length){var a=au.replace(/[,\s(]*(\d{4}[a-z]?|s\.\s?d\.)\)?$/,'').replace(/, série anual$/i,'').replace(/\s*(et al\.?|e outros)\s*$/,'').trim();l=!a?[]:ORG.test(a)?[a]:a.split(/\s*;\s*|\s*,\s*|\s+e\s+(?=[A-ZÀ-Ý])/).filter(Boolean).map(function(x){return caixa(et?x:sobre(x))})}
 if(!y){var q=r.replace(/(DOI|Disponível em|Acesso em).*$/,'').match(/\b(1[5-9]|20)\d{2}[a-z]?\b/g);y=q?q[q.length-1]:l.length?'s. d.':''}
 if(/^s\./.test(y))y='s. d.';if(/ et al| e outros/.test(au)&&l.length>1)l=l.slice(0,1);
 return{l:l,et:et,y:y,ent:ent}}
var EA='<i>et al.</i>';
function nome(a,fr){var l=a.l.map(esc);if(!l.length)return fr?'Autoria':'Autoria';if(a.et||l.length>3)return l[0]+' '+EA;if(!fr)return l.join('; ');return l.length<2?l[0]:l.slice(0,-1).join(', ')+' e '+l[l.length-1]}
function pg(p){p=String(p||'').trim();return p?/^\d+\s*[-–]\s*\d+$/.test(p)?', p.\u00a0'+esc(p.replace(/\s*[-–]\s*/,'-')):/^[\divxl]+$/i.test(p)?', p.\u00a0'+esc(p):', '+esc(p):''}
function junta(w){var o=[];w.slice().sort(function(a,b){var x=norm(a.l[0]),y=norm(b.l[0]);return x<y?-1:x>y?1:String(a.y)<String(b.y)?-1:1}).forEach(function(a){var k=nome(a),u=o[o.length-1];if(u&&u.k===k&&!u.a.pg&&!a.pg)u.y.push(a.y);else o.push({k:k,a:a,y:[a.y]})});return o}
function ano(a){return a.y||'ano'}
/* ex: grifo nosso, tradução nossa. ap: autoria, ano e página do original, quando a fonte lida é outra */
function chama(w,fr,ex,ap){w=w.length?w:[{l:[],y:''}];var e=(ex||[]).map(function(x){return ', '+x}).join('');
 if(ap&&ap.l.length){var a=w[0];return fr?nome(ap,1)+' ('+(ap.y?esc(ap.y)+pg(ap.pg)+' ':'')+'<i>apud</i> '+nome(a)+', '+esc(ano(a))+pg(a.pg)+e+')':'('+nome(ap)+(ap.y?', '+esc(ap.y)+pg(ap.pg):'')+' <i>apud</i> '+nome(a)+', '+esc(ano(a))+pg(a.pg)+e+')'}
 var j=junta(w);if(!fr)return '('+j.map(function(x){return x.k+', '+x.y.map(function(y){return esc(y||'ano')}).join(', ')+pg(x.a.pg)}).join('; ')+e+')';
 var p=j.map(function(x){return nome(x.a,1)+' ('+x.y.map(function(y){return esc(y||'ano')}).join(', ')+pg(x.a.pg)+(j.length===1?e:'')+')'});return (p.length<2?p[0]:p.slice(0,-1).join(', ')+' e '+p[p.length-1])}
function min1(s){var m=/^([A-Za-zÀ-ÿ]+)/.exec(s);return m&&ABRE[m[1].toLowerCase()]?s[0].toLowerCase()+s.slice(1):s}
/* o: {w:[{l,et,y,pg}], t:trecho, tr:trecho já em html, ap:{l,y,pg}, ex:[]}. Devolve cada forma pronta. */
function formas(o){var w=o.w,ap=o.ap&&o.ap.l.length?o.ap:null,t=String(o.t||'').trim(),lg=t.length>240,sp=t.replace(/\.$/,''),H=function(s){return marca(s,o.gr)},vz=!t,u=vz?'a ideia, escrita com as suas palavras':'',l=[],pt=/[.!?…]$/.test(t),pj=w.length>1&&!ap?'Segundo ':'Segundo ',nx=[];
 function p(k,n,d,c,b){l.push({k:k,n:n,d:d,h:c,b:!!b})}
 var P=chama(w,0,o.ex,ap),F=chama(w,1,o.ex,ap),pi=chama(w.map(function(x){return Object.assign({},x,{pg:o.pi?x.pg:''})}),0,null,ap),fi=chama(w.map(function(x){return Object.assign({},x,{pg:o.pi?x.pg:''})}),1,null,ap);
 p('ip','Indireta, autoria no fim','A ideia com as suas palavras',H(vz?u.charAt(0).toUpperCase()+u.slice(1):sp)+' '+pi+'.');
 p('if','Indireta, autoria na frase','Quando o nome importa para o argumento',pj+fi+', '+H(vz?u:min1(sp))+'.');
 p('cp','Direta curta, autoria no fim','Até três linhas, entre aspas duplas','“'+H(vz?'trecho igual ao original':sp)+(pt?'.':'')+'” '+P+'.');
 p('cf','Direta curta, autoria na frase','Até três linhas, entre aspas duplas',pj+F+', “'+H(vz?'trecho igual ao original':sp)+'”.');
 p('lo','Direta longa','Mais de três linhas: recuo de 4 cm, letra menor, sem aspas',H(vz?'Trecho igual ao original, com mais de três linhas':sp)+' '+P+'.',1);
 p('sp','Só a chamada, entre parênteses','Para fechar uma frase que já está escrita',P);p('sf','Só a chamada, na frase','Para abrir uma frase nova',F);
 l.forEach(function(x){x.s=/^s/.test(x.k)?0:/^i/.test(x.k)?0:(x.k==='lo')===lg&&!vz?1:0});return l}
/* grifo entre asteriscos vira itálico; o resto passa como texto */
function marca(s,g){return esc(s).replace(/\*([^*]+)\*/g,'<b>$1</b>')}
function liso(x){return String(x).replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&')}
/* chamadas no formato antigo: (JUDD et al., 2002) vira (Judd et al., 2002) */
var RC=/\(([^()]*(?:\b(?:1[5-9]|20)\d{2}[a-z]?|\bapud\b)[^()]*)\)/g;
function velhas(x){var r=[],v={};String(x||'').replace(RC,function(a){var b=caixaCh(a);if(a!==b&&!v[a]){v[a]=1;r.push({a:a,b:b})}return a});return r}
function caixaCh(s){return s.split(/(; | apud |\(| em )/).map(function(q){return /[A-ZÀ-Ý]{3,}/.test(q)?caixa(q):q}).join('')}
function moderniza(x,so){return String(x||'').replace(RC,function(a){return so&&so.indexOf(a)<0?a:caixaCh(a)})}
window.TCC_CIT={autores:autores,nome:nome,chama:chama,formas:formas,caixa:caixa,velhas:velhas,moderniza:moderniza,liso:liso,esc:esc,junta:junta};
})();
