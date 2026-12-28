/* AMPLIAR FOTO (28/12/2026): põe o quadro em cima da foto tocada, com a proporção original.
 * Fecha no X ou "Fechar", na tecla Esc, tocando na própria foto ou fora do quadro. */
(function () {
  "use strict";
  if (window.__ampliar) return;
  var D = document, origem = null, W0 = 420, FOLGA = 12;
  function aberto() { return D.querySelector("body>.lb") || D.querySelector("#cf-zv .cf-zv"); }
  function grande(r) { return r.width >= 40 && r.height >= 40; }
  // a foto que ela tocou: a que está embaixo do dedo ou a mais próxima do botão de ampliar
  function fotoDe(e) {
    var i, l = e.clientX || e.clientY ? D.elementsFromPoint(e.clientX, e.clientY) : [];
    for (i = 0; i < l.length; i++) if (l[i].tagName === "IMG" && grande(l[i].getBoundingClientRect())) return l[i];
    var p = e.target;
    for (i = 0; i < 4 && p && p !== D.body; i++, p = p.parentElement) {
      var im = p.tagName === "IMG" ? p : p.querySelector && p.querySelector("img");
      if (im && grande(im.getBoundingClientRect())) return im;
    }
    return null;
  }
  function fechar(v) {
    var b = v.classList.contains("lb") ? v.querySelector(".lb-top button") : v.querySelector(".cf-zvx");
    if (b) b.click();
  }
  D.addEventListener("click", function (e) {
    if (!e.target || !e.target.closest) return;
    var v = aberto();
    if (!v) { var f = fotoDe(e); origem = f ? f.getBoundingClientRect() : null; return; }
    var naFoto = e.target.matches(".cf-zvimg,.lb-mid>img");
    if (naFoto || (v.classList.contains("lb") && e.target === v)) { e.preventDefault(); e.stopImmediatePropagation(); fechar(v); }
  }, true);

  function ajustar() {
    var v = aberto(); if (!v) return;
    var im = v.querySelector(".cf-zvimg,.lb-mid>img"); if (!im) return;
    var vw = D.documentElement.clientWidth, vh = window.innerHeight, o = origem;
    var nw = im.naturalWidth || 1, nh = im.naturalHeight || 1, barra = v.classList.contains("lb") ? 100 : 52;
    var lado = Math.max(W0, o ? Math.min(560, Math.max(o.width, o.height) * 1.35) : 0);
    var mw = Math.min(lado, vw - 2 * FOLGA - 18), mh = Math.min(lado, vh - 2 * FOLGA - barra - 10);
    var k = Math.min(mw / nw, mh / nh), w = Math.round(nw * k), h = Math.round(nh * k);
    var cw = Math.min(Math.max(w + 18, 330), vw - 2 * FOLGA), ch = h + barra + 10;
    var cx = o ? o.left + o.width / 2 : vw / 2, cy = o ? o.top + o.height / 2 : vh / 2;
    var x = Math.max(FOLGA, Math.min(cx - cw / 2, vw - FOLGA - cw)), y = Math.max(FOLGA, Math.min(cy - ch / 2, vh - FOLGA - ch));
    var s = v.style, p = { "--ax": x, "--ay": y, "--aw": cw, "--fw": w, "--fh": h };
    Object.keys(p).forEach(function (n) { var z = Math.round(p[n]) + "px"; if (s.getPropertyValue(n) !== z) s.setProperty(n, z); });
  }
  new MutationObserver(ajustar).observe(D.body || D.documentElement, { childList: true, subtree: true });
  ["load", "error"].forEach(function (t) { D.addEventListener(t, function (e) { if (e.target && e.target.matches && e.target.matches(".cf-zvimg,.lb-mid>img")) ajustar(); }, true); });
  window.addEventListener("resize", ajustar);
  window.__ampliar = { versao: 1 };
})();
