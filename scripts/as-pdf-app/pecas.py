"""
Monta public/as-pdf-app/: as bibliotecas e as letras que o app do AS PDF usa sem internet.
Uso: python3 scripts/as-pdf-app/pecas.py <pasta node_modules com as bibliotecas>
As versões são as mesmas de artefatos/as-pdf/src (base.js e docs.js). Mudou lá, mude aqui e em lib/client/bibliotecas.ts.
"""
import base64, pathlib, re, shutil, sys, urllib.request

LIBS = pathlib.Path(sys.argv[1])
SAI = pathlib.Path(__file__).resolve().parents[2] / "public/as-pdf-app"
SAI.mkdir(parents=True, exist_ok=True)
PECAS = {
    "pdf-3.11.174.js": "pdfjs-dist/build/pdf.min.js",
    "pdf.worker-3.11.174.js": "pdfjs-dist/build/pdf.worker.min.js",
    "jszip-3.10.1.js": "jszip/dist/jszip.min.js",
    "docx-preview-0.4.1.js": "docx-preview/dist/docx-preview.min.js",
    "pdf-lib-1.17.1.js": "pdf-lib/dist/pdf-lib.min.js",
    "pptx-renderer-1.4.0.js": "@aiden0z/pptx-renderer/dist/aiden0z-pptx-renderer.browser.es.js",
}
for nome, de in PECAS.items():
    t = (LIBS / de).read_text(encoding="utf-8")
    (SAI / nome).write_text(re.sub(r"\n//# sourceMappingURL=\S+\s*$", "\n", t), encoding="utf-8")

UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36"
FAMILIAS = "https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400..800;1,400..800&family=Roboto+Slab:wght@400;700&family=Source+Serif+4:ital,wght@0,400;0,700;1,400;1,700&family=Gelasio:ital,wght@0,400;0,700;1,400;1,700&family=IBM+Plex+Sans:wght@500;600&display=swap"
pega = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": UA}), timeout=30).read()
css, sai, ja = pega(FAMILIAS).decode(), [], {}
for nome, regra in re.findall(r"/\* ([\w-]+) \*/\s*(@font-face \{.*?\})", css, re.S):
    if nome not in ("latin", "latin-ext"):
        continue
    u = re.search(r"url\((https://[^)]+)\)", regra).group(1)
    ja.setdefault(u, None)
    sai.append((regra, u))
for u in ja:
    ja[u] = "data:font/woff2;base64," + base64.b64encode(pega(u)).decode()
# A fonte variável vem repetida, uma regra por peso: junta as regras que usam o mesmo arquivo.
grupos = {}
for regra, u in sai:
    grupos.setdefault(u, []).append(regra)
final = []
for u, rs in grupos.items():
    pesos = sorted({int(n) for r in rs for n in re.search(r"font-weight: ([\d ]+);", r).group(1).split()})
    r = re.sub(r"font-weight: [\d ]+;", f"font-weight: {pesos[0]}{' ' + str(pesos[-1]) if len(pesos) > 1 else ''};", rs[0])
    final.append(r.replace(u, ja[u]))
(SAI / "letras-1.css").write_text("\n".join(final) + "\n", encoding="utf-8")
for f in sorted(SAI.iterdir()):
    print(f.stat().st_size, f.name)
