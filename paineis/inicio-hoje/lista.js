  var ul=$("#inList",card); if(!ul){ul=el("ul");ul.id="inList";card.appendChild(ul);if(W.ResizeObserver)new ResizeObserver(function(){agenda()}).observe(ul)}
  var md=ul.clientWidth+"x"+ul.clientHeight;
  var its=itensHoje(), bola=acts.querySelector(".in-bola"); if(bola.textContent!==String(its.length)) bola.textContent=its.length;
  var sub=$(".in-resumo",head);if(!sub){sub=el("p","in-resumo");title.parentNode.appendChild(sub)}
  var cont={};its.forEach(function(x){var t=tipoDe(x);cont[t]=(cont[t]||0)+1});
  var partes=["feriado","prazo","tarefa","lembrete","evento"].filter(function(t){return cont[t]}).map(function(t){return cont[t]+"\u00a0"+NOME[t].toLowerCase()+(cont[t]===1?"":"s")});
  var rs=its.length?partes.join("\u00a0· "):"Dia livre por enquanto";if(sub.textContent!==rs)sub.textContent=rs;
  var eb=$("#dayEyebrow",card);if(eb) eb.dataset.dia=", "+SEM[hj.getDay()];
  /* com poucos itens, os próximos dias ocupam o espaço que sobra; com quatro ou mais, a lista é só de hoje */
  var px=proximos(Math.max(0,Math.min(3,4-its.length)),its);
  var html=its.map(linhaDia).join("");
  if(!its.length) html='<li class="in-vazio'+(px.length?"":" in-so")+'">Nada marcado para hoje'+(px.length?"":" nem para os próximos sete dias")+'. Toque no + para adicionar.</li>';
  if(px.length) html+='<li class="in-sep">Próximos dias</li>'+px.map(function(x,i){return linhaDia(x,its.length+i)}).join("");
  if(ul.__h!==html||ul.__a!==md){ul.innerHTML=html;ul.__h=html;ul.__a=md;
    /* um próximo dia que não cabe inteiro não aparece pela metade */
    if(ul.clientHeight) for(var ps=ul.querySelectorAll(".in-px"),n=ps.length;n&&ul.scrollHeight>ul.clientHeight+1;n--){ps[n-1].remove();if(n===1)$(".in-sep",ul).remove()}}
  ul.__its=its.concat(px);
