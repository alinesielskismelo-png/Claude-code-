/* Desenha os ícones do app a partir da logo aprovada (simb13-1.svg), sempre sobre o azul-marinho. Uso: node scripts/as-pdf-app/icones.cjs */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const raiz = path.join(__dirname, "../.."), coracao = fs.readFileSync(path.join(raiz, "artefatos/as-pdf/marca/rodada-10/simb13-1.svg"), "utf8");
const svg = (L, margem, raio, lado) => {
  const w = L - 2 * margem, c = w * lado, h = c * 113 / 122;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${L}" viewBox="0 0 ${L} ${L}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1D2968"/><stop offset="1" stop-color="#0C1650"/></linearGradient></defs><rect x="${margem}" y="${margem}" width="${w}" height="${w}" rx="${raio * w}" fill="url(#g)"/>${coracao.replace("<svg ", `<svg x="${(L - c) / 2}" y="${(L - h) / 2 + h * .025}" width="${c}" height="${h}" `)}</svg>`;
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const tira = async (nome, L, ...a) => { await p.setViewportSize({ width: L, height: L }); await p.setContent(`<style>*{margin:0}svg{display:block}</style>${svg(L, ...a)}`); await p.screenshot({ path: path.join(raiz, "public/as-pdf-app", nome), omitBackground: true }); };
  /* "any": moldura no formato dos ícones do Mac. "maskable": fundo inteiro, o sistema recorta. */
  for (const L of [128, 192, 256, 512, 1024]) await tira(`icone-${L}.png`, L, L * 100 / 1024, .2245, .6);
  for (const L of [192, 512, 1024]) await tira(`icone-cheio-${L}.png`, L, 0, 0, .5);
  await b.close();
})();
