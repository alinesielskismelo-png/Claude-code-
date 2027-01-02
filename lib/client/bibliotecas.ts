/** Endereço de fora usado por artefatos/as-pdf/src (base.js e docs.js) → cópia em public/as-pdf-app/. */
const PECAS: [RegExp, string][] = [
  [/\/pdf(?:\.js|js-dist)[/@]3\.11\.174\/(?:build\/)?pdf\.min\.js$/, "pdf-3.11.174.js"],
  [/\/pdf(?:\.js|js-dist)[/@]3\.11\.174\/(?:build\/)?pdf\.worker\.min\.js$/, "pdf.worker-3.11.174.js"],
  [/\/jszip[/@]3\.10\.1\/(?:dist\/)?jszip\.min\.js$/, "jszip-3.10.1.js"],
  [/\/docx-preview@0\.4\.1\/dist\/docx-preview\.min\.js$/, "docx-preview-0.4.1.js"],
  [/\/pdf-lib[/@]1\.17\.1\/(?:dist\/)?pdf-lib\.min\.js$/, "pdf-lib-1.17.1.js"],
  [/\/@aiden0z\/pptx-renderer@1\.4\.0\/dist\/aiden0z-pptx-renderer\.browser\.es\.js$/, "pptx-renderer-1.4.0.js"],
];

export function pecaDe(url: string): string | null {
  const p = PECAS.find(([r]) => r.test(url));
  return p ? `/as-pdf-app/${p[1]}` : null;
}
