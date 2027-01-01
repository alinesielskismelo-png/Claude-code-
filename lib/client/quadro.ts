import { buildDocument } from "../runner/build.ts";

/**
 * O leitor dentro do app. No site ele roda em outro endereço; sem internet esse endereço não abre. Aqui o quadro é
 * escrito pela própria página (srcdoc), com a mesma trava: origem isolada, sem cookie, sem sessão e sem rede.
 */
const REGRAS = "connect-src 'none'; frame-src 'none'; form-action 'none'; object-src 'none'; base-uri 'none'";
const LETRAS = /<link[^>]+href="https:\/\/fonts\.g(?:oogleapis|static)\.com[^>]*>\s*/gi;

/** Página vazia que espera o leitor, igual à de app/run/shell. As regras ficam valendo depois que ele é escrito nela. */
export function moldura(nonce: string): string {
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${REGRAS}"></head><body><script nonce="${nonce}">
(function(){
  function chegou(e){
    if (e.source !== window.parent) return;
    var m = e.data;
    if (!m || m.type !== "load" || typeof m.html !== "string") return;
    window.removeEventListener("message", chegou);
    window.__ART_BOOT = { kv: m.kv || {}, port: e.ports && e.ports[0], app: true };
    document.open(); document.write(m.html); document.close();
  }
  window.addEventListener("message", chegou);
  window.parent.postMessage({ type: "shell:ready" }, "*");
})();
</script></body></html>`;
}

/** O leitor com as letras embutidas e os scripts liberados pelo nonce da página. */
export function documento(codigo: string, letras: string, nonce: string): string {
  return buildDocument(codigo.replace(LETRAS, ""), "html")
    .replace(/<script(?=[\s>])/gi, `<script nonce="${nonce}"`)
    .replace(/<head(\s[^>]*)?>/i, (h) => `${h}<style>${letras}</style>`);
}
