/* peças da interface: ícones, menus, janelas, datas, cores, capas */
import { createPortal } from 'preact/compat';
import { useState, useEffect, useRef, useLayoutEffect } from 'preact/hooks';
import * as L from 'lucide-preact';
import { img, av, avisa, D, iso, hoje, soma, mesAno, longa, perto, segunda, fecha, daCasa, escolheFoto, fotos, S } from './loja.js';
import { PECAS, PASTEL } from 'virtual:adesivos';

export const I = { inicio: L.House, cal: L.CalendarDays, cad: L.NotebookText, nota: L.FileText, tar: L.ListChecks, etq: L.Tag, mic: L.Mic, lixo: L.Trash2, busca: L.Search, mais: L.Plus, baixo: L.ChevronDown, dir: L.ChevronRight, esq: L.ChevronLeft, cima: L.ChevronUp, x: L.X, ok: L.Check, tres: L.Ellipsis, lapis: L.Pencil, camera: L.Camera, foto: L.Image, link: L.Link2, fora: L.ExternalLink, copia: L.Copy, des: L.Undo2, ref: L.Redo2, N: L.Bold, It: L.Italic, Su: L.Underline, Ri: L.Strikethrough, cor: L.Baseline, marca: L.Highlighter, ae: L.AlignLeft, ac: L.AlignCenter, ad: L.AlignRight, aj: L.AlignJustify, ul: L.List, ol: L.ListOrdered, todo: L.ListTodo, cit: L.TextQuote, tab: L.Table2, hr: L.Minus, ind: L.IndentIncrease, ded: L.IndentDecrease, lin: L.ListChevronsUpDown || L.AlignVerticalSpaceAround, sub: L.Subscript, sup: L.Superscript, limpa: L.RemoveFormatting, caixa: L.SquareMousePointer || L.Square, texto: L.Type, post: L.StickyNote, adesivo: L.Sticker, pag: L.File, baixa: L.Download, menuL: L.PanelLeft, desvia: L.WrapText, frente: L.BringToFront, tras: L.SendToBack, toca: L.Play, pausa: L.Pause, para: L.Square, relogio: L.Clock, local: L.MapPin, perso: L.SlidersHorizontal, move: L.GripVertical, pasta: L.Folder, move2: L.FolderInput, volta: L.RotateCcw, aj2: L.Settings2, capelo: L.GraduationCap, livro: L.BookOpen, pessoa: L.User, balanca: L.Scale, mala: L.BriefcaseBusiness, estrela: L.Star, casa: L.House, musica: L.Music, paleta: L.Palette, aviao: L.Plane, predio: L.Landmark, lamp: L.Lightbulb, move3: L.MoveVertical, rasc: L.NotebookPen, conta: L.Pipette, colar: L.ClipboardPaste, menos: L.Minus, fixa: L.Pin, formas: L.Blocks };
export const ICESP = ['capelo', 'livro', 'pessoa', 'balanca', 'predio', 'mala', 'estrela', 'casa', 'lamp', 'paleta', 'musica', 'aviao'];
export const Ic = ({ n, t = 18, e = 1.75, ...p }) => { const C = I[n] || L.Circle; return <C size={t} strokeWidth={e} aria-hidden="true" {...p} />; };
export const B = ({ ic, t, c = '', dica, children, ...p }) => <button type="button" class={'b ' + c} data-dica={dica} aria-label={children ? undefined : dica} {...p}>{ic && <Ic n={ic} t={t || 18} />}{children && <span>{children}</span>}</button>;

/* menu que abre junto do botão e nunca sai da tela */
export function Pop({ alvo, fim, c = '', lado = 'esq', children }) {
  const r = useRef(); const [p, sp] = useState(null);
  const poe = () => { const e = r.current; if (!e || !alvo) return; const a = alvo.getBoundingClientRect ? alvo.getBoundingClientRect() : alvo, w = e.offsetWidth, h = e.offsetHeight, H = innerHeight, W = innerWidth; let x = lado === 'dir' ? a.right - w : a.left, y = a.bottom + 6; if (y + h > H - 8) y = a.top - h - 6 >= 8 ? a.top - h - 6 : Math.max(8, H - h - 8); x = Math.max(8, Math.min(x, W - w - 8)); sp(q => q && q.x === x && q.y === y ? q : { x, y }); };
  useLayoutEffect(poe);
  useEffect(() => { const f = e => { if (!r.current?.contains(e.target) && !alvo?.contains?.(e.target) && !e.target.closest?.('.pop')) fim(); }, k = e => { if (e.key === 'Escape') { e.stopPropagation(); fim(); alvo?.focus?.(); } }; addEventListener('pointerdown', f, true); addEventListener('keydown', k, true); addEventListener('resize', fim); return () => { removeEventListener('pointerdown', f, true); removeEventListener('keydown', k, true); removeEventListener('resize', fim); }; }, []);
  return createPortal(<div ref={r} class={'pop ' + c} style={p ? { left: p.x, top: p.y } : { left: 0, top: 0, visibility: 'hidden' }} onMouseDown={e => { if (!e.target.closest('input,textarea')) e.preventDefault(); }}>{children}</div>, document.body);
}
export function usePop() { const [a, s] = useState(null); return { a, abre: e => { const t = e.currentTarget; s(v => v ? null : t); }, fim: () => s(null) }; }
export const It = ({ ic, children, on, c = '', cor, ...p }) => <button type="button" role="menuitem" class={'it ' + c} {...p}>{cor ? <i class="bol" style={{ background: cor }} /> : ic && <Ic n={ic} t={17} />}<span>{children}</span>{on && <Ic n="ok" t={16} c="ok" class="okk" />}</button>;
export function Menu({ ic = 'tres', dica = 'Mais opções', c = 'bi', lado = 'dir', itens, children, pc }) {
  const m = usePop(); return <><button type="button" class={'b ' + c + (m.a ? ' on' : '')} data-dica={m.a ? undefined : dica} aria-label={children && !/(^| )(bi|tn|sel)/.test(c) ? undefined : dica} aria-haspopup="menu" aria-expanded={!!m.a} onClick={e => { e.stopPropagation(); e.preventDefault(); m.abre(e); }}>{children || <Ic n={ic} />}</button>
    {m.a && <Pop alvo={m.a} fim={m.fim} lado={lado} c={pc}><div role="menu" class="mn">{(typeof itens === 'function' ? itens(m.fim) : itens).map((i, k) => !i ? null : i === '-' ? <hr key={k} /> : i.tt ? <p key={k}>{i.tt}</p> : i.el ? i.el : <It key={k} ic={i.ic} cor={i.cor} on={i.on} c={i.c} onClick={e => { e.stopPropagation(); m.fim(); i.f(); }}>{i.t}</It>)}</div></Pop>}</>;
}
/* seletor com a cara do resto */
export function Sel({ v, op, muda, c = '', lado = 'esq', vazio = 'Escolher', rot }) { const o = op.find(x => x.v === v); return <Menu c={'sel ' + c} lado={lado} dica={rot} itens={op.map(x => x === '-' ? x : ({ t: x.t, cor: x.cor, on: x.v === v, f: () => muda(x.v), c: x.c }))}>{<><span class="sv">{o?.cor && <i class="bol" style={{ background: o.cor }} />}{o ? o.t : vazio}</span><Ic n="baixo" t={15} /></>}</Menu>; }

export function Janela({ t, c = '', pe, children, fim = fecha, seg }) {
  const r = useRef(), ant = useRef(document.activeElement);
  useLayoutEffect(() => { const e = r.current; (e.querySelector('[autofocus]') || e).focus(); const k = v => { if (v.key === 'Escape' && !document.querySelector('.pop')) (seg || fim)(); if (v.key === 'Tab') { const f = [...e.querySelectorAll('button,input,textarea,[contenteditable=true],select')].filter(x => !x.disabled && x.offsetParent); if (!f.length) return; const a = f[0], z = f.at(-1); if (v.shiftKey && document.activeElement === a) { z.focus(); v.preventDefault(); } else if (!v.shiftKey && document.activeElement === z) { a.focus(); v.preventDefault(); } } }; addEventListener('keydown', k); return () => { removeEventListener('keydown', k); ant.current?.focus?.(); }; }, []);
  const d = useRef(0);
  return createPortal(<div class="veu" onPointerDown={e => d.current = e.target === e.currentTarget} onClick={e => e.target === e.currentTarget && d.current && (seg || fim)()}><section ref={r} tabIndex={-1} role="dialog" aria-modal="true" aria-label={t} class={'jan ' + c}><header><h2>{t}</h2><button type="button" class="b bi" aria-label="Fechar" onClick={fim}><Ic n="x" t={20} /></button></header><div class="jc">{children}</div>{pe && <footer>{pe}</footer>}</section></div>, document.body);
}
export const Campo = ({ r, children, c = '' }) => <label class={'cp ' + c}><span>{r}</span>{children}</label>;
export function Aviso() { const v = av.v; if (!v) return null; return createPortal(<div class="avs" key={v.k} role="status"><span>{v.t}</span>{v.des && <button type="button" onClick={() => { const d = v.des; av.v = null; d(); avisa(); }}>Desfazer</button>}</div>, document.body); }

/* calendário pequeno, para escolher o dia */
export function MiniMes({ v, muda, marca, c = '' }) {
  const [m, sm] = useState((v || hoje()).slice(0, 7)); useEffect(() => { v && sm(v.slice(0, 7)); }, [v]);
  const i = segunda(m + '-01'), ds = Array.from({ length: 42 }, (_, k) => soma(i, k)), an = n => { const d = D(m + '-15'); d.setMonth(d.getMonth() + n); sm(iso(d).slice(0, 7)); };
  return <div class={'mm ' + c}><header><b>{mesAno(m + '-01')}</b><button type="button" class="b bi pq" aria-label="Mês anterior" onClick={() => an(-1)}><Ic n="esq" t={17} /></button><button type="button" class="b bi pq" aria-label="Próximo mês" onClick={() => an(1)}><Ic n="dir" t={17} /></button></header><div class="ms">{['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((x, k) => <i key={k}>{x}</i>)}</div><div class="md">{ds.slice(0, ds[35].slice(0, 7) === m ? 42 : 35).map(d => <button type="button" key={d} aria-label={longa(d)} class={(d.slice(0, 7) !== m ? 'fo ' : '') + (d === hoje() ? 'hj ' : '') + (d === v ? 'on' : '')} onClick={() => muda(d)}>{+d.slice(8)}{marca?.(d) ? <u /> : null}</button>)}</div></div>;
}
export function DataBtn({ v, muda, vazio = 'Escolher o dia', c = '', limpa, curto }) { const m = usePop(); return <><button type="button" class={'b sel ' + c + (v ? '' : ' vz')} onClick={m.abre}><Ic n="cal" t={16} /><span class="sv">{v ? (curto ? perto(v) : longa(v)) : vazio}</span></button>{m.a && <Pop alvo={m.a} fim={m.fim}><MiniMes v={v} muda={d => { muda(d); m.fim(); }} />{limpa && v && <button type="button" class="it" onClick={() => { muda(''); m.fim(); }}><Ic n="x" t={16} /><span>Sem data</span></button>}</Pop>}</>; }
export const HORAS = Array.from({ length: 96 }, (_, i) => `${String(i >> 2).padStart(2, '0')}:${['00', '15', '30', '45'][i % 4]}`);

/* cores: básicas e a roda */
export const BASICAS = ['#1A2150', '#5A607E', '#9E1F55', '#D6246E', '#C0392B', '#B8530F', '#8A6A14', '#1F6B52', '#0F7C80', '#22559C', '#3D3FA8', '#7B3FA0'];
export const MARCAS = ['#FFE98A', '#FFD0E0', '#CFE6FB', '#CDEBD6', '#E2D5FA', '#FFD9B5'];
export const PAPEIS = { rosa: '#FFC9D8', amarelo: '#FDEB9B', azul: '#C3E1F7', verde: '#C6E8CF', lilas: '#DCCDF5', laranja: '#FFD5B0' };
const hsv = (h, s, v) => { const f = n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))); }; return '#' + [f(5), f(3), f(1)].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase(); };
const paraHsv = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), m = Math.max(r, g, b), d = m - Math.min(r, g, b); return [d ? 60 * (m === r ? ((g - b) / d + 6) % 6 : m === g ? (b - r) / d + 2 : (r - g) / d + 4) : 0, m ? d / m : 0, m]; };
export function Roda({ v = '#9E1F55', muda }) {
  const [q, sq] = useState(() => paraHsv(/^#[0-9a-f]{6}$/i.test(v) ? v : '#9E1F55')), [h, s, w] = q, c = hsv(h, s, w), [tx, stx] = useState(c);
  const poe = n => { sq(n); const k = hsv(...n); stx(k); muda(k); }, arr = (e, f) => { const el = e.currentTarget, g = v => { const r = el.getBoundingClientRect(); f((v.clientX - r.left - r.width / 2) / (r.width / 2), (v.clientY - r.top - r.height / 2) / (r.height / 2), (v.clientX - r.left) / r.width); }; g(e); const u = () => { removeEventListener('pointermove', g); removeEventListener('pointerup', u); }; addEventListener('pointermove', g); addEventListener('pointerup', u); e.preventDefault(); };
  const a = h * Math.PI / 180;
  return <div class="roda"><div class="rd" onPointerDown={e => arr(e, (x, y) => poe([(Math.atan2(y, x) * 180 / Math.PI + 360) % 360, Math.min(1, Math.hypot(x, y)), w]))}><i style={{ left: 50 + Math.cos(a) * s * 50 + '%', top: 50 + Math.sin(a) * s * 50 + '%', background: c }} /></div><div class="rv" style={{ '--c': hsv(h, s, 1) }} onPointerDown={e => arr(e, (x, y, z) => poe([h, s, Math.max(0, Math.min(1, z))]))}><i style={{ left: w * 100 + '%', background: c }} /></div><div class="rh"><i style={{ background: c }} /><input value={tx} aria-label="Código da cor" maxLength={7} onInput={e => { const t = e.target.value; stx(t); if (/^#[0-9a-f]{6}$/i.test(t)) { sq(paraHsv(t)); muda(t.toUpperCase()); } }} /></div></div>;
}
export function Cores({ v, muda, lista = BASICAS, sem, fim }) { const [r, sr] = useState(false); return <div class="crs">{r ? <><Roda v={v} muda={muda} /><button type="button" class="it" onClick={() => sr(false)}><Ic n="esq" t={16} /><span>Cores básicas</span></button></> : <><div class="cg">{lista.map(c => <button type="button" key={c} class={v === c ? 'on' : ''} style={{ background: c }} aria-label={'Cor ' + c} onClick={() => { muda(c); fim?.(); }}>{v === c && <Ic n="ok" t={15} e={2.6} />}</button>)}</div><button type="button" class="it" onClick={() => sr(true)}><i class="bol arco" /><span>Roda de cores</span></button>{sem && <button type="button" class="it" onClick={() => { muda(null); fim?.(); }}><Ic n="limpa" t={16} /><span>{sem}</span></button>}</>}</div>; }
export function CorBtn({ v, muda, lista, rot, sem }) { const m = usePop(); return <><button type="button" class="b sel" aria-label={rot} onClick={m.abre}><i class="bol gr" style={{ background: v || 'transparent' }} /><Ic n="baixo" t={15} /></button>{m.a && <Pop alvo={m.a} fim={m.fim}><Cores v={v} muda={muda} lista={lista} sem={sem} /></Pop>}</>; }

/* capa do caderno: o material é textura de verdade; a cor entra por cima e pode ser qualquer uma */
const clara = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return r * .299 + g * .587 + b * .114 > 150; };
export const TINTAS = { ouro: 'Dourado', prata: 'Prateado', rose: 'Rosé', claro: 'Creme', escuro: 'Marinho' };
export const LETRAS = { serif: 'Georgia', times: 'Times', sans: 'Arial', fina: 'Desenhada' };
export function Capa({ c, nome = '', w, cls = '' }) {
  const t = c.t, tec = t === 'couro' ? 'couro' : 'linho', T = <b class="cn" lang="pt-BR">{nome}</b>;
  return <span class={`capa c-${t} l-${c.letra || 'ouro'} f-${c.fonte || 'serif'} ${cls}${clara(c.cor || '#FFFFFF') ? ' lum' : ''}`} style={{ '--k': c.cor, width: w }}>
    <span class="cm">{t === 'arte' || t === 'marmore' || t === 'foto' ? <img src={img(c.img)} alt="" draggable={false} /> : <i class="tec" style={{ backgroundImage: `url(${img(tec)})` }} />}
      {t === 'marmore' && <i class="lomb" style={{ backgroundImage: `url(${img('linho')})` }} />}
      {(t === 'arte' || t === 'foto') && <i class="cinta" style={{ backgroundImage: `url(${img('linho')})` }}>{T}</i>}{t === 'marmore' && <i class="rot">{T}</i>}{(t === 'linho' || t === 'couro') && <i class="grav">{T}</i>}
      <i class="brilho" />{c.elastico ? <i class="elas" /> : null}</span></span>;
}
/* header: obra, foto dela ou link */
export const Header = ({ h, c = '', children }) => <div class={'hd ' + c} style={{ backgroundImage: h?.k ? `url("${img(h.k)}")` : 'none', backgroundPosition: `50% ${h?.y ?? 50}%` }}>{children}</div>;
export const OBRAS = { 'h-ilha': 'Monet, Île aux Orties', 'h-lago': 'Turner, Lago de Zug', 'h-sena': 'Monet, Manhã no Sena', 'h-trigo': 'Van Gogh, Campo de trigo com ciprestes', 'h-jardim': 'Monet, Jardim em Sainte-Adresse', 'h-veneza': 'Turner, Veneza', 'h-neve': 'Monet, Palheiros', 'h-onda': 'Hokusai, A grande onda', 'h-rio': 'Bingham, Rio Missouri', 'h-oliveiras': 'Van Gogh, Oliveiras', 'h-irises': 'Korin, Íris em Yatsuhashi', 'h-bosque': 'Pissarro, Bosque', 'h-vale': 'Bierstadt, Montanhas Rochosas' };
export const minhas = () => Object.keys(fotos).filter(k => k !== 'perfil');
export function EscolheHeader({ v, muda, prop = 'h-' }) {
  const [u, su] = useState(''); const nomes = prop === 'h-' ? OBRAS : {};
  return <div class="eh"><div class="eg">{minhas().map(k => <button type="button" key={k} class={v === k ? 'on' : ''} aria-label="Imagem minha" onClick={() => muda(k)}><img src={img(k)} alt="" /></button>)}{daCasa(prop).map(k => <button type="button" key={k} class={v === k ? 'on' : ''} data-dica={nomes[k]} aria-label={nomes[k] || k} onClick={() => muda(k)}><img src={img(k)} alt="" loading="lazy" /></button>)}</div>
    <div class="eb"><B ic="foto" c="cl" onClick={async () => { const f = await escolheFoto(); f && muda(f.f); }}>Minha imagem</B><form onSubmit={e => { e.preventDefault(); /^https?:\/\/\S+$/.test(u) && muda(u); su(''); }}><Ic n="link" t={16} /><input value={u} placeholder="Colar o endereço de uma imagem" aria-label="Endereço da imagem" onInput={e => su(e.target.value)} />{u && <button type="submit" class="b pq mg">Usar</button>}</form></div></div>;
}
/* post-its do AS PDF, já aprovados por ela */
let nz = 0;
export function PostPeca({ k, c, w, h }) { const p = PECAS[k] || PECAS.dobra, r = useRef('p' + ++nz); return <svg width={w} height={h} overflow="visible" aria-hidden="true" dangerouslySetInnerHTML={{ __html: p.d(w, h, PASTEL[c] || PASTEL.rosa, 22, r.current) }} />; }
export const margem = (k, w, h) => (PECAS[k] || PECAS.dobra).t(w, h);
export const Caixinha = ({ v, muda, rot }) => <button type="button" role="checkbox" aria-checked={!!v} aria-label={rot} class={'cx' + (v ? ' on' : '')} onClick={e => { e.stopPropagation(); muda(!v); }}>{v ? <Ic n="ok" t={13} e={3} /> : null}</button>;
export const Etq = ({ e, x }) => e && <span class="etq" style={{ '--c': e.cor }}>{e.nome}{x && <button type="button" aria-label={'Tirar ' + e.nome} onClick={x}><Ic n="x" t={12} e={2.4} /></button>}</span>;
export const Vazio = ({ ic, t, children }) => <div class="vaz"><i><Ic n={ic} t={24} /></i><b>{t}</b>{children}</div>;
