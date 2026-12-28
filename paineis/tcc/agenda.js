/* Pendências das notas e dos post-its também na agenda geral do Google. O site não edita um compromisso: cria o novo e só então apaga o antigo. */
(function(){
"use strict";
var T=window.TCC,S=T._S,api=null,ok=false,anda=null,tm,FORA={},ruim={};
if(window.TCC_SO||!window.claude||!window.claude.use)return;
function srv(){return (window.__AG||{}).server||'Google Calendar'}
function chama(n,a){return api.callTool(srv(),n,a).then(function(r){if(r&&r.error)throw new Error(r.error.message||'O Google não respondeu.');return r&&r.payload||r})}
Promise.resolve().then(function(){return window.claude.use('mcp')}).then(function(w){api=(window.__AG||{}).mcp||w;ok=!!(api&&api.callTool);if(ok)marca()}).catch(function(){});
window.TCC_AGENDA={tem:function(){return ok}};
var calP=null;
function cal(){return calP||(calP=chama('list_calendars',{}).then(function(r){var l=(r.calendars||[]).filter(function(c){return (c.accessRole==='owner'||c.accessRole==='writer')&&!/di[áa]rio/i.test(c.summary||'')}),c=l.find(function(x){return /faculdade/i.test(x.summary||'')})||l.find(function(x){return x.primary})||l[0];if(!c)throw new Error('Não achei uma agenda sua no Google.');return c}).catch(function(e){calP=null;throw e}))}
function z(d,n){var x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return T.iso(x)}
function fim(d,hr){var p=hr.split(':'),m=Math.min(+p[0]*60+ +p[1]+30,1439);return d+'T'+('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2)}
function cara(x){return [x.t,x.d,x.h||''].join('|')}
function cria(x){return cal().then(function(c){var q={calendarId:c.id,summary:x.t,description:'TCC: pendência (tcc-'+x.id+')'};if(x.h)Object.assign(q,{allDay:false,startTime:x.d+'T'+x.h,endTime:fim(x.d,x.h)});else Object.assign(q,{allDay:true,startTime:x.d,endTime:z(x.d,1)});return chama('create_event',q).then(function(e){if(!e||!e.id)throw new Error('O Google não confirmou.');return{cal:c.id,n:c.summary||'',id:e.id,q:cara(x)}})})}
function tira(g){return chama('delete_event',{calendarId:g.cal,eventId:g.id}).then(function(){FORA[g.id]=1})}
/* concluir aqui também conclui na agenda do Início */
function feito(x,g){var db=T.db();if(!db)return Promise.resolve();var r=db.doc('agenda/concluidos'),k=g.cal+'|'+g.id;return r.get().then(function(s){var v=s.exists&&s.data()||{},i=Object.assign({},v.itens);if(x.ok)i[k]={t:x.t,ag:g.n,c:'#5A1026',ini:new Date(x.d+'T'+(x.h||'00:00')).toISOString(),fim:new Date(x.h?fim(x.d,x.h):z(x.d,1)+'T00:00').toISOString(),dia:!x.h,data:x.d,em:new Date().toISOString()};else delete i[k];return r.set(Object.assign({},v,{itens:i,atualizado:new Date().toISOString()}))}).then(function(){g.ok=x.ok?1:0})}
function passo(){var l=T.tarefas(),ids={},f=null;l.forEach(function(x){ids[x.id]=x});
 Object.keys(S.ag).some(function(i){var g=S.ag[i],x=ids[i];if(ruim[i])return false;if(FORA[g.id]){delete S.ag[i];T.salva();return false}if(!x||!x.d){f=function(){return tira(g).then(function(){delete S.ag[i]})};f.i=i;return true}
  if(g.q!==cara(x)){f=function(){return cria(x).then(function(n){S.ag[i]=n;T.salva();return tira(g)})};f.i=i;return true}if(!!g.ok!==!!x.ok){f=function(){return feito(x,g)};f.i=i;return true}return false});
 if(!f)l.some(function(x){if(x.gg&&x.d&&!x.ok&&!S.ag[x.id]&&!ruim[x.id]){f=function(){return cria(x).then(function(n){S.ag[x.id]=n;T.toast('Também está na sua agenda geral.')})};f.i=x.id;return true}return false});return f}
function roda(){if(!ok||anda||document.hidden)return;var f=passo();if(!f)return;anda=f().catch(function(e){ruim[f.i]=1;T.toast('Ficou só na agenda do TCC: '+(e&&e.message||'o Google não respondeu.'))}).then(function(){anda=null;T.salva();try{api.invalidate(srv())}catch(e){}if(!T.el.contains(document.activeElement)||!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))T.redesenha();marca()})}
function marca(){clearTimeout(tm);tm=setTimeout(roda,1500)}
window.addEventListener('tcc:mudou',marca);
})();
