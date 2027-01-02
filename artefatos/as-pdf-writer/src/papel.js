/* AS Writer · a folha A4.
   O texto é um só, corrido, como no Word: justifica, separa sílabas e passa de página sozinho.
   Caixas, post-its, imagens, setas e comentários ficam soltos por cima; o texto pode desviar deles.
   Como: antes do texto entram calços invisíveis (float). Na altura de um objeto, o calço ocupa o lugar dele;
   entre uma folha e outra, ocupa a largura toda. O texto nunca é cortado nem marcado.
   A folha é A4 horizontal por decisão dela (02/01/2027). O vertical fica pronto aqui para o dia em que ela pedir. */
const DEITADA = true;
export const CM = 96 / 2.54, PT = 96 / 72;
export const FL = DEITADA ? { w: 1123, h: 794, vao: 24 } : { w: 794, h: 1123, vao: 24 };
/* margens em centímetros, na ordem do Word: superior, direita, inferior, esquerda */
export const MODELOS = { abnt: { m: [3, 2, 2, 3], num: 'sup', entre: 1.5, pri: 1.25 }, iguais: { m: [2.5, 2.5, 2.5, 2.5], num: 'inf', entre: 1.5, pri: 0 } };
export const LAY0 = { abnt: 0, hd: 1, tt: 1, modelo: 'abnt', ...MODELOS.abnt, folha: '#FFFFFF', traco: 'lisa', corpo: 12, fonte: 'Arial, Helvetica, sans-serif', tit: { on: 0, h1: { s: 14, n: 1, cx: 1 }, h2: { s: 14, n: 1, cx: 0 }, h3: { s: 12, n: 1, cx: 0 } }, cab: '', rod: '' };
/* ABNT e header são escolhas separadas: a folha ABNT pode ter header ou não. Sem header, a ABNT também fica sem o título solto.
   Desligar a ABNT devolve o layout que a nota tinha */
export const ABNT = { abnt: 1, modelo: 'abnt', ...MODELOS.abnt, corpo: 12, tit: { on: 1, h1: { s: 14, n: 1, cx: 1 }, h2: { s: 14, n: 1, cx: 0 }, h3: { s: 12, n: 1, cx: 0 } } };
export const poeAbnt = (n, v, c) => { const hd = layDe(n, c).hd; if (v) { n.antes = n.lay || null; n.lay = { ...n.lay, ...ABNT }; } else { n.lay = { ...('antes' in n ? n.antes : n.lay) }; delete n.antes; if (layDe(n, c).abnt) n.lay.abnt = 0; } if (layDe(n, c).hd !== hd || !hd) poeHd(n, hd, c); };
export const poeHd = (n, v, c) => { n.lay = { ...n.lay, hd: v ? 1 : 0, tt: v || !layDe(n, c).abnt ? 1 : 0 }; };
export const layDe = (n, c) => ({ ...LAY0, ...(c?.lay || {}), ...(n?.lay || {}) });
export const px = l => { const [t, r, b, e] = l.m.map(x => x * CM); return { t, r, b, e, L: FL.w - e - r }; };

export class Papel {
  constructor(el, n, o = {}) { this.el = el; this.n = n; this.lay = o.lay; this.vao = o.vao ?? FL.vao; this.n0 = o.n0 || 0; this.ao = o.ao; this.txt = el.querySelector('.txt'); this.cal = el.querySelector('.cal'); this.fls = el.querySelector('.fls'); }
  get cab() { return this.el.querySelector(':scope > .cabn'); }
  pede() { if (!this.q) this.q = requestAnimationFrame(() => { this.q = 0; this.el.isConnected && this.arruma(); }); }
  passo() { return FL.h + this.vao; }
  calcos(pags) {
    const M = px(this.lay), r = [], L = M.L, P = this.passo(), i100 = t => `<i style="clear:both;float:left;width:100%;height:${t}px"></i>`;
    r.push({ a: 0, b: this.cab ? this.cab.offsetHeight : M.t, tudo: 1 });
    for (let i = 0; i < pags; i++) r.push({ a: i * P + FL.h - M.b, b: (i + 1) * P + M.t, tudo: 1 });
    for (const o of this.n.obs || []) if (o.desvia) { const g = 16, x0 = o.x - M.e - g, x1 = o.x + o.w - M.e + g; if (x1 <= 0 || x0 >= L) continue; r.push({ a: o.y - 8, b: o.y + o.h + 8, e: x0 < L - x1 ? Math.max(0, x1) : 0, d: x0 < L - x1 ? 0 : Math.max(0, L - x0) }); }
    r.push(...this.ex);
    const ys = [...new Set(r.flatMap(q => [q.a, q.b]).map(Math.round))].sort((a, b) => a - b); let s = '';
    for (let i = 0; i < ys.length - 1; i++) { const a = ys[i], b = ys[i + 1], h = b - a, v = r.filter(q => Math.round(q.a) <= a && Math.round(q.b) >= b); if (v.some(q => q.tudo)) { s += i100(h); continue; }
      const e = Math.max(0, ...v.map(q => q.e)), d = Math.max(0, ...v.map(q => q.d)); s += e + d > L - 130 ? i100(h) : `<i style="clear:both;float:left;width:${e}px;height:${h}px"></i>` + (d ? `<i style="float:right;width:${d}px;height:${h}px"></i>` : ''); }
    return s;
  }
  k() { return this.el.getBoundingClientRect().width / FL.w || 1; }
  /* título não fica sozinho no pé da folha: desce junto com o parágrafo dele */
  arruma() {
    this.ex = []; const P = this.passo(), M = px(this.lay);
    for (let v = 0; v < 6; v++) { this.corre(); const t = this.el.getBoundingClientRect(), k = this.k(), y = e => { const r = document.createRange(); r.selectNodeContents(e); const q = r.getClientRects()[0]; return q ? (q.top - t.top) / k : 0; };
      const h = [...this.txt.querySelectorAll('h1,h2,h3')].find(h => h.nextElementSibling && Math.floor(y(h) / P) !== Math.floor(y(h.nextElementSibling) / P)); if (!h) break; const a = y(h); if (a % P < 260) break; this.ex.push({ a: a - 6, b: (Math.floor(a / P) + 1) * P + M.t, tudo: 1 }); }
    this.ao?.(this.pags);
  }
  corre() {
    let p = 1; const P = this.passo(), M = px(this.lay);
    for (let v = 0; v < 14; v++) { const s = this.calcos(p); if (s !== this.ant) { this.cal.innerHTML = s; this.ant = s; } const k = Math.max(1, Math.ceil((this.fim() + M.b - 2) / P)); if (k <= p) { p = k; break; } p = k; }
    const mx = Math.max(0, ...(this.n.obs || []).map(o => o.y + o.h)); p = Math.max(p, Math.ceil((mx + 4) / P), this.n.minp || 1);
    const l = this.lay, es = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])), ch = [p, this.n0, l.num, l.cab, l.rod, l.m, !this.cab].join('|');
    if (ch !== this.ch) { this.ch = ch; this.pags = p; this.el.style.height = p * P - this.vao + 'px'; this.fls.innerHTML = Array.from({ length: p }, (_, i) => `<div class="fl" data-p="${i}" style="top:${i * P}px">${l.num ? `<span class="num ${l.num}">${this.n0 + i + 1}</span>` : ''}${l.cab && (i || !this.cab) ? `<em class="cbl">${es(l.cab)}</em>` : ''}${l.rod ? `<em class="rdp">${es(l.rod)}</em>` : ''}</div>`).join(''); }
  }
  fim() { const r = document.createRange(); r.selectNodeContents(this.txt); const t = this.el.getBoundingClientRect().top, k = this.k(); let m = 0; for (const q of r.getClientRects()) if (q.height) m = Math.max(m, q.bottom - t); return m / k; }
}
