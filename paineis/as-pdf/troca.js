/* Item "AS PDF" no menu do Painel, logo acima do Hub e aberto do mesmo jeito que ele.
   Troca exata sobre o código no ar: se algum trecho não aparecer uma única vez, para sem mudar nada. */
function trocaASPDF(codigo, idDoLeitor) {
  if (!/^[0-9a-f-]{36}$/.test(idDoLeitor)) throw new Error("falta o id do AS PDF no site");
  var U = "https://sielskis-workspace.alinesielskismelo.workers.dev/view/" + idDoLeitor;
  var icone = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 17.6l-2.7-2.6a1.7 1.7 0 0 1 2.7-2 1.7 1.7 0 0 1 2.7 2z"/></svg>';
  var trocas = [
    ['if(arq&&hub&&arq.nextElementSibling!==hub)arq.parentNode.insertBefore(hub,arq.nextSibling);',
     'var apdf=$("#nav a.in-aspdf");if(arq&&hub&&(arq.nextElementSibling!==(apdf||hub)||apdf&&apdf.nextElementSibling!==hub)){arq.parentNode.insertBefore(hub,arq.nextSibling);if(apdf)arq.parentNode.insertBefore(apdf,hub)}' +
     'if(arq&&hub&&!apdf){apdf=el("a","oc-entrada in-hub in-aspdf",' + JSON.stringify(icone + "<span>AS PDF</span>").replace(/<\//g, "<\\/") + ');apdf.href="' + U + '";apdf.target="_top";apdf.rel="noopener";' +
     'apdf.addEventListener("click",function(e){e.preventDefault();try{W.top.location.href="' + U + '"}catch(x){W.open("' + U + '","_blank")}});arq.parentNode.insertBefore(apdf,hub)}'],
    ['hub=$("#nav a.in-hub");', 'hub=$("#nav a.in-hub:not(.in-aspdf)");'],
  ];
  trocas.forEach(function (t, i) {
    var n = codigo.split(t[0]).length - 1;
    if (n !== 1) throw new Error("trecho " + (i + 1) + " aparece " + n + " vezes");
    codigo = codigo.replace(t[0], function () { return t[1]; });
  });
  return codigo;
}
