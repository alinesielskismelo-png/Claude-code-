/* o motor do texto: ProseMirror, pelo Tiptap (o mesmo tipo de motor usado em editores profissionais) */
import { Editor, Extension } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import { TextStyleKit } from '@tiptap/extension-text-style';
import Highlight from '@tiptap/extension-highlight';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import { TableKit } from '@tiptap/extension-table';
import { TaskList, TaskItem } from '@tiptap/extension-list';
import { Placeholder } from '@tiptap/extensions';

const TP = ['paragraph', 'heading'], num = (e, k) => e.dataset[k] ? +e.dataset[k] : null;
/* o que o Word faz com o parágrafo: recuo, primeira linha, espaço entre linhas, borda, fundo e largura própria */
const ATR = { recuo: [v => `margin-left:${v * 1.25}cm`], entre: [v => `line-height:${v}`, 1], pri: [v => `text-indent:${v}cm`, 1], depois: [v => `margin-bottom:${v}pt`, 1], borda: [v => v, 1], fundo: [v => `background:${v}`, 1], esq: [v => `margin-left:${v}px`], dir: [v => `margin-right:${v}px`] };
const Bloco = Extension.create({ name: 'bloco',
  addGlobalAttributes: () => [{ types: TP, attributes: Object.fromEntries(Object.entries(ATR).slice(0, 6).map(([k, [css]]) => [k, { default: null, parseHTML: e => k === 'borda' || k === 'fundo' ? e.dataset[k] || null : num(e, k), renderHTML: a => { const v = a[k]; if (v == null || v === '' || v === 0 && k !== 'pri' && k !== 'depois') return {}; if (k === 'borda') { const [t, c, l] = v.split('|'), b = `${l}px solid ${c}`; return { 'data-borda': v, class: 'bdp', style: t === 'tudo' ? `border:${b};padding:6px 10px` : t === 'esq' ? `border-left:${b};padding-left:12px` : t === 'baixo' ? `border-bottom:${b};padding-bottom:4px` : `border-top:${b};padding-top:6px` }; } return { ['data-' + k]: v, style: css(v), ...(k === 'fundo' ? { class: 'fdp' } : {}) }; } }])) }, { types: [...TP, 'bulletList', 'orderedList', 'taskList', 'blockquote'], attributes: Object.fromEntries(['esq', 'dir'].map(k => [k, { default: null, parseHTML: e => num(e, k), renderHTML: a => a[k] ? { ['data-' + k]: a[k], style: ATR[k][0](a[k]) } : {} }])) }],
  addCommands: () => ({ bloco: o => ({ tr, state, dispatch }) => { const { from, to } = tr.selection; let n = 0; state.doc.nodesBetween(from, to, (x, p) => { if (TP.includes(x.type.name)) { n++; dispatch && tr.setNodeMarkup(p, undefined, { ...x.attrs, ...(typeof o === 'function' ? o(x.attrs) : o) }); } }); return n > 0; },
    /* moldura: largura própria para os blocos a..b, sem mexer no resto do texto */
    moldura: (a, b, o) => ({ tr, state, dispatch }) => { let i = 0; state.doc.forEach((x, p) => { if (i >= a && i <= b && 'esq' in x.attrs) dispatch && tr.setNodeMarkup(p, undefined, { ...x.attrs, ...(typeof o === 'function' ? o(x.attrs) : o) }); i++; }); return true; },
    recua: d => ({ editor: e, commands: c }) => { if (e.isActive('listItem')) return d > 0 ? c.sinkListItem('listItem') : c.liftListItem('listItem'); if (e.isActive('taskItem')) return d > 0 ? c.sinkListItem('taskItem') : c.liftListItem('taskItem'); return c.bloco(a => ({ recuo: Math.max(0, Math.min(8, (a.recuo || 0) + d)) || null })); } }),
  addKeyboardShortcuts() { const e = this.editor; return { Tab: () => e.isActive('table') ? e.commands.goToNextCell() : e.commands.recua(1), 'Shift-Tab': () => e.isActive('table') ? e.commands.goToPreviousCell() : e.commands.recua(-1) }; } });
/* sublinhado com cor, desenho e espessura; marca-texto com desenho. Tudo convive na mesma palavra */
const at = k => ({ default: null, parseHTML: e => e.getAttribute('data-' + k) });
const Sublinha = Underline.extend({ addAttributes: () => ({ cor: { ...at('cor'), renderHTML: a => a.cor ? { 'data-cor': a.cor } : {} }, est: { ...at('est'), renderHTML: a => a.est ? { 'data-est': a.est } : {} }, esp: { ...at('esp'), renderHTML: a => a.esp ? { 'data-esp': a.esp } : {} } }),
  renderHTML: ({ mark: m, HTMLAttributes: h }) => ['u', { ...h, style: `text-decoration:underline ${m.attrs.est || 'solid'} ${m.attrs.cor || 'currentColor'} ${m.attrs.esp || 1}px` }, 0] });
const Marca = Highlight.extend({ addAttributes() { return { ...this.parent?.(), color: { default: null, parseHTML: e => e.getAttribute('data-color') || e.style.backgroundColor }, est: at('est') }; },
  renderHTML: ({ mark: { attrs: { color: c, est } } }) => ['mark', { 'data-color': c, ...(est ? { 'data-est': est } : {}), style: est === 'meio' ? `background:linear-gradient(transparent 52%,${c} 52%,${c} 92%,transparent 92%)` : `background-color:${c}` }, 0] }).configure({ multicolor: true });
export const novoEditor = ({ el, html, dica, muda, foco, sel, alinha = 'justify', extra = {} }) => new Editor({ element: el, content: html || '', injectCSS: false,
  extensions: [StarterKit.configure({ heading: { levels: [1, 2, 3] }, codeBlock: false, code: false, underline: false, link: { openOnClick: false, autolink: true, defaultProtocol: 'https' }, dropcursor: { color: '#D6246E', width: 2 } }), TextAlign.configure({ types: ['heading', 'paragraph'], defaultAlignment: null }), TextStyleKit, Marca, Sublinha, Subscript, Superscript, TableKit.configure({ table: { resizable: false } }), TaskList, TaskItem.configure({ nested: true }), Bloco, ...(dica ? [Placeholder.configure({ placeholder: dica })] : [])],
  editorProps: { attributes: { class: 'pm', lang: 'pt-BR', spellcheck: 'true', role: 'textbox', 'aria-multiline': 'true', 'aria-label': dica || 'Texto' }, ...extra }, onUpdate: ({ editor }) => muda?.(editor), onFocus: ({ editor }) => foco?.(editor), onTransaction: ({ editor, transaction }) => sel?.(editor, transaction) });
