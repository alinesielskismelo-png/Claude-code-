/* o motor do texto: ProseMirror, pelo Tiptap (o mesmo tipo de motor usado em editores profissionais) */
import { Editor, Extension } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyleKit } from '@tiptap/extension-text-style';
import Highlight from '@tiptap/extension-highlight';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import { TableKit } from '@tiptap/extension-table';
import { TaskList, TaskItem } from '@tiptap/extension-list';
import { Placeholder } from '@tiptap/extensions';

const Recuo = Extension.create({ name: 'recuo',
  addGlobalAttributes: () => [{ types: ['paragraph', 'heading'], attributes: { recuo: { default: 0, parseHTML: e => +e.dataset.recuo || 0, renderHTML: a => a.recuo ? { 'data-recuo': a.recuo, style: `margin-left:${a.recuo * 32}px` } : {} }, entre: { default: null, parseHTML: e => e.dataset.entre || null, renderHTML: a => a.entre ? { 'data-entre': a.entre, style: `line-height:${a.entre}` } : {} } } }],
  addCommands: () => ({ recua: d => ({ editor: e, commands: c }) => { if (e.isActive('listItem')) return d > 0 ? c.sinkListItem('listItem') : c.liftListItem('listItem'); if (e.isActive('taskItem')) return d > 0 ? c.sinkListItem('taskItem') : c.liftListItem('taskItem'); const t = e.isActive('heading') ? 'heading' : 'paragraph'; return c.updateAttributes(t, { recuo: Math.max(0, Math.min(8, (e.getAttributes(t).recuo || 0) + d)) }); }, entrelinha: v => ({ commands: c }) => c.updateAttributes('paragraph', { entre: v }) && c.updateAttributes('heading', { entre: v }) }),
  addKeyboardShortcuts() { const e = this.editor; return { Tab: () => e.isActive('table') ? e.commands.goToNextCell() : e.commands.recua(1), 'Shift-Tab': () => e.isActive('table') ? e.commands.goToPreviousCell() : e.commands.recua(-1) }; } });
export const novoEditor = ({ el, html, dica, muda, foco, sel, alinha = 'justify', extra = {} }) => new Editor({ element: el, content: html || '', injectCSS: false,
  extensions: [StarterKit.configure({ heading: { levels: [1, 2, 3] }, codeBlock: false, code: false, link: { openOnClick: false, autolink: true, defaultProtocol: 'https' }, dropcursor: { color: '#D6246E', width: 2 } }), TextAlign.configure({ types: ['heading', 'paragraph'], defaultAlignment: null }), TextStyleKit, Highlight.configure({ multicolor: true }), Subscript, Superscript, TableKit.configure({ table: { resizable: false } }), TaskList, TaskItem.configure({ nested: true }), Recuo, ...(dica ? [Placeholder.configure({ placeholder: dica })] : [])],
  editorProps: { attributes: { class: 'pm', lang: 'pt-BR', spellcheck: 'true', role: 'textbox', 'aria-multiline': 'true', 'aria-label': dica || 'Texto' }, ...extra }, onUpdate: ({ editor }) => muda?.(editor), onFocus: ({ editor }) => foco?.(editor), onTransaction: ({ editor, transaction }) => sel?.(editor, transaction) });
