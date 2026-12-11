/* ===== Início novo · Painel da Aline · escopo in- =====
   Perfil na largura toda; "Hoje" de um lado e Humor + E-mails do outro;
   lista do dia com o tipo num quadradinho (sem "dia todo"); bolinha com o total;
   formulário completo (lembrete, prazo, tarefa, evento) que grava no Google Agenda;
   contadores da agenda geral; menu lateral recolhível com leve zoom; atalho para o Hub. */
(function(){
"use strict";
var D=document, W=window;
var HUB="https://sielskis-workspace.vercel.app/view/f5eacb40-32e5-4eda-834e-c97f8a3e20fb";
var MESES=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
var TIPOS=[["lembrete","Lembrete","aviso na hora"],["prazo","Prazo","data final de algo"],["tarefa","Tarefa","algo para fazer"],["evento","Evento","tem hora e lugar"]];
var NOME={lembrete:"Lembrete",prazo:"Prazo",tarefa:"Tarefa",evento:"Evento",feriado:"Feriado"};
var ICO={
 prazo:'<path d="M5 2.5h6M5 13.5h6M5.5 2.5c0 3 5 3 5 5.5s-5 2.5-5 5.5M10.5 2.5c0 3-5 3-5 5.5s5 2.5 5 5.5"/>',
 tarefa:'<rect x="2.5" y="2.5" width="11" height="11" rx="3"/><path d="m5.5 8.2 1.8 1.8 3.4-3.6"/>',
 lembrete:'<path d="M4 11V7.5a4 4 0 0 1 8 0V11l1 1.2H3L4 11Z"/><path d="M6.6 13.6a1.5 1.5 0 0 0 2.8 0"/>',
 evento:'<rect x="2.5" y="3.5" width="11" height="10" rx="2.5"/><path d="M2.5 6.5h11M5.5 2v3M10.5 2v3"/>',
 feriado:'<path d="M8 2.2 9.4 6.6 14 8l-4.6 1.4L8 13.8 6.6 9.4 2 8l4.6-1.4Z"/>'};
function ico(t,cls){return '<svg class="'+(cls||"in-ic")+'" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">'+(ICO[t]||"")+'</svg>'}
var S={estado:{},tipos:{},humor:{},mail:null,db:null,demo:W.__IN_DEMO||null};
function $(s,r){return (r||D).querySelector(s)}
function el(t,c,h){var e=D.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function ymd(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function AG(){return W.__AG||{ev:{},cals:{}}}
function limpa(s){var a=AG();return a.limpa?a.limpa(s):String(s||"")}
function tok(s){var a=AG();var m=a.TOKRE&&String(s||"").match(a.TOKRE);return m?m[0]:null}
function calDe(id){return (AG().cals||{})[id]||null}
function corCal(id){var c=calDe(id);return (c&&c.backgroundColor)||"#16215E"}
function oculto(cal){var c=calDe(cal);var n=(c&&c.summary)||"";return /di[áa]rio/i.test(n)}
function feriado(cal){return /holiday|feriado/i.test(cal||"")||/feriado/i.test((calDe(cal)||{}).summary||"")}

/* ---------- tipo de cada item ---------- */
function tipoDe(it){
  if(it.feriado) return "feriado";
  if(it.key&&S.tipos[it.key]) return S.tipos[it.key];
  var t=(it.titulo||"").toLowerCase();
  if(!it.key) return "tarefa";
  if(/\bprazo\b|entrega|até |deadline|vence|inscri/.test(t)) return "prazo";
  if(/lembr|lembrete|tomar|ligar para|pagar/.test(t)) return "lembrete";
  return "evento";
}

/* ---------- itens de hoje (mesma lista que o Painel monta, já filtrada por ele) ---------- */
function itensHoje(){
  if(S.demo) return S.demo.itens;
  var out=[], a=AG();
  D.querySelectorAll("#dayList > li").forEach(function(li,i){
    var b=li.querySelector("button")||li; var nEl=b.querySelector(".n")||b;
    var txt=nEl.textContent||""; var tk=tok(txt); var ev=tk&&a.ev[tk];
    if(ev&&oculto(ev.cal)) return;
    var t=(b.querySelector(".t")||{}).textContent||"";
    var hora=/\d{1,2}:\d{2}/.test(t)?t.trim():"";
    var c=(b.getAttribute("style")||"").match(/--c:\s*([^;]+)/);
    out.push({i:i,titulo:limpa(txt).trim(),hora:hora,key:ev?ev.key:null,cal:ev?ev.cal:null,
      cor:ev?corCal(ev.cal):(c?c[1]:"#16215E"),feriado:ev?feriado(ev.cal):false,
      feito:b.classList.contains("ag-feito")||li.classList.contains("ag-feito"),src:b});
  });
  out.sort(function(x,y){return (y.feriado?1:0)-(x.feriado?1:0)||(x.hora||"").localeCompare(y.hora||"")});
  return out;
}

/* ---------- monta o cabeçalho e a lista do Hoje ---------- */
function montarHoje(){
  var card=$("#view-inicio .day-card"); if(!card) return false;
  var head=$(".day-head",card), title=$("#dayTitle",card), add=$("#dayAdd",card);
  if(!head||!title) return false;
  head.classList.add("in-head"); title.classList.add("in-t");
  var hj=new Date(); var ext=hj.getDate()+" de "+MESES[hj.getMonth()]+" de "+hj.getFullYear();
  if(title.textContent!==ext) title.textContent=ext;
  ["#dayStats","#dayList"].forEach(function(s){var e=$(s,card);if(e)e.classList.add("in-escondido")});
  if(add) add.classList.add("in-escondido");
  var acts=$(".in-acts",head);
  if(!acts){acts=el("div","in-acts",'<span class="in-bola" title="Tudo o que tem hoje">0</span><button type="button" class="in-mais" aria-label="Adicionar ao dia" title="Adicionar ao dia"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 3v10M3 8h10"/></svg></button>');head.appendChild(acts);
    acts.querySelector(".in-mais").addEventListener("click",function(){abrirForm()});}
  var ul=$("#inList",card); if(!ul){ul=el("ul");ul.id="inList";card.appendChild(ul)}
  var its=itensHoje(); acts.querySelector(".in-bola").textContent=its.length;
  var sub=$(".in-resumo",head);if(!sub){sub=el("p","in-resumo");title.parentNode.appendChild(sub)}
  var nh=its.filter(function(x){return x.hora}).length,cont={};its.forEach(function(x){var t=tipoDe(x);cont[t]=(cont[t]||0)+1});
  var partes=["prazo","tarefa","lembrete","evento"].filter(function(t){return cont[t]}).map(function(t){return cont[t]+" "+(cont[t]===1?NOME[t].toLowerCase():{prazo:"prazos",tarefa:"tarefas",lembrete:"lembretes",evento:"eventos"}[t])});
  var rs=its.length?partes.join(" · ")+(nh?" · "+nh+" com horário":""):"Dia livre por enquanto";if(sub.textContent!==rs)sub.textContent=rs;
  var html=its.map(function(it,k){var tp=tipoDe(it), nm=NOME[tp];
    return '<li class="'+(it.feriado?"in-fixo ":"")+(it.feito?"in-feito":"")+'"><button type="button" class="in-it" data-k="'+k+'" style="--c:'+esc(it.cor)+'"><span class="in-tipo t-'+tp+'" data-l="'+nm.length+'">'+ico(tp)+nm+'</span><span class="in-tx"><b><i class="in-ag" title="Cor da agenda"></i>'+esc(it.titulo)+'</b></span><span class="in-hr">'+esc((it.hora||"").replace(/\s*[–-]\s*/," – "))+'</span></button></li>'}).join("");
  if(!its.length) html='<li class="in-vazio">Nada marcado para hoje. Toque no + para adicionar.</li>';
  if(ul.__h!==html){ul.innerHTML=html;ul.__h=html;ul.__its=its}
  else ul.__its=its;
  return true;
}
D.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#inList .in-it");if(!b)return;var it=(b.closest("#inList").__its||[])[+b.dataset.k];if(it&&it.src&&it.src.click)it.src.click()});

/* ---------- layout: perfil largo, Hoje | Humor + E-mails ---------- */
function montarLayout(){
  var v=$("#view-inicio"), top=v&&$(".top2",v), card=v&&$(".day-card",v); if(!top||!card) return false;
  top.classList.add("in-top");
  var row=$("#inRow"); if(!row){row=el("div");row.id="inRow";top.parentNode.insertBefore(row,top.nextSibling)}
  if(card.parentNode!==row) row.insertBefore(card,row.firstChild);
  var side=$("#inSide"); if(!side){side=el("div");side.id="inSide";row.appendChild(side);
    side.appendChild(el("section","card in-card","")).id="inHumor";
    side.appendChild(el("section","card in-card","")).id="inMail";}
  return true;
}

/* ---------- Humor ---------- */
var HUM=[[-3,"Muito baixo","#8FA8E0"],[-2,"Baixo","#AFC2EA"],[-1,"Um pouco baixo","#CFDAF3"],[0,"Estável","#E6DCF4"],[1,"Um pouco alto","#F9D3C4"],[2,"Alto","#F3AE95"],[3,"Muito alto","#EC8A6C"]];
function hInfo(v){for(var i=0;i<HUM.length;i++)if(HUM[i][0]===Math.round(v))return HUM[i];return null}
function pctEsc(v,min,max){if(v==null||isNaN(v))return 0;return Math.max(4,Math.min(100,(v-min)/(max-min)*100))}
function renderHumor(){
  var box=$("#inHumor"); if(!box) return;
  var hj=new Date(), key=ymd(hj), r=S.humor[key];
  var dias=[], L=["dom","seg","ter","qua","qui","sex","sáb"];
  for(var i=6;i>=0;i--){var d=new Date(hj);d.setDate(hj.getDate()-i);var x=S.humor[ymd(d)];var inf=x&&x.humor!=null?hInfo(x.humor):null;
    dias.push('<span class="'+(i===0?"hj":"")+'" title="'+d.getDate()+"/"+(d.getMonth()+1)+(inf?" · "+inf[1]:" · sem registro")+'"><i style="--dc:'+(inf?inf[2]:"#F4EFE3")+'"></i>'+L[d.getDay()]+'</span>')}
  var corpo;
  if(r&&r.humor!=null){var inf=hInfo(r.humor)||[0,"Registrado","#F4E9D7"];
    corpo='<div class="in-hm"><div class="in-hm-big" style="--hb:'+inf[2]+'"><b>'+(r.humor>0?"+":"")+r.humor+'</b><span>'+inf[1]+'</span></div><div class="in-hm-bars">'+
      [["Energia",r.energia,"#16215E"],["Ansiedade",r.ansiedade,"#9E1F55"],["Irritação",r.irrit,"#E6006F"]].map(function(b){return '<div class="in-hm-bar">'+b[0]+'<i style="--v:'+pctEsc(b[1],0,5)+'%;--bc:'+b[2]+'"></i></div>'}).join("")+'</div></div>';
  } else corpo='<div class="in-hm"><div class="in-hm-big"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#9E1F55" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M8.8 14.2c.9 1 1.9 1.5 3.2 1.5s2.3-.5 3.2-1.5"/><path d="M9.3 10h.01M14.7 10h.01" stroke-width="2.4"/></svg><span>sem registro</span></div><div class="in-ml-sub">Ainda não tem registro hoje. Leva menos de um minuto e alimenta a sua análise da semana.</div></div>';
  var html='<div class="in-h"><div><p class="in-eb"><svg class="in-ic" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"><path d="M12.8 9.6A5.3 5.3 0 1 1 6.4 3.2a4.3 4.3 0 0 0 6.4 6.4Z"/></svg>Análise do humor</p><h3>'+(r&&r.humor!=null?"Como você está hoje":"Como você está?")+'</h3></div><button type="button" class="in-link" data-in-go="humor">'+(r&&r.humor!=null?"Ver humor":"Registrar")+'</button></div>'+corpo+'<div class="in-sem">'+dias.join("")+'</div>';
  if(box.__h!==html){box.innerHTML=html;box.__h=html}
}

/* ---------- E-mails de hoje (zera à meia-noite) ---------- */
function renderMail(){
  var box=$("#inMail"); if(!box) return;
  var m=S.mail, n=m&&!m.erro?m.pend.length:"–", tot=m?m.total:0;
  var lista=m&&m.pend.length?'<ul class="in-ml-list">'+m.pend.slice(0,12).map(function(x){return '<li><i></i><span><em>'+esc(x.de)+'</em> · '+esc(x.assunto)+'</span></li>'}).join("")+'</ul>':"";
  var sub=!m?"Contando os e-mails de hoje…":m.erro?"O Gmail não respondeu agora. Tento de novo em 5 minutos.":(tot===0?"Nenhum e-mail relevante chegou desde a meia-noite.":'<b>'+tot+'</b> '+(tot===1?"relevante chegou":"relevantes chegaram")+' desde a meia-noite · <b>'+(tot-m.pend.length)+'</b> já '+(tot-m.pend.length===1?"aberto":"abertos"));
  var html='<div class="in-h"><div><p class="in-eb"><svg class="in-ic" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3.5" width="12" height="9" rx="2.2"/><path d="m2.6 4.6 5.4 4 5.4-4"/></svg>E-mails relevantes · hoje</p><h3>Pendentes do dia</h3></div><button type="button" class="in-link" data-in-go="emails">Abrir e-mails</button></div><div class="in-ml"><div class="in-ml-n"><b>'+n+'</b><span>'+(n===1?"pendente":"pendentes")+'</span></div><div class="in-ml-sub">'+sub+'</div></div>'+lista;
  if(box.__h!==html){box.innerHTML=html;box.__h=html}
  var cont=$("#inCont .in-ml-r b"); if(cont) cont.textContent=m?m.pend.length:"–";
}
function de(x){var a=(x.addressDisplayNames||[])[0];return (a&&a.displayName)||String(x.sender||"").replace(/<.*/,"").trim()}
function tem(c,id){if(!c)return false;if(Array.isArray(c))return c.indexOf(id)>=0;return Object.prototype.hasOwnProperty.call(c,id)}
/* mesma regra da caixa de e-mails: não lido no Gmail e não aberto no Painel; "marcar como não lido" devolve */
function pendente(x){var es=S.estado||{},ids=[x.id,x.threadId];
  if(ids.some(function(i){return tem(es.naoLidos,i)}))return true;
  if((x.labelIds||[]).indexOf("UNREAD")<0)return false;
  return !ids.some(function(i){return tem(es.abertos,i)})}
/* "relevante" = mesmo filtro da Em evidência: sem promoções, publicidade, cobranças/financeiro e posts aleatórios do LinkedIn (convites ficam) */
var COBRA=/pend[êe]ncia (em|no|na|financeira|de pagamento)|pagamento (aprovado|recusado|em atraso|pendente)|compra aprovada|fatura|boleto|cobran[çc]a|vencimento|vence hoje|em atraso|d[ée]bito autom|empr[ée]stimo|parcela|regularize|negocia[çc][ãa]o de d|d[íi]vida|extrato|upgrade now|upgrade|renova[çc][ãa]o autom|% ?off|desconto|cupom|frete gr[áa]tis|black friday|liquida[çc][ãa]o|procedimento para cpf|cpf:|serasa|protesto|assinatura .{0,30}(renovad|cancelad|vencid|expir)|n[ãa]o foi renovad|movimenta[çc][ãa]o no seu cadastro|atualiza[çc][ãa]o identificada no cadastro|daily digest/i;
var BANCO=/c6|nubank|ita[úu]|bradesco|santander|banco|bank|caixa econ|picpay|mercado ?pago|inter\b|serasa|pagbank|pagseguro|stone|neon|next|will bank|sicoob|sicredi|vivo|claro|tim\b|oi\b|netflix|spotify|amazon|shopee|magalu|ifood|uber/i;
function relevante(x){var lb=x.labelIds||[];if(lb.indexOf("CATEGORY_PROMOTIONS")>=0)return false;
  var de=(x.sender||"")+" "+((x.addressDisplayNames||[]).map(function(a){return a.displayName+" "+a.emailAddress}).join(" ")),as=(x.subject||"")+" "+(x.snippet||"");
  if(/linkedin/i.test(de))return /convit|convid|invit|convoca|entrevista|vaga para voc|mensagem de/i.test(as);
  if(COBRA.test(x.subject||""))return false;
  if(/finan[çc]|cobran|cr[ée]dito|recupera|assessoria de|extrajudic|extrajur/i.test(de))return false;
  if(BANCO.test(de)&&COBRA.test(as))return false;
  if(/no-?reply|newsletter|marketing|news@|promo/i.test(de)&&COBRA.test(as))return false;
  return true}
async function contarMail(){
  if(S.demo&&S.demo.mail){S.mail=S.demo.mail;renderMail();return}
  try{
    var api=await W.claude.use("mcp"); var hoje0=new Date();hoje0.setHours(0,0,0,0);
    var r=await api.callTool("Gmail","search_threads",{query:"in:inbox newer_than:2d -in:spam",pageSize:100});
    if(!r||r.error||!(r.threads||(r.payload&&r.payload.threads)))throw new Error("gmail");var th=(r&&(r.threads||(r.payload&&r.payload.threads)))||[]; var tot=0,pend=[];
    th.forEach(function(t){(t.messages||[]).forEach(function(x){var dt=new Date(x.date);if(!(dt>=hoje0))return;var lb=x.labelIds||[];if(lb.indexOf("SENT")>=0||lb.indexOf("SPAM")>=0)return;var rv=typeof W.__emailsRelevante==="function"?(function(){try{return W.__emailsRelevante(t)}catch(e){return relevante(x)}})():relevante(x);if(!rv)return;tot++;
      if(pendente(x))pend.push({de:de(x),assunto:x.subject||"(sem assunto)",dt:dt})})});
    pend.sort(function(a,b){return b.dt-a.dt});
    S.mail={total:tot,pend:pend,em:Date.now()};
  }catch(e){ if(!S.mail) S.mail={total:0,pend:[],erro:true}; }
  renderMail();
}

/* ---------- formulário completo ---------- */
var F={tipo:"evento",cal:null};
function calsEscrita(){var a=AG();return Object.values(a.cals||{}).filter(function(c){return c&&(c.accessRole==="owner"||c.accessRole==="writer")&&!/di[áa]rio/i.test(c.summary||"")})}
function nomeCal(c){return c.primary||/@gmail\.com$/.test(c.id)?"Pessoal":String(c.summary||"").trim()}
function abrirForm(dia){
  var bg=$("#inSheetBg"),sh=$("#inSheet");
  if(!sh){bg=el("div");bg.id="inSheetBg";D.body.appendChild(bg);sh=el("div");sh.id="inSheet";sh.setAttribute("role","dialog");sh.setAttribute("aria-modal","true");D.body.appendChild(sh);bg.addEventListener("click",fecharForm)}
  var cals=calsEscrita(); if(!F.cal&&cals.length) F.cal=(cals.find(function(c){return /@gmail\.com$/.test(c.id)})||cals[0]).id;
  var d=dia||ymd(new Date());
  sh.innerHTML='<h2>Adicionar ao dia</h2><p class="in-sub">Escolha o que é. Vai para a agenda que você marcar e aparece no Hoje e na agenda geral.</p>'+
   '<div class="in-tipos" role="group" aria-label="Tipo">'+TIPOS.map(function(t){return '<button type="button" data-tp="'+t[0]+'" aria-pressed="'+(F.tipo===t[0])+'">'+t[1]+'<small>'+t[2]+'</small></button>'}).join("")+'</div>'+
   '<label class="in-f">Título<input id="in-ti" maxlength="200" placeholder="'+({lembrete:"Ex.: Levar o atestado",prazo:"Ex.: Enviar certificado para a LED",tarefa:"Ex.: Revisar ABNT do pré-projeto",evento:"Ex.: Monitoria de Processo Penal"}[F.tipo])+'"></label>'+
   '<div class="in-r3"><label class="in-f">'+(F.tipo==="prazo"?"Data final":"Data")+'<input type="date" id="in-di" value="'+d+'"></label><label class="in-f">'+(F.tipo==="lembrete"?"Avisar às":"Início")+'<input type="time" id="in-hi" value="09:00"></label><label class="in-f">Fim<input type="time" id="in-hf" value="10:00"></label></div>'+
   '<label class="in-ck"><input type="checkbox" id="in-td"'+(F.tipo==="prazo"||F.tipo==="tarefa"?" checked":"")+'> O dia inteiro (sem horário)</label>'+
   '<div class="in-f" style="margin-bottom:6px">Agenda</div><div class="in-ags">'+cals.map(function(c){return '<button type="button" data-cal="'+esc(c.id)+'" aria-pressed="'+(F.cal===c.id)+'" style="--c:'+esc(c.backgroundColor||"#16215E")+'"><i></i>'+esc(nomeCal(c))+'</button>'}).join("")+'</div>'+
   (F.tipo==="evento"?'<label class="in-f">Local<input id="in-lo" placeholder="Opcional"></label>':"")+
   '<label class="in-f">'+(F.tipo==="prazo"?"O que precisa ser entregue":"Observação")+'<textarea id="in-ds" placeholder="Opcional"></textarea></label>'+
   '<p class="in-dica">'+({lembrete:"Lembretes também entram na caixa “Você lembrou de…?” no dia marcado.",prazo:"O prazo aparece no dia da data final com o quadradinho Prazo e entra na contagem da semana e do mês.",tarefa:"Tarefas podem ser concluídas no Hoje: ficam riscadinhas.",evento:"Eventos com horário aparecem na visão por dia da agenda geral."}[F.tipo])+'</p>'+
   '<p class="in-msg" id="in-msg"></p><div class="in-acoes"><button type="button" data-in-x>Cancelar</button><button type="button" class="pri" data-in-ok>Salvar na agenda</button></div>';
  var td=$("#in-td",sh); function horas(){["#in-hi","#in-hf"].forEach(function(s){var i=$(s,sh);i.disabled=td.checked;i.parentNode.style.opacity=td.checked?.45:1})} td.addEventListener("change",horas);horas();
  sh.querySelectorAll("[data-tp]").forEach(function(b){b.addEventListener("click",function(){var v={ti:$("#in-ti",sh).value,di:$("#in-di",sh).value};F.tipo=b.dataset.tp;abrirForm(v.di);$("#in-ti",sh).value=v.ti})});
  sh.querySelectorAll("[data-cal]").forEach(function(b){b.addEventListener("click",function(){F.cal=b.dataset.cal;sh.querySelectorAll("[data-cal]").forEach(function(x){x.setAttribute("aria-pressed",String(x===b))})})});
  $("[data-in-x]",sh).addEventListener("click",fecharForm);
  $("[data-in-ok]",sh).addEventListener("click",salvarForm);
  bg.classList.add("on");sh.classList.add("on");setTimeout(function(){var t=$("#in-ti",sh);if(t)t.focus()},30);
}
function fecharForm(){var a=$("#inSheet"),b=$("#inSheetBg");if(a)a.classList.remove("on");if(b)b.classList.remove("on")}
async function salvarForm(){
  var sh=$("#inSheet"),msg=$("#in-msg",sh);function aviso(t){msg.textContent=t}
  var ti=$("#in-ti",sh).value.trim(), di=$("#in-di",sh).value, td=$("#in-td",sh).checked, hi=$("#in-hi",sh).value, hf=$("#in-hf",sh).value;
  if(!ti) return aviso("Dê um título.");
  if(!di) return aviso("Escolha a data.");
  if(!F.cal) return aviso("Escolha a agenda.");
  var h; if(td){var p=di.split("-");h={allDay:true,startTime:di,endTime:ymd(new Date(+p[0],p[1]-1,+p[2]+1))}}
  else{if(F.tipo==="lembrete"&&(!hf||hf<=hi)){var q=hi.split(":");var dd=new Date(2000,0,1,+q[0],+q[1]+15);hf=String(dd.getHours()).padStart(2,"0")+":"+String(dd.getMinutes()).padStart(2,"0")}
    if(!hi||!hf) return aviso("Preencha o horário."); if(hf<=hi) return aviso("O fim precisa ser depois do começo.");h={allDay:false,startTime:di+"T"+hi,endTime:di+"T"+hf}}
  var args=Object.assign({calendarId:F.cal,summary:ti},h);var lo=$("#in-lo",sh),ds=$("#in-ds",sh).value.trim();if(lo&&lo.value.trim())args.location=lo.value.trim();if(ds)args.description=ds;
  var ok=$("[data-in-ok]",sh);ok.disabled=true;aviso("Salvando…");
  try{
    var a=AG(), api=a.mcp||await W.claude.use("mcp");
    var r=await api.callTool(a.server||"Google Calendar","create_event",args); if(r&&r.error) throw new Error(r.error.message||"Não deu certo.");
    var id=r&&(r.id||(r.payload&&r.payload.id));
    if(id){S.tipos[F.cal+"|"+id]=F.tipo; if(S.db) S.db.doc("inicio/tipos").set({mapa:S.tipos},{merge:true}).catch(function(){})}
    try{api.invalidate(a.server||"Google Calendar")}catch(e){}
    fecharForm();
  }catch(e){aviso(e&&e.message||"Não consegui salvar. Tente de novo.")}
  ok.disabled=false;
}
/* o "+ Novo compromisso" da agenda geral abre o mesmo formulário */
D.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#btnNew");if(!b)return;e.preventDefault();e.stopImmediatePropagation();abrirForm()},true);

/* ---------- contadores da agenda geral ---------- */
function conta(ini,fim){var n=0,a=AG();Object.keys(a.ev||{}).forEach(function(k){var e=a.ev[k];if(!e||oculto(e.cal)||/lua/i.test((calDe(e.cal)||{}).summary||""))return;
  var s=e.start&&(e.start.dateTime||e.start.date);if(!s)return;var d=new Date(s.length===10?s+"T00:00":s);if(d>=ini&&d<fim)n++});return n}
function montarCont(){
  var cc=$("#calCard"),top=cc&&$(".cal-top",cc);if(!top)return;
  var box=$("#inCont");if(!box){box=el("div");box.id="inCont";top.parentNode.insertBefore(box,top.nextSibling)}
  var h=new Date();h.setHours(0,0,0,0);var am=new Date(h);am.setDate(h.getDate()+1);
  var sw=new Date(h);sw.setDate(h.getDate()-h.getDay());var sf=new Date(sw);sf.setDate(sw.getDate()+7);
  var m0=new Date(h.getFullYear(),h.getMonth(),1),m1=new Date(h.getFullYear(),h.getMonth()+1,1);
  var dc=S.demo&&S.demo.cont;var dia=dc?dc[0]:conta(h,am),sem=dc?dc[1]:conta(sw,sf),mes=dc?dc[2]:conta(m0,m1);
  var mail=S.mail?S.mail.pend.length:"–";
  var html='<span class="in-ml-r">E-mails <b>'+mail+'</b></span><span>Dia <b>'+dia+'</b></span><span>Semana <b>'+sem+'</b></span><span>Mês <b>'+mes+'</b></span>';
  if(box.__h!==html){box.innerHTML=html;box.__h=html}
}

/* ---------- menu recolhível + zoom ---------- */
var NAVW=0;
function zoom(){var main=$(".app>main")||$("main");if(!main)return;
  if(D.documentElement.classList.contains("in-nav-off")&&W.innerWidth>860){var cheio=W.innerWidth-(NAVW||232),livre=W.innerWidth-52;main.style.zoom=String(Math.min(1.18,livre/cheio))}
  else main.style.zoom=""}
function montarNav(){
  var side=$(".app>aside.side")||$("aside.side");if(!side)return;
  if(!$("#inNavBtn")){var b=el("button");b.id="inNavBtn";b.type="button";b.title="Recolher ou abrir o menu";b.setAttribute("aria-label","Recolher ou abrir o menu");
    b.innerHTML='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5 5.5 8l4.5 4.5"/></svg>';
    side.appendChild(b);NAVW=side.getBoundingClientRect().width||232;
    b.addEventListener("click",function(){var off=!D.documentElement.classList.contains("in-nav-off");if(off)NAVW=side.getBoundingClientRect().width||NAVW;D.documentElement.classList.toggle("in-nav-off",off);try{localStorage.setItem("painel:inicio:navOff",off?"1":"")}catch(e){}zoom()});
    try{if(localStorage.getItem("painel:inicio:navOff")==="1")D.documentElement.classList.add("in-nav-off")}catch(e){}
    W.addEventListener("resize",zoom);zoom();}
  var arq=$("#nav a.oc-entrada:not(.in-hub)"),hub=$("#nav a.in-hub");if(arq&&hub&&arq.nextElementSibling!==hub)arq.parentNode.insertBefore(hub,arq.nextSibling);
  if(arq&&!hub){var a=el("a","oc-entrada in-hub",'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 13 9 5 9-5"/></svg><span>Hub da Aline</span>');
    a.href=HUB;a.target="_top";a.rel="noopener";a.addEventListener("click",function(e){e.preventDefault();try{W.top.location.href=HUB}catch(x){W.open(HUB,"_blank")}});arq.parentNode.insertBefore(a,arq.nextSibling)}
}
D.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-in-go]");if(!b)return;var a=$('#nav a[href="#'+b.dataset.inGo+'"]');if(a)a.click();else location.hash=b.dataset.inGo});


/* ---------- mês: clicar no dia abre um quadro estreito com tudo do dia ---------- */
var MES={janeiro:0,fevereiro:1,"março":2,abril:3,maio:4,junho:5,julho:6,agosto:7,setembro:8,outubro:9,novembro:10,dezembro:11};
function dataDaCelula(c){var m=String(c.getAttribute("aria-label")||"").match(/(\d{1,2}) de ([a-zç]+) de (\d{4})/i);if(!m)return null;var mm=MES[m[2].toLowerCase()];if(mm==null)return null;return new Date(+m[3],mm,+m[1])}
function evDoDia(dt){var a=AG(),ini=new Date(dt),fim=new Date(dt);fim.setDate(fim.getDate()+1);var out=[];
  Object.keys(a.ev||{}).forEach(function(k){var e=a.ev[k];if(!e||oculto(e.cal))return;var s=e.start&&(e.start.dateTime||e.start.date),f=e.end&&(e.end.dateTime||e.end.date)||s;if(!s)return;
    var ds=new Date(s.length===10?s+"T00:00":s),df=new Date(f.length===10?f+"T00:00":f);var dia=s.length===10;
    if(dia?(ds<fim&&df>ini):(ds>=ini&&ds<fim))out.push({tk:k,e:e,dia:dia,ds:ds,fer:feriado(e.cal)})});
  out.sort(function(x,y){return (y.fer?1:0)-(x.fer?1:0)||(y.dia?1:0)-(x.dia?1:0)||x.ds-y.ds});return out}
function hhmm(d){return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")}
function fecharPop(){var p=$("#inPop");if(p)p.remove()}
D.addEventListener("click",function(e){
  var t=e.target;if(t.closest&&t.closest("#inPop"))return;
  var c=t.closest&&t.closest("#calBody .month .cell");if(!c){fecharPop();return}
  if(t.closest(".ev")&&!t.closest(".more"))return; /* clicar num compromisso continua abrindo o detalhe */
  e.preventDefault();e.stopImmediatePropagation();
  var dt=dataDaCelula(c);if(!dt)return;fecharPop();
  var its=evDoDia(dt),k=dt.getDate()+" de "+MESES[dt.getMonth()];
  var p=el("div","",'<div class="in-pop-h"><b>'+k+'</b><span>'+its.length+(its.length===1?" item":" itens")+'</span><button type="button" class="in-pop-x" aria-label="Fechar">×</button></div><div class="in-pop-l">'+
    (its.length?its.map(function(x){var e=x.e;return '<button type="button" class="in-pop-i'+(x.fer?" fer":"")+'" data-tk="'+esc(x.tk)+'" style="--c:'+esc(corCal(e.cal))+'"><span class="in-pop-hr">'+(x.fer?"Feriado":x.dia?NOME[tipoDe({key:e.key,titulo:limpa(e.summary)})]:hhmm(x.ds))+'</span><span class="in-pop-tt">'+esc(limpa(e.summary))+'</span></button>'}).join(""):'<p class="in-vazio">Nada neste dia.</p>')+
    '</div><button type="button" class="in-pop-add">+ Adicionar neste dia</button>');
  p.id="inPop";p.__t=Date.now();D.body.appendChild(p);
  var r=c.getBoundingClientRect(),pw=280,x=r.right+8;if(x+pw>W.innerWidth-8)x=r.left-pw-8;if(x<8)x=8;var y=Math.max(8,Math.min(r.top,W.innerHeight-Math.min(440,W.innerHeight-16)-8));
  p.style.left=x+"px";p.style.top=y+"px";
  p.querySelector(".in-pop-x").onclick=fecharPop;
  p.querySelector(".in-pop-add").onclick=function(){fecharPop();abrirForm(ymd(dt))};
  p.querySelectorAll("[data-tk]").forEach(function(b){b.onclick=function(){var o=[].slice.call(c.querySelectorAll(".ev")).find(function(v){return (v.textContent||"").indexOf(b.dataset.tk)>=0});fecharPop();if(o)o.click()}});
},true);
W.addEventListener("scroll",function(e){var p=$("#inPop");if(p&&e.target!==p&&!(e.target.closest&&p.contains(e.target))&&Date.now()-(p.__t||0)>400)fecharPop()},true);

/* ---------- dia: horas mais espaçadas ---------- */
var HORA=46,HN=84;
function espacarDia(){
  var wrap=$("#calBody .wk-wrap.one");if(!wrap)return;var g=$(".wk-grid",wrap);if(!g||g.dataset.inS)return;
  var f=HN/HORA;g.dataset.inS="1";g.style.gridTemplateRows=(HN*24)+"px";g.style.height=(HN*24)+"px";
  wrap.querySelectorAll(".wk-hours .hour").forEach(function(h){h.style.height=HN+"px"});
  [g].concat([].slice.call(wrap.querySelectorAll(".wk-col,.wk-hours"))).forEach(function(c){if(c!==g)c.style.height=(HN*24)+"px";var bi=getComputedStyle(c).backgroundImage;if(bi&&/gradient/.test(bi)&&/px/.test(bi))c.style.backgroundImage=bi.replace(/([\d.]+)px/g,function(m,n){return (parseFloat(n)*f)+"px"})});
  wrap.querySelectorAll(".wk-col [style*='top:']").forEach(function(b){var st=b.style;var t=parseFloat(st.top),h=parseFloat(st.height);if(!isNaN(t))st.top=(t*f)+"px";if(!isNaN(h))st.height=Math.max(h*f,36)+"px"});
  var sc=$(".wk-scroll",wrap);if(sc)sc.scrollTop=sc.scrollTop*f;
}

/* ---------- ciclo ---------- */
function tudo(){try{if(montarLayout()){montarHoje();renderHumor();renderMail();montarCont();espacarDia()}montarNav()}catch(e){if(W.console)console.warn("inicio",e)}}
var pend=0;function agenda(){if(pend)return;pend=setTimeout(function(){pend=0;tudo()},120)}
function boot(){
  tudo();
  var dl=$("#dayList");new MutationObserver(agenda).observe(D.getElementById("view-inicio")||D.body,{childList:true,subtree:true,characterData:true});
  var nv=D.getElementById("nav");if(nv)new MutationObserver(function(){montarNav()}).observe(nv,{childList:true});
  var c=W.claude;
  if(c&&typeof c.use==="function"){
    c.use("db").then(function(db){S.db=db;
      db.doc("inicio/tipos").onSnapshot(function(d){var x=d&&d.exists?d.data():null;S.tipos=(x&&x.mapa)||{};agenda()},function(){});
      db.doc("emails/estado").onSnapshot(function(d){S.estado=(d&&d.exists?d.data():null)||{};if(S.mail)contarMail()},function(){});
      db.collection("saude").onSnapshot(function(s){var o={};s.docs.forEach(function(d){o[d.id]=d.data()});S.humor=o;renderHumor()},function(){});
    }).catch(function(){});
  }
  contarMail();setInterval(contarMail,5*60*1000);
  var dia=ymd(new Date());setInterval(function(){var n=ymd(new Date());if(n!==dia){dia=n;S.mail=null;contarMail();agenda()}},60*1000);
}
W.IN={relevante:relevante,tudo:tudo,S:S,abrirForm:abrirForm,contarMail:contarMail};
if(D.readyState==="loading")D.addEventListener("DOMContentLoaded",function(){setTimeout(boot,0)});else setTimeout(boot,0);
})();
