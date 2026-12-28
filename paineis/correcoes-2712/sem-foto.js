/* SEM FOTO (28/12/2026): foto enviada que não carrega mostra um desenho discreto, e não a moldura
 * vazia com o texto alternativo cortado. Quando a foto volta a carregar, ela aparece sozinha. */
(function () {
  "use strict";
  if (window.__semFoto) return;
  window.__semFoto = 1;
  function enviada(i) { return i && i.tagName === "IMG" && /\/_blob\//.test(i.currentSrc || i.src || ""); }
  document.addEventListener("error", function (e) { if (enviada(e.target)) e.target.classList.add("sem-foto"); }, true);
  document.addEventListener("load", function (e) { if (e.target && e.target.classList && e.target.tagName === "IMG") e.target.classList.remove("sem-foto"); }, true);
  Array.prototype.forEach.call(document.images, function (i) { if (enviada(i) && i.complete && !i.naturalWidth) i.classList.add("sem-foto"); });
})();
