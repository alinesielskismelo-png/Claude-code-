/* AS PDF Writer · a folha.
   O texto é UM só, corrido, como no Google Docs: justifica, separa sílabas e passa de página sozinho.
   Caixas, post-its, imagens e adesivos ficam soltos por cima, e o texto desvia deles.
   Como: antes do texto entram calços invisíveis (float). Cada faixa da página tem o seu: na altura de uma caixa o calço ocupa
   o lugar dela; entre uma folha e outra ele ocupa a largura toda, e a linha desce para a folha seguinte. O texto nunca é cortado nem marcado. */
const FL = { w: 794, h: 1123, m: 76, topo: 72, base: 84, vao: 28 };
class Papel {
  constructor(el, n, o = {}) { this.el = el; this.n = n; this.vao = o.vao ?? FL.vao; this.fixo = o.fixo; this.n0 = o.n0 || 0; this.monta(); }
  monta() {
    const n = this.n; this.el.classList.add('papel'); this.el.dataset.cor = n.papel || 'branca'; this.el.dataset.tr = n.traco || 'lisa';
    this.el.innerHTML = `<div class="fls"></div><header class="cabn">${n.header ? `<div class="hdr">${fundoDe(n.header, 794, 190)}</div>` : ''}<div class="cabt"><h1 class="ftit" spellcheck="false" ${this.fixo ? '' : 'contenteditable="true"'} style="${n.ts || ''}">${esc(n.titulo)}</h1><p class="qd1"><span>${dataLonga(n.dia)}</span>${(n.tags || []).map(t => `<span class="tgn" style="--c:${ETQ[t]}">${t}</span>`).join('')}</p></div></header><div class="corrido"><div class="cal"></div><div class="txt" lang="pt-BR" spellcheck="false" ${this.fixo ? '' : 'contenteditable="true"'}>${n.html}</div></div><div class="soltos">${(n.obs || []).map((o, i) => this.obj(o, i)).join('')}</div>`;
    this.txt = this.el.querySelector('.txt'); this.cal = this.el.querySelector('.cal'); this.fls = this.el.querySelector('.fls');
    if (!this.fixo) { this.txt.addEventListener('input', () => this.pede()); this.el.querySelector('.ftit').addEventListener('input', () => this.pede()); this.el.querySelector('.soltos').addEventListener('pointerdown', e => this.pega(e)); }
    this.arruma();
  }
  obj(o, i) {
    const st = `left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px`, ed = this.fixo ? '' : 'contenteditable="true"';
    if (o.t === 'post') { const [k, c] = o.k.split(':'), p = PECAS[k], m = p.t(o.w, o.h); return `<div class="so" data-i="${i}" style="${st}"><svg width="${o.w}" height="${o.h}" overflow="visible">${p.d(o.w, o.h, PASTEL[c], 20, 'z' + i + ++nArte)}</svg><div class="tp${k.startsWith('t-') ? ' ce' : ''}" ${ed} lang="pt-BR" spellcheck="false" style="inset:${m[1]}px ${m[2]}px ${m[3]}px ${m[0]}px;line-height:20px">${o.html}</div></div>`; }
    if (o.t === 'caixa') return `<div class="so scx${o.sel ? ' on' : ''}" data-i="${i}" style="${st};${o.st || ''}"><div class="tc" ${ed} lang="pt-BR" spellcheck="false">${o.html}</div>${o.sel ? '<i class="p1"></i><i class="p2"></i><i class="p3"></i><i class="p4"></i>' : ''}</div>`;
    if (o.t === 'img') return `<div class="so simg" data-i="${i}" style="${st}"><img src="${FOTOS[o.k]}" alt=""></div>`;
    return `<div class="so" data-i="${i}" style="${st}">${elementoSVG(o.k, o.w, o.h)}</div>`;
  }
  pede() { cancelAnimationFrame(this.q); this.q = requestAnimationFrame(() => this.arruma()); }
  passo() { return FL.h + this.vao; }
  /* retângulos proibidos para o texto, em medida da folha */
  calcos(pags) {
    const r = [], L = FL.w - 2 * FL.m, P = this.passo(), cab = this.el.querySelector('.cabn').offsetHeight;
    r.push({ a: 0, b: cab, tudo: 1 });
    for (let i = 0; i < pags; i++) r.push({ a: i * P + FL.h - FL.base, b: (i + 1) * P + FL.topo, tudo: 1 });
    for (const o of this.n.obs || []) if (o.desvia !== 0) { const g = 20, x0 = o.x - FL.m - g, x1 = o.x + o.w - FL.m + g; if (x1 <= 0 || x0 >= L) continue; r.push({ a: o.y - 8, b: o.y + o.h + 8, e: x0 < L - x1 ? Math.max(0, x1) : 0, d: x0 < L - x1 ? 0 : Math.max(0, L - x0) }); }
    r.push(...this.ex);
    const ys = [...new Set(r.flatMap(q => [q.a, q.b]))].sort((a, b) => a - b); let s = '';
    for (let i = 0; i < ys.length - 1; i++) { const a = ys[i], b = ys[i + 1], v = r.filter(q => q.a <= a && q.b >= b), h = b - a; if (v.some(q => q.tudo)) { s += `<i style="clear:both;float:left;width:100%;height:${h}px"></i>`; continue; }
      const e = Math.max(0, ...v.map(q => q.e)), d = Math.max(0, ...v.map(q => q.d)); s += e + d > L - 90 ? `<i style="clear:both;float:left;width:100%;height:${h}px"></i>` : `<i style="clear:both;float:left;width:${e}px;height:${h}px"></i>` + (d ? `<i style="float:right;width:${d}px;height:${h}px"></i>` : ''); }
    return s;
  }
  /* título não fica sozinho no pé da folha: desce junto com o parágrafo dele */
  arruma() { this.ex = []; for (let v = 0; v < 4; v++) { this.corre(); const t = this.el.getBoundingClientRect(), k = t.width / FL.w || 1, P = this.passo(), y = (e, b) => { const r = document.createRange(); r.selectNodeContents(e); const q = r.getClientRects()[0]; return q ? ((b ? q.bottom : q.top) - t.top) / k : 0; }; const h = [...this.txt.querySelectorAll('h2')].find(h => h.nextElementSibling && Math.floor(y(h) / P) !== Math.floor(y(h.nextElementSibling) / P)); if (!h) break; const a = y(h); this.ex.push({ a: a - 6, b: (Math.floor(a / P) + 1) * P + FL.topo, tudo: 1 }); } }
  corre() {
    let p = 1; const P = this.passo();
    for (let v = 0; v < 12; v++) { const s = this.calcos(p); if (s !== this.ant) { this.cal.innerHTML = s; this.ant = s; } const u = this.fim(), k = Math.max(1, Math.ceil((u + FL.base - 1) / P)); if (k <= p) { p = k; break; } p = k; }
    const mx = Math.max(0, ...(this.n.obs || []).map(o => o.y + o.h)); p = Math.max(p, Math.ceil(mx / P)); this.pags = p; this.el.style.height = p * P - this.vao + 'px';
    this.fls.innerHTML = Array.from({ length: p }, (_, i) => `<div class="fl" style="top:${i * P}px"><span>${this.n0 + i + 1}</span></div>`).join('');
  }
  fim() { const r = document.createRange(); r.selectNodeContents(this.txt); const l = [...r.getClientRects()], t = this.el.getBoundingClientRect(), k = t.width / FL.w || 1; return l.length ? Math.max(...l.map(q => q.bottom - t.top)) / k : 0; }
  pega(e) {
    const s = e.target.closest('.so'); if (!s || e.target.closest('[contenteditable=true]') === document.activeElement && document.activeElement !== document.body) return;
    const o = this.n.obs[+s.dataset.i], k = this.el.getBoundingClientRect().width / FL.w, x = e.clientX, y = e.clientY, x0 = o.x, y0 = o.y; let an = 0;
    const m = v => { const dx = (v.clientX - x) / k, dy = (v.clientY - y) / k; if (!an && Math.hypot(dx, dy) < 4) return; an = 1; v.preventDefault(); o.x = Math.round(Math.max(0, Math.min(FL.w - o.w, x0 + dx))); o.y = Math.round(Math.max(0, y0 + dy)); s.style.left = o.x + 'px'; s.style.top = o.y + 'px'; this.pede(); };
    const u = () => { removeEventListener('pointermove', m); removeEventListener('pointerup', u); }; addEventListener('pointermove', m); addEventListener('pointerup', u);
  }
}
