/* ---------- próximos dias: só o que o Painel já mostra na página, sem repetir o que é de hoje ---------- */
function proximos(max,hoje){
  if(S.demo) return (S.demo.prox||[]).slice(0,max);
  var a=AG(),h=new Date(),lim=new Date(h.getFullYear(),h.getMonth(),h.getDate()+7),dh=ymd(h),dl=ymd(lim),vis={},out=[];
  hoje.forEach(function(x){vis[x.titulo.toLowerCase()]=1});
  D.querySelectorAll("#foBody .f-row,#mwBody .mw-ev,#calBody .ev").forEach(function(n){var k=tok(n.textContent),e=k&&a.ev[k];if(!e||!e.start||oculto(e.cal)||/lua/i.test((calDe(e.cal)||{}).summary||"")||n.classList.contains("ag-feito")||n.closest(".ag-feito"))return;
    var s=e.start,dia=s.date||ymd(new Date(s.dateTime));if(dia<=dh||dia>dl)return;
    var hm=function(x){var d=new Date(x);return ("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2)},f=e.end||s;
    out.push({titulo:limpa(e.summary).trim(),hora:s.date?"":hm(s.dateTime)+" – "+hm(f.dateTime||s.dateTime),dia:dia,key:e.key,cal:e.cal,cor:corCal(e.cal),feriado:feriado(e.cal),src:n})});
  out.sort(function(x,y){return x.dia.localeCompare(y.dia)||x.hora.localeCompare(y.hora)});
  return out.filter(function(x){var t=x.titulo.toLowerCase();if(vis[t])return false;vis[t]=1;return true}).slice(0,max);
}
function linhaDia(it,k){
  var tp=tipoDe(it),c=calDe(it.cal),ag=it.agenda||(c?nomeCal(c):""),q=it.dia&&it.dia.split("-"),d=q&&new Date(+q[0],q[1]-1,+q[2]);
  return '<li class="'+(it.feito?"in-feito":"")+(d?" in-px":"")+'"><button type="button" class="in-it" data-k="'+k+'" style="--c:'+esc(it.cor)+'">'+
    (d?'<span class="in-sel t-'+tp+'"><small>'+SEM[d.getDay()].slice(0,3)+'</small><b>'+d.getDate()+'</b></span>':'<span class="in-sel t-'+tp+'">'+ico(tp)+'</span>')+
    '<span class="in-tx"><b>'+esc(it.titulo)+'</b><span class="in-mt"><i class="in-ag" title="'+esc(ag?"Agenda: "+ag:"Cor da agenda")+'"></i>'+(it.hora?'<span class="in-hr">'+esc(it.hora.replace(/\s*[–-]\s*/," – "))+'</span>':"")+'<span class="in-nm t-'+tp+'">'+NOME[tp]+'</span>'+'</span></span></button></li>';
}
var SEM=["domingo","segunda-feira","terça-feira","quarta-feira","quinta-feira","sexta-feira","sábado"];

