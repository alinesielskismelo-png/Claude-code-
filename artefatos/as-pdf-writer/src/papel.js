/* AS PDF Writer · a folha.
   O texto é um só, corrido, como no Google Docs: justifica, separa sílabas e passa de página sozinho.
   Caixas, post-its, imagens e adesivos ficam soltos por cima, e o texto desvia deles.
   Como: antes do texto entram calços invisíveis (float). Na altura de um objeto, o calço ocupa o lugar dele;
   entre uma folha e outra, ocupa a largura toda. O texto nunca é cortado nem marcado. */
export const FL = { w: 794, h: 1123, m: 76, topo: 72, base: 84, vao: 24 };
export class Papel {
  constructor(el, n, o = {}) { this.el = el; this.n = n; this.vao = o.vao ?? FL.vao; this.n0 = o.n0 || 0; this.ao = o.ao; this.txt = el.querySelector('.txt'); this.cal = el.querySelector('.cal'); this.fls = el.querySelector('.fls'); this.cab = el.querySelector('.cabn'); }
  pede() { if (!this.q) this.q = requestAnimationFrame(() => { this.q = 0; this.el.isConnected && this.arruma(); }); }
  passo() { return FL.h + this.vao; }
  calcos(pags) {
    const r = [], L = FL.w - 2 * FL.m, P = this.passo(), i100 = t => `<i style="clear:both;float:left;width:100%;height:${t}px"></i>`;
    r.push({ a: 0, b: this.cab.offsetHeight, tudo: 1 });
    for (let i = 0; i < pags; i++) r.push({ a: i * P + FL.h - FL.base, b: (i + 1) * P + FL.topo, tudo: 1 });
    for (const o of this.n.obs || []) if (o.desvia) { const g = 18, x0 = o.x - FL.m - g, x1 = o.x + o.w - FL.m + g; if (x1 <= 0 || x0 >= L) continue; r.push({ a: o.y - 8, b: o.y + o.h + 8, e: x0 < L - x1 ? Math.max(0, x1) : 0, d: x0 < L - x1 ? 0 : Math.max(0, L - x0) }); }
    r.push(...this.ex);
    const ys = [...new Set(r.flatMap(q => [q.a, q.b]).map(Math.round))].sort((a, b) => a - b); let s = '';
    for (let i = 0; i < ys.length - 1; i++) { const a = ys[i], b = ys[i + 1], h = b - a, v = r.filter(q => Math.round(q.a) <= a && Math.round(q.b) >= b); if (v.some(q => q.tudo)) { s += i100(h); continue; }
      const e = Math.max(0, ...v.map(q => q.e)), d = Math.max(0, ...v.map(q => q.d)); s += e + d > L - 110 ? i100(h) : `<i style="clear:both;float:left;width:${e}px;height:${h}px"></i>` + (d ? `<i style="float:right;width:${d}px;height:${h}px"></i>` : ''); }
    return s;
  }
  k() { return this.el.getBoundingClientRect().width / FL.w || 1; }
  /* título não fica sozinho no pé da folha: desce junto com o parágrafo dele */
  arruma() {
    this.ex = []; const P = this.passo();
    for (let v = 0; v < 6; v++) { this.corre(); const t = this.el.getBoundingClientRect(), k = this.k(), y = e => { const r = document.createRange(); r.selectNodeContents(e); const q = r.getClientRects()[0]; return q ? (q.top - t.top) / k : 0; };
      const h = [...this.txt.querySelectorAll('h1,h2,h3')].find(h => h.nextElementSibling && Math.floor(y(h) / P) !== Math.floor(y(h.nextElementSibling) / P)); if (!h) break; const a = y(h); if (a % P < 300) break; this.ex.push({ a: a - 6, b: (Math.floor(a / P) + 1) * P + FL.topo, tudo: 1 }); }
    this.ao?.(this.pags);
  }
  corre() {
    let p = 1; const P = this.passo();
    for (let v = 0; v < 14; v++) { const s = this.calcos(p); if (s !== this.ant) { this.cal.innerHTML = s; this.ant = s; } const k = Math.max(1, Math.ceil((this.fim() + FL.base - 1) / P)); if (k <= p) { p = k; break; } p = k; }
    const mx = Math.max(0, ...(this.n.obs || []).map(o => o.y + o.h)); p = Math.max(p, Math.ceil((mx + 10) / P));
    if (p !== this.pags || !this.fls.firstChild) { this.pags = p; this.el.style.height = p * P - this.vao + 'px'; this.fls.innerHTML = Array.from({ length: p }, (_, i) => `<div class="fl" style="top:${i * P}px"><span>${this.n0 + i + 1}</span></div>`).join(''); }
  }
  fim() { const r = document.createRange(); r.selectNodeContents(this.txt); const t = this.el.getBoundingClientRect().top, k = this.k(); let m = 0; for (const q of r.getClientRects()) if (q.height) m = Math.max(m, q.bottom - t); return m / k; }
}
