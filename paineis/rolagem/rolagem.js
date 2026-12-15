/* ROLAGEM v1 (15/12/2026): o Painel não volta para o topo quando ela seleciona algo.
 *
 * Problema: várias abas redesenham tudo a cada toque (innerHTML), ou chamam
 * scrollTo(0,0) / scrollIntoView depois de um clique. A página e as caixas com
 * rolagem própria voltavam para o início.
 *
 * Regra: depois de um toque/clique/tecla que NÃO troca de página (o endereço #
 * continua o mesmo), se a página ou uma caixa subir sozinha, ela volta para onde
 * estava, com o item tocado no mesmo lugar da tela. Exceções (deixa subir):
 *  - troca de página (muda o #), menu e navegação;
 *  - o próprio usuário rolando (roda do mouse, toque arrastando, teclas, barra);
 *  - o código levar a tela até um formulário/campo de texto novo (editar, escrever).
 */
(function () {
  "use strict";
  if (window.__rolagem) return;
  var W = window, D = document;
  var JANELA = 1500;          // ms em que um redesenho ainda conta como "efeito do toque"
  var SUBIU = 40;             // px: abaixo disso não é "voltar para o topo"
  var snap = null;            // retrato tirado no toque
  var mexendo = false;        // nós mesmos estamos rolando
  var raf = 0, timers = [];

  function agora() { return (W.performance && performance.now) ? performance.now() : Date.now(); }
  function scrollEl() { return D.scrollingElement || D.documentElement; }
  function rootY() { return W.pageYOffset || scrollEl().scrollTop || 0; }

  /* ---------- chave estável de um elemento (sobrevive a innerHTML) ---------- */
  function passo(el, comClasse) {
    var t = el.tagName.toLowerCase();
    if (el.id) return t + "#" + el.id;
    var s = t, i = 1, irmao = el;
    while ((irmao = irmao.previousElementSibling)) if (irmao.tagName === el.tagName) i++;
    s += ":" + i;
    var at = el.attributes;
    for (var k = 0; k < at.length; k++) {
      var n = at[k].name;
      if (n.indexOf("data-") === 0 && n !== "data-on" && n !== "data-sel") s += "[" + n + "=" + at[k].value.slice(0, 60) + "]";
    }
    if (comClasse && typeof el.className === "string") s += "." + el.className.trim().split(/\s+/).sort().join(".");
    return s;
  }
  function chave(el, comClasse) {
    var partes = [];
    for (var e = el; e && e.nodeType === 1 && e !== D.body && e !== D.documentElement; e = e.parentElement) {
      partes.unshift(passo(e, comClasse && e === el));
      if (e.id) break;
    }
    return partes.join(">");
  }
  function achar(k) {
    if (!k) return null;
    var partes = k.split(">"), atual = null, i = 0;
    var p0 = partes[0];
    if (/^[a-z0-9-]+#/.test(p0)) { atual = D.getElementById(p0.slice(p0.indexOf("#") + 1)); i = 1; if (!atual) return null; }
    else atual = D.body;
    for (; i < partes.length; i++) {
      var filhos = atual.children, ach = null;
      for (var j = 0; j < filhos.length && !ach; j++) {
        var f = filhos[j];
        var semClasse = partes[i].replace(/\.[^\]]*$/, "");
        var temClasse = partes[i] !== semClasse;
        if (passo(f, false) === semClasse && (!temClasse || passo(f, true) === partes[i])) ach = f;
        else if (f.id && partes[i] === f.tagName.toLowerCase() + "#" + f.id) ach = f;
      }
      if (!ach) return null;
      atual = ach;
    }
    return atual;
  }

  /* ---------- caixas com rolagem própria ---------- */
  // só as caixas que já rolaram alguma vez (o evento "scroll" avisa), para o toque continuar leve
  var vistos = [];
  D.addEventListener("scroll", function (e) {
    var t = e.target;
    if (t && t.nodeType === 1 && vistos.indexOf(t) < 0) vistos.push(t);
  }, true);
  function rolaveis() {
    vistos = vistos.filter(function (el) { return el.isConnected; });
    return vistos.filter(function (el) { return el.scrollTop > 0 || el.scrollLeft > 0; });
  }

  function editavel(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.isContentEditable) return true;
    var t = el.tagName;
    if (t === "TEXTAREA" || t === "SELECT") return true;
    if (t === "INPUT") return !/^(button|submit|reset|checkbox|radio|file|image|range|color)$/i.test(el.type || "");
    return false;
  }
  function temCampo(el) {
    if (!el || el.nodeType !== 1) return false;
    if (editavel(el)) return true;
    return !!(el.querySelector && el.querySelector("textarea,[contenteditable=''],[contenteditable='true'],input:not([type]),input[type=text],input[type=search],input[type=date],input[type=time],input[type=number],input[type=url],input[type=email]"));
  }
  function emNavegacao(el) {
    return !!(el && el.closest && el.closest("nav,[role=navigation]"));
  }

  /* ---------- retrato no toque ---------- */
  function retrato(alvo) {
    var y = rootY();
    var ancoras = [];
    for (var e = alvo, n = 0; e && e.nodeType === 1 && e !== D.body && n < 4; e = e.parentElement, n++) {
      var r = e.getBoundingClientRect();
      if (r.width || r.height) ancoras.push({ k: chave(e, false), el: e, top: r.top });
    }
    var caixas = rolaveis().map(function (el) { return { k: chave(el, true), el: el, top: el.scrollTop, left: el.scrollLeft }; });
    snap = { t: agora(), y: y, href: location.href, ancoras: ancoras, caixas: caixas, livre: false };
    agendar();
  }

  function cancelar() { snap = null; }
  function ativo() {
    if (!snap) return false;
    if (agora() - snap.t > JANELA) { snap = null; return false; }
    if (location.href !== snap.href) { snap = null; return false; }
    return !snap.livre;
  }

  function rolarJanela(y) {
    mexendo = true;
    try { NATIVO.scrollTo.call(W, W.pageXOffset || 0, y); } catch (e) { scrollEl().scrollTop = y; }
    mexendo = false;
  }

  /* ---------- conserto ---------- */
  function consertar() {
    raf = 0;
    if (!ativo()) return;
    // caixas internas
    for (var i = 0; i < snap.caixas.length; i++) {
      var c = snap.caixas[i];
      var el = (c.el && c.el.isConnected) ? c.el : achar(c.k);
      if (!el) continue;
      if (c.top > 0 && el.scrollTop < c.top - SUBIU && el.scrollHeight > el.clientHeight) { mexendo = true; el.scrollTop = c.top; mexendo = false; }
      if (c.left > 0 && Math.abs(el.scrollLeft - c.left) > SUBIU && el.scrollWidth > el.clientWidth) { mexendo = true; el.scrollLeft = c.left; mexendo = false; }
    }
    // página
    var y = rootY();
    if (y >= snap.y - SUBIU) return;
    var alvoY = snap.y;
    for (var j = 0; j < snap.ancoras.length; j++) {
      var a = snap.ancoras[j];
      var ae = (a.el && a.el.isConnected) ? a.el : achar(a.k);
      if (!ae) continue;
      var r = ae.getBoundingClientRect();
      if (!r.width && !r.height) continue;
      alvoY = y + r.top - a.top;
      break;
    }
    // o item tocado e os de volta dele sumiram: abriu outra vista; deixa como o app quis
    if (j === snap.ancoras.length && snap.ancoras.length) return;
    if (alvoY > y + SUBIU) rolarJanela(alvoY);
  }
  function agendar() {
    if (!raf) raf = requestAnimationFrame(consertar);
    timers.forEach(clearTimeout);
    timers = [30, 120, 300, 600, 1000, 1400].map(function (ms) { return setTimeout(consertar, ms); });
  }

  /* ---------- o que conta como toque ---------- */
  function noScrollbar(e) {
    var t = e.target;
    if (t === D.documentElement || t === D.body) return e.clientX >= D.documentElement.clientWidth - 1;
    if (t && t.nodeType === 1 && typeof e.offsetX === "number") {
      return (t.clientWidth && e.offsetX > t.clientWidth) || (t.clientHeight && e.offsetY > t.clientHeight);
    }
    return false;
  }
  D.addEventListener("pointerdown", function (e) {
    if (e.button !== 0 || noScrollbar(e) || emNavegacao(e.target)) { cancelar(); return; }
    retrato(e.target);
  }, true);
  D.addEventListener("click", function (e) {
    if (emNavegacao(e.target)) { cancelar(); return; }
    if (snap && agora() - snap.t < 2000 && snap.href === location.href) { snap.t = agora(); agendar(); }
    else if (e.isTrusted && e.detail === 0) retrato(e.target); // teclado (Enter/Espaço)
  }, true);
  D.addEventListener("change", function () { if (snap && snap.href === location.href && agora() - snap.t < 2000) { snap.t = agora(); agendar(); } }, true);
  D.addEventListener("keydown", function (e) {
    var k = e.key;
    if (/^(PageUp|PageDown|Home|End|ArrowUp|ArrowDown)$/.test(k) || (k === " " && !editavel(e.target) && !(e.target.closest && e.target.closest("button,[role=button],a")))) { cancelar(); return; }
    if ((k === "Enter" || k === " ") && !editavel(e.target)) retrato(e.target);
  }, true);
  ["wheel", "touchmove"].forEach(function (ev) { W.addEventListener(ev, function () { cancelar(); }, { capture: true, passive: true }); });
  W.addEventListener("hashchange", cancelar);
  W.addEventListener("popstate", cancelar);
  W.addEventListener("scroll", function () { if (!mexendo && ativo() && !raf) raf = requestAnimationFrame(consertar); }, true);
  if (W.MutationObserver) {
    new MutationObserver(function () { if (ativo() && !raf) raf = requestAnimationFrame(consertar); })
      .observe(D.documentElement, { childList: true, subtree: true });
  }

  /* ---------- chamadas do próprio código ---------- */
  var NATIVO = { scrollTo: W.scrollTo, scrollIntoView: Element.prototype.scrollIntoView };
  // levar até um formulário/campo novo (editar, escrever) é de propósito: libera
  Element.prototype.scrollIntoView = function () {
    if (ativo() && temCampo(this)) snap.livre = true;
    return NATIVO.scrollIntoView.apply(this, arguments);
  };
  var focoNativo = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function (op) {
    if (ativo() && editavel(this)) {
      // campo de texto aberto pelo toque: deixa a tela ir até ele, se estiver fora
      var r = this.getBoundingClientRect();
      if (r.bottom < 0 || r.top > (W.innerHeight || 0)) snap.livre = true;
    }
    return focoNativo.call(this, op);
  };

  W.__rolagem = { versao: 1, cancelar: cancelar, estado: function () { return snap; } };
})();
