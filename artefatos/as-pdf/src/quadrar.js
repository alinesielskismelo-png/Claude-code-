/* capa de arquivo deitado: todo slide aparece na mesma medida (4:3). A página 1 se ajusta a ela sem esticar e sem cortar texto:
   1) tira a sobra vazia das laterais; 2) continua o fundo da própria página em cima e embaixo; 3) em foto que vai até a beirada, corta só o que não tem conteúdo ou continua a foto, desfocada */
const DEIT = 4 / 3;
function quadra(im, alvo = DEIT) {
  const w0 = im.naturalWidth || im.width, h0 = im.naturalHeight || im.height, vira = (g, w, h) => { const c = document.createElement('canvas'); c.width = h; c.height = w; const x = c.getContext('2d'); x.setTransform(0, 1, 1, 0, 0, 0); x.drawImage(g, 0, 0, w, h); return c; };
  if (w0 / h0 < alvo * .995) { const c = quadra(vira(im, w0, h0), 1 / alvo); return vira(c, c.width, c.height); }
  const n = 240, m = Math.max(24, Math.round(n * h0 / w0)), p = document.createElement('canvas'), y = p.getContext('2d', { willReadFrequently: true }); p.width = n; p.height = m; y.drawImage(im, 0, 0, n, m); const d = y.getImageData(0, 0, n, m).data;
  const igual = (a, b, t) => Math.abs(d[a] - d[b]) < t && Math.abs(d[a + 1] - d[b + 1]) < t && Math.abs(d[a + 2] - d[b + 2]) < t, px = (c, l) => (l * n + c) * 4;
  /* colunas iguais à da beirada, linha a linha: sair com elas não tira nada da página */
  const vazias = (de, passo) => { let k = 0; for (; k < n - 1; k++) for (let l = 0; l < m; l++) if (!igual(px(de + passo * (k + 1), l), px(de, l), 20)) return k; return k; };
  const fr = w0 / n, folga = n * .055, sobra = Math.max(0, w0 - h0 * alvo), L = Math.max(0, vazias(0, 1) - folga) * fr, D = Math.max(0, vazias(n - 1, -1) - folga) * fr, s = Math.min(L, D, sobra / 2); let e = s, r = s, falta = sobra - 2 * s;
  { const a = Math.min(falta, L - e); e += a; falta -= a; const b = Math.min(falta, D - r); r += b; falta -= b; }
  /* a beirada de cima e a de baixo são lisas no sentido da altura? */
  const lisa = l0 => { const f = Math.max(2, Math.round(m * .014)); let ruim = 0; for (let c = Math.ceil(e / fr); c < n - r / fr - 1; c++) for (let k = 1; k <= f; k++) if (!igual(px(c, l0), px(c, l0 ? l0 - k : k), 22)) { ruim++; break; } return ruim < n * .02; };
  let cima = falta > 1 && lisa(0), baixo = falta > 1 && lisa(m - 1), borra = false;
  if (falta > 1 && !cima && !baixo) {
    const g0 = new Float64Array(n), g = new Float64Array(n), fo = Math.round(folga); let tot = 0; for (let c = 1; c < n; c++) for (let l = 0; l < m; l++) { const v = Math.abs(d[px(c, l)] - d[px(c - 1, l)]) + Math.abs(d[px(c, l) + 1] - d[px(c - 1, l) + 1]) + Math.abs(d[px(c, l) + 2] - d[px(c - 1, l) + 2]); if (v > 60) g0[c] += v; } for (let c = 0; c < n; c++) { for (let k = Math.max(0, c - fo); k <= Math.min(n - 1, c + fo); k++) if (g0[k] > g[c]) g[c] = g0[k]; tot += g[c]; }
    const a = Math.round(falta / fr); let mel = null; for (let k = 0; k <= a; k++) { let fora = 0; for (let c = 0; c < k; c++) fora += g[c]; for (let c = n - (a - k); c < n; c++) fora += g[c]; const nota = fora / (tot || 1) + Math.abs(k - a / 2) / n * .05; if (!mel || nota < mel.nota) mel = { nota, k, fora: fora / (tot || 1) }; }
    if (mel.fora < .02) { e += mel.k * fr; r += falta - mel.k * fr; falta = 0; } else cima = baixo = borra = true;
  }
  const lw = w0 - e - r, W = Math.round(Math.min(lw, 760)), z = W / lw, H = Math.round(W / alvo), hp = h0 * z, ext = Math.max(0, H - hp), t = cima ? baixo ? ext / 2 : ext : baixo ? 0 : ext / 2, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H; x.imageSmoothingQuality = 'high';
  if (borra && ext > 1) { const a = Math.ceil(ext / 2) + 1, esp = (fim, k) => { const rh = a / z, q0 = document.createElement('canvas'), o = q0.getContext('2d'); q0.width = Math.max(8, Math.round(W * k)); q0.height = Math.max(4, Math.round(a * k)); o.translate(0, q0.height); o.scale(1, -1); o.drawImage(im, e, fim ? h0 - rh : 0, lw, rh, 0, 0, q0.width, q0.height); return q0; };
    /* a foto continua espelhada e vai desfocando até a borda */
    for (const fim of [0, 1]) { const dy = fim ? H - a : 0; x.drawImage(esp(fim, 1), 0, dy, W, a); const f = document.createElement('canvas'), q = f.getContext('2d'); f.width = W; f.height = a; q.imageSmoothingQuality = 'high'; q.drawImage(esp(fim, .05), 0, 0, W, a); q.globalCompositeOperation = 'destination-in'; const gr = q.createLinearGradient(0, fim ? 0 : a, 0, fim ? a : 0); gr.addColorStop(0, 'transparent'); gr.addColorStop(.45, '#000'); q.fillStyle = gr; q.fillRect(0, 0, W, a); x.drawImage(f, 0, dy); } }
  else if (ext > 0) { const f = Math.max(1, h0 * .008); if (t > 0) x.drawImage(im, e, f, lw, f, 0, 0, W, t + 1); if (ext - t > 0) x.drawImage(im, e, h0 - 2 * f, lw, f, 0, t + hp - 1, W, ext - t + 1); }
  x.drawImage(im, e, 0, lw, h0, 0, t, W, hp); return c;
}
