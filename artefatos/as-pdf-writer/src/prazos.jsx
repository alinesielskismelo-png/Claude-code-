/* prazos do espaço em contagem regressiva. O anel esvazia do dia em que o prazo foi criado até o dia dele; no dia fica cheio e, à meia-noite, sai do quadro */
import { S, muda, cad, hoje, soma, janela, aviso, D, curta, id, iso } from './loja.js';
import { Ic, B, Menu } from './ui.jsx';
import { useRef } from 'preact/hooks';
import { Tsec, Setas } from './casa.jsx';

const dias = (a, b) => Math.round((D(b) - D(a)) / 864e5);
export const espEv = e => cad(e.cad)?.esp || e.esp || '';
export const prazosDe = ({ e, c }) => S.eventos.filter(v => v.tipo === 'prazo' && !v.feito && v.dia >= hoje() && (c ? v.cad === c : espEv(v) === e)).sort((a, b) => a.dia.localeCompare(b.dia) || (a.h0 || '').localeCompare(b.h0 || ''));
const Anel = ({ n, f, t }) => { const e = t > 70 ? 7 : 6, r = (t - e) / 2, c = 2 * Math.PI * r, v = n ? Math.max(.035, Math.min(1, f)) : 1; return <svg width={t} height={t} viewBox={`0 0 ${t} ${t}`} aria-hidden="true"><circle cx={t / 2} cy={t / 2} r={r} fill="none" class="atr" stroke-width={e} /><circle cx={t / 2} cy={t / 2} r={r} fill="none" class="aco" stroke-width={e} stroke-linecap={v === 1 ? 'butt' : 'round'} stroke-dasharray={`${c * v} ${c}`} transform={`rotate(-90 ${t / 2} ${t / 2})`} /></svg>; };
export function Prazo({ v, lin }) {
  const h = hoje(), n = dias(h, v.dia), ini = v.criado ? iso(new Date(v.criado)) : h, tot = Math.max(1, dias(ini, v.dia)), ab = () => janela('evento', { e: v }), t = lin ? 54 : 84;
  return <article class={'pz' + (lin ? ' pzl' : '') + (n ? '' : ' hj')}><button type="button" onClick={ab} aria-label={`${v.t}: ${n ? n + (n > 1 ? ' dias' : ' dia') : 'hoje'}`}><span class="pza" style={{ width: t, height: t }}><Anel n={n} f={n / tot} t={t} /><span>{n ? <><b>{n}</b><small>{n > 1 ? 'dias' : 'dia'}</small></> : <b class="h">Hoje</b>}</span></span><span class="pzt"><b>{v.t}</b><small>{curta(v.dia)}</small></span></button><Menu c="bi pq mais" itens={[{ t: 'Editar', ic: 'lapis', f: ab }, { t: 'Concluir', ic: 'ok', f: () => { muda(() => { v.feito = 1; }); aviso('Prazo concluído', () => muda(() => { v.feito = 0; })); } }, '-', { t: 'Excluir', ic: 'lixo', c: 'rm', f: () => apagaPrazo(v) }]} /></article>;
}
export function QPrazos({ e, c }) { const r = useRef(), L = prazosDe({ e, c }), novo = () => janela('evento', { tipo: 'prazo', cad: c || '', esp: e || '' }); return <section class={'q qpz' + (c ? ' pzc' : '')}><Tsec k="prazos" t="Prazos">{!c && <Setas r={r} />}<B ic="mais" c="bi" dica="Novo prazo" onClick={novo} /></Tsec><div class="qd" ref={r}>{L.map(v => <Prazo key={v.id} v={v} lin={!!c} />)}{!L.length && <button type="button" class="evz" onClick={novo}><Ic n="mais" t={18} /><span>Prazo</span></button>}</div></section>; }
/* lembretes do prazo viram tarefas no dia escolhido, sem repetir */
export const AVISOS = [[0, 'No dia'], [1, '1 dia antes'], [3, '3 dias antes'], [7, '1 semana antes']];
export function ligaAvisos(s, v) { const A = v.avisos || []; s.lembretes = s.lembretes.filter(t => t.pz !== v.id || t.ok); A.forEach(n => { const d = soma(v.dia, -n); if (d >= hoje() && !s.lembretes.some(t => t.pz === v.id && t.dia === d)) s.lembretes.push({ id: id('t'), pz: v.id, per: 'dia', t: n ? `${v.t}: ${n === 1 ? 'falta 1 dia' : n === 7 ? 'falta 1 semana' : `faltam ${n} dias`}` : `${v.t}: é hoje`, dia: d, hora: '', ok: 0, esp: espEv(v), cad: v.cad || '' }); }); }
export function apagaPrazo(v) { const a = [S.eventos, S.lembretes]; muda(s => { s.eventos = s.eventos.filter(x => x.id !== v.id); s.lembretes = s.lembretes.filter(t => t.pz !== v.id || t.ok); }); aviso('Prazo excluído', () => muda(s => { [s.eventos, s.lembretes] = a; })); }
