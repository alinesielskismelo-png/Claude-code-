/* MANTER ABERTO (27/12/2026): responder, marcar ou salvar não fecha a seção em que ela está.
 *
 * Problema: várias abas redesenham a página inteira (innerHTML) a cada toque ou quando o dado
 * salvo volta do servidor. As seções <details> renasciam no estado inicial, ou seja, fechavam.
 *
 * Regra: se ELA abriu ou fechou uma seção, a cópia redesenhada nasce do mesmo jeito.
 * Quando o próprio código muda o estado inicial da seção (abrir um resultado, fechar um
 * formulário), vale o código. Trocar de página (#) esquece tudo.
 */
(function () {
  "use strict";
  if (window.__manterAberto) return;
  var D = document, inicial = new WeakMap(), escolha = new WeakMap(), saiu = [], endereco = location.hash;

  function texto(d) {
    var s = d.firstElementChild;
    while (s && s.tagName !== "SUMMARY") s = s.nextElementSibling;
    var t = s && (s.querySelector("h2,h3,h4") || s);
    return t ? t.textContent.replace(/\s+/g, " ").trim().slice(0, 120) : "";
  }
  // sem os números: o título pode trazer um contador que muda com a resposta
  function solta(k) { return k.replace(/\d+/g, "#"); }
  function chave(d) {
    var pai = d.parentElement && d.parentElement.closest("details");
    return (d.id || "") + "|" + Object.keys(d.dataset).map(function (k) { return k + "=" + d.dataset[k]; }).join(",") + "|" + texto(d) + (pai ? "<" + texto(pai) : "");
  }
  function lista(n) {
    if (n.nodeType !== 1) return [];
    var a = Array.prototype.slice.call(n.querySelectorAll("details"));
    if (n.tagName === "DETAILS") a.unshift(n);
    return a;
  }
  function registrar(d) { if (!inicial.has(d)) inicial.set(d, d.open); }

  // guarda só o que veio de um toque dela no título da seção
  D.addEventListener("click", function (e) {
    var s = e.target && e.target.closest && e.target.closest("summary");
    var d = s && s.parentElement;
    if (!d || d.tagName !== "DETAILS") return;
    registrar(d);
    setTimeout(function () { escolha.set(d, d.open); }, 0);
  }, true);

  new MutationObserver(function (ms) {
    if (location.hash !== endereco) { endereco = location.hash; saiu = []; ms.forEach(function (m) { m.addedNodes.forEach(function (n) { lista(n).forEach(registrar); }); }); return; }
    var agora = Date.now(), novos = [];
    saiu = saiu.filter(function (x) { return agora - x.t < 1500; });
    ms.forEach(function (m) {
      m.removedNodes.forEach(function (n) {
        lista(n).forEach(function (d) {
          if (!d.isConnected && escolha.has(d)) saiu.push({ k: chave(d), aberto: escolha.get(d), ini: inicial.get(d), t: agora });
        });
      });
      m.addedNodes.forEach(function (n) { if (n.isConnected) lista(n).forEach(function (d) { if (!inicial.has(d)) novos.push(d); }); });
    });
    novos.forEach(function (d) {
      registrar(d);
      if (!saiu.length) return;
      var k = chave(d), i = -1, j;
      for (j = 0; j < saiu.length && i < 0; j++) if (saiu[j].k === k) i = j;
      if (i < 0) {
        var s = solta(k), dos = saiu.filter(function (x) { return solta(x.k) === s; });
        if (dos.length === 1 && novos.filter(function (n) { return solta(chave(n)) === s; }).length === 1) i = saiu.indexOf(dos[0]);
      }
      if (i < 0) return;
      var x = saiu.splice(i, 1)[0];
      if (x.ini === inicial.get(d)) { if (d.open !== x.aberto) d.open = x.aberto; escolha.set(d, x.aberto); }
    });
  }).observe(D.documentElement, { childList: true, subtree: true });

  window.__manterAberto = { versao: 1 };
})();
