"""Monta o bloco do Estágio para dentro do Painel (estagio-bloco.html).

O bloco entra antes do ÚLTIMO </body> do Painel, entre <!--ESTAGIO:INICIO--> e <!--ESTAGIO:FIM-->.
Ele cria a seção <div class="page" id="view-estagio"> no <main>, tira o "em breve" do item
"Estágio" do menu e mostra a página quando o endereço é #estagio (o Painel guarda as rotas
dentro do próprio escopo, então o bloco cuida da sua página, como o da Espiritualidade).

O CSS é o mesmo da página própria, com três ajustes para conviver com o Painel:
- todo seletor ganha o prefixo "#view-estagio.page" (vence as regras gerais do Painel);
- os elementos do Estágio voltam ao padrão do navegador antes das regras do Estágio
  (all:revert), para nenhum estilo geral do Painel (inputs, títulos, letras) vazar para dentro;
- as larguras (@media) viram @container, medidas na largura da área do Painel.
"""
import pathlib
import re

d = pathlib.Path(__file__).parent
css = (d / "estagio.css").read_text()
html = (d / "estagio.html").read_text()
js = (d / "estagio.js").read_text()

P = "#view-estagio.page"
# largura da página própria (viewport) -> largura do conteúdo (sem os 28 px de cada lado)
CONT = {1180: 1124, 1056: 1000, 960: 904, 936: 880, 760: 704, 436: 380}


def split_top(s, ch=","):
    out, depth, cur = [], 0, ""
    for c in s:
        if c in "([":
            depth += 1
        elif c in ")]":
            depth -= 1
        if c == ch and depth == 0:
            out.append(cur)
            cur = ""
        else:
            cur += c
    out.append(cur)
    return out


def prefixar(sel):
    sel = sel.strip()
    if re.match(r"^(html|body)\b", sel):
        return None
    return P + " " + sel


def importante(sel, decls):
    """font-family sempre !important (o Painel força a fonte com !important);
    nos títulos h1-h3 também peso, tamanho, estilo e espaçamento."""
    props = {"font-family"}
    if re.search(r"(^|[\s,>+~(])h[123]\b", sel):
        props |= {"font-weight", "font-size", "font-style", "letter-spacing"}
    out = []
    for dcl in split_top(decls, ";"):
        if not dcl.strip():
            continue
        k = dcl.split(":", 1)[0].strip().lower()
        if k in props and "!important" not in dcl:
            dcl = dcl.rstrip() + " !important"
        out.append(dcl.strip())
        if k == "font" and "inherit" not in dcl:
            # o atalho font fica normal (para não atropelar tamanhos); só a família ganha !important
            t = dcl.split(":", 1)[1].split()
            n = next(i for i, x in enumerate(t) if "px" in x)
            out.append("font-family:" + " ".join(t[n + 1:]) + " !important")
    return ";".join(out)


def processar(s):
    s = re.sub(r"/\*.*?\*/", "", s, flags=re.S)
    out, i = [], 0
    while i < len(s):
        j = s.find("{", i)
        if j < 0:
            break
        head = s[i:j].strip()
        # acha o fecha-chave correspondente
        depth, k = 0, j
        while True:
            if s[k] == "{":
                depth += 1
            elif s[k] == "}":
                depth -= 1
                if depth == 0:
                    break
            k += 1
        body = s[j + 1:k]
        if head.startswith("@keyframes"):
            out.append(head + "{" + body + "}")
        elif head.startswith("@media"):
            m = re.fullmatch(r"@media\s*\(max-width:\s*(\d+)px\)", head)
            if m:
                out.append("@container egv (max-width:%dpx){%s}" % (CONT[int(m.group(1))], processar(body)))
            else:
                out.append(head + "{" + processar(body) + "}")
        else:
            partes = [x.strip() for x in split_top(head) if prefixar(x)]
            hs = [x for x in partes if re.search(r"(^|[\s,>+~(])h[123]\b", x)]
            outros = [x for x in partes if x not in hs]
            for grupo in (hs, outros):  # títulos separados: só eles ganham !important no peso e tamanho
                if grupo:
                    out.append(",".join(prefixar(x) for x in grupo) + "{" + importante(",".join(grupo), body) + "}")
        i = k + 1
    return "\n".join(out)


BASE = f"""
#view-estagio{{container:egv / inline-size;letter-spacing:normal;word-spacing:normal;font-feature-settings:normal;-webkit-font-smoothing:auto;-moz-osx-font-smoothing:auto;text-align:start}}
{P} :where(.eg,.eg *:not(svg,svg *),.eg svg:not([width])){{all:revert}}
{P} .eg *{{font-family:inherit !important}}
{P} .eg :is(h1,h2,h3){{font-weight:bold !important;font-style:normal !important;letter-spacing:normal !important}}
"""
FIM = f"""
{P} .eg{{max-width:none !important;margin:0 !important;padding:0 0 12px !important}}
"""

estilo = BASE + processar(css) + FIM

rota = r"""
/* Estágio dentro do Painel: cria a página, tira o "em breve" do menu e mostra a página em #estagio */
(function () {
  var main = document.querySelector('main'), tpl = document.getElementById('egTpl');
  if (!main || !tpl || document.getElementById('eg')) return;
  var pg = document.getElementById('view-estagio');
  if (!pg) { pg = document.createElement('div'); pg.className = 'page'; pg.id = 'view-estagio'; pg.hidden = true; main.appendChild(pg); }
  pg.appendChild(tpl.content.cloneNode(true));
  var item = document.querySelector('#nav a[data-page="estagio"]');
  if (item) { var s = item.querySelector('.soon'); if (s) s.remove(); item.removeAttribute('aria-disabled'); }
  function vista() { return (location.hash || '').slice(1) === 'estagio'; }
  function aplicar() {
    if (!vista()) return;
    document.querySelectorAll('main > .page').forEach(function (v) { v.hidden = v !== pg; });
    document.querySelectorAll('#nav a').forEach(function (a) { if (a.dataset.page === 'estagio') a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  addEventListener('hashchange', function () { if (vista()) { aplicar(); window.scrollTo(0, 0); } });
  setTimeout(aplicar, 0); setTimeout(aplicar, 600);
})();
"""

bloco = f"""<!--ESTAGIO:INICIO-->
<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;500;600;700&family=Inter:ital,wght@0,400..800;1,600..800&display=swap" rel="stylesheet">
<style id="egEstilo">
{estilo}
</style>
<template id="egTpl">
{html}
</template>
<script>
{rota}
{js}
</script>
<!--ESTAGIO:FIM-->"""
(d / "estagio-bloco.html").write_text(bloco)
print("ok", len(bloco))
