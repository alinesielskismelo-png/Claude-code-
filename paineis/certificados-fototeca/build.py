import re, os, json
D = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(D, "../v3/v3.css")).read() + "\n" + open(os.path.join(D, "extra.css")).read()
src = re.sub(r"/\*.*?\*/", "", src, flags=re.S)

DROP = re.compile(r"^(\*|html|body|main|\.top\b|\.app\b|\.side\b|\.me\b|\.nv\b|\.sec\b|\.mbar\b|\.hg\b|\.agenda\b|\.ev\b|svg\b)")

def prefix_sel(sel):
    sel = sel.strip()
    if sel == ":root": return ".cf-root"
    s = re.sub(r"\.([a-zA-Z][\w-]*)", lambda m: ".cf-" + m.group(1) if not m.group(1).startswith("cf-") else "." + m.group(1), sel)
    if not s.startswith(".cf-"): s = ".cf-root " + s
    return s

def parse(block):
    out = []
    i = 0
    while i < len(block):
        j = block.find("{", i)
        if j < 0: break
        head = block[i:j].strip()
        if head.startswith("@media"):
            depth, k = 1, j + 1
            while depth and k < len(block):
                if block[k] == "{": depth += 1
                elif block[k] == "}": depth -= 1
                k += 1
            out.append(("media", head, block[j+1:k-1]))
            i = k
        else:
            k = block.find("}", j)
            out.append(("rule", head, block[j+1:k]))
            i = k + 1
    return out

desk, mob = [], []
def handle(head, body, target):
    sels = []
    for s in head.split(","):
        s = s.strip()
        if not s: continue
        is_mob = s.startswith(".mob ")
        if is_mob: s = s[5:].strip()
        if DROP.match(s): continue
        (mob if is_mob else target).append((prefix_sel(s), body.strip()))

for kind, head, body in parse(src):
    if kind == "media":
        for k2, h2, b2 in parse(body):
            handle(h2, b2, mob)
    else:
        handle(head, body, desk)

# PRUNE: tira regras de classes que o JS nunca usa
jsrc = open(os.path.join(D, "cf.js")).read()
used = set()
for m in re.finditer(r'class(?:Name)?\s*=\s*"([^"]*)"', jsrc):
    for tok in re.split(r"\s+", re.sub(r"\$\{[^}]*\}", " ", m.group(1))): used.add(tok)
for m in re.finditer(r'"([a-z][a-z0-9-]*)"', jsrc): used.add(m.group(1))
used |= {"root","on","done","open","dk","r","l","p","g","sm","ic","no","zero","pink","new","isimg","chosen","more","pl","a","b","c","d","puc","arrow","in","cn","orn","k","t","cf","n","ln","ros","img","ph","mo","yb","th","cnt","col","quote","songpill","minivinyl","rec","vin","ht","big","n1","n2","n3","n4","n5","now","auto","dk","lbl","qc","amc","hf","mcard","mmos","mhead","mpill","mempty","mbody","mtxt","mtadd","medit","mnext","mrail","amf","amrow","amhint","amerr","amok","amres","vcapas","tx","amb","amed","amedtop","amedf","amedc","amcs","mmais","mver","album","alh","alt","ala","alsep","alcorpo","alhero","alvazio","alnota","alq","alm","aspas","alg","alf","zx","zxh","zxf","zvw","zv","zvtop","zvn","zvb","esc","zvx","zvfig","zvimg","zva","hw","pkm","pkt","pkt1","pkbar","pkbox","pkn","mtop","mcf","aled","aledq","aledm","aleda","alrow","solta","alfx","altp","alcnt","alqk","almc","almt","alfalta","vaz","so","vtop","tc","vcan","record","platter","deck","arm","vfoot","vform","vitrola","ok","grow","lbl","fh","fhtx","fhl","fhst","fbar","fsep","fbtn","alqt","fbt","dh2","dhint","alpen","alk","alside","alfotos","alta","hero","um","tem","vbt","fit","alart","alcov","aldisc","lede","ebx","alpal","ct","fz","fzb","fzh","fzp","fixo","tseg","addw","addm","addh","addx","addl","addi","addic","st","addn","addok","nova","lbinfo","lbcs","lbc","fav","mes","recab","lbfs","fsw","fs","fsimg","fsa","fsx","mov","vl","vr","lbr","lbst","lbph","fszb","fszv","zoom","arr","suave"}
def keep(sel):
    for c in re.findall(r"\.cf-([\w-]+)", sel):
        if c not in used: return False
    return True
desk = [(s,b) for s,b in desk if keep(s)]
mob = [(s,b) for s,b in mob if keep(s)]
css = "\n".join(f"{s}{{{b}}}" for s, b in desk)
css += "\n@media (max-width:760px){\n" + "\n".join(f"{s}{{{b}}}" for s, b in mob) + "\n}\n"
# janela estreita ou zoom alto: a Fototeca encolhe os destaques e a vitrola (regra fora do parser)
css += "@media (max-width:1200px) and (min-width:761px){.cf-top2{grid-template-columns:minmax(0,1fr) 216px!important;gap:14px}.cf-top2 .cf-bento{gap:10px;margin:14px 16px 16px}.cf-top2 .cf-ch.cf-pad{padding:16px 16px 0}.cf-vitrola .cf-platter{width:168px;height:168px}.cf-vitrola .cf-record{width:150px;height:150px}.cf-vitrola .cf-record .cf-lbl{width:72px;height:72px}.cf-vitrola .cf-vfoot{padding:12px 14px 16px;gap:6px}.cf-vitrola .cf-vfoot .cf-btn{font-size:12.5px;padding:7px 4px}.cf-bt figcaption{gap:5px;padding:0}.cf-bt .cf-cap{font-size:11.5px;text-overflow:clip}.cf-bt .cf-num{width:18px;height:18px;font-size:10px}}\n"
# tela baixa (MacBook com zoom 125%): o mês aberto aperta um pouco o texto para a palavra do mês caber na vista
css += "@media (max-height:520px) and (min-width:761px){.cf-alh{padding:12px 24px 8px}.cf-alcorpo{padding-top:12px}.cf-alm{padding:10px}.cf-alside .cf-alq .cf-alta{height:189px;font-size:14px;line-height:21px}.cf-alside{gap:8px}.cf-alpal{height:38px}.cf-alq{padding:9px 16px}}\n"
# meses: sempre cartões inteiros na tela (2 até 1200px, 3 acima)
css += "@media (min-width:1201px){.cf-mcard{width:calc((100% - 48px) / 3)}}\n"
# toque (celular/tablet): o ícone de ampliar fica sempre visível
# toque: sem passar o mouse, o coração e o + ficam escondidos (o coração das favoritas continua aparecendo)
# animações ficam fora do parser (ele não entende @keyframes)
css += "@keyframes cf-fsin{from{opacity:.35}to{opacity:1}}@keyframes cfgira{to{transform:rotate(360deg)}}\n"
# reduzir movimento: a foto da tela cheia troca sem animação
css += "@media (prefers-reduced-motion:reduce){.cf-root .cf-fsimg{animation:none}.cf-root .cf-fsimg.cf-suave{transition:none}.cf-root .cf-fsa,.cf-root .cf-fsx,.cf-root .cf-fzb{transition:none}}\n"
# toque: na tela cheia as setinhas ficam à vista (e dá para passar arrastando o dedo)
css += "@media (hover:none){.cf-root .cf-fsa,.cf-root .cf-fsx,.cf-root .cf-fszb{opacity:.85;pointer-events:auto}.cf-root .cf-fsa{transform:none}}\n"
css += "@media (hover:none){.cf-root .cf-fzb{display:none}.cf-root .cf-fz.cf-fixo .cf-fzh{display:grid;pointer-events:none}}\n"
css += "@media (hover:none){.cf-zx{opacity:.92;transform:none;width:26px;height:26px;top:6px;right:6px}.cf-zx svg{width:12px;height:12px}}\n"
# planejador de posts (aba antiga, fora deste bloco): janela mais larga e fotos maiores para escolher
css += ".sheet:has(.ps-studio){width:min(1180px,calc(100vw - 40px))!important;max-width:none!important}.ps-studio{grid-template-columns:minmax(0,400px) minmax(0,1fr)!important;gap:22px!important}.pick.ps-pick{max-height:min(66vh,660px)!important;gap:10px!important}.pick.ps-pick[data-tam=p]{grid-template-columns:repeat(auto-fill,minmax(108px,1fr))!important}.pick.ps-pick[data-tam=m]{grid-template-columns:repeat(auto-fill,minmax(152px,1fr))!important}.pick.ps-pick[data-tam=g]{grid-template-columns:repeat(auto-fill,minmax(220px,1fr))!important}.kthumbs{flex-wrap:wrap;gap:6px!important}.kthumbs img{width:60px!important;height:60px!important;border-radius:9px!important}\n"
# overlays: tela cheia dentro do Painel
css = css.replace("inset:40px 0 0 0", "inset:0").replace("top:40px;right:0", "top:0;right:0")
js = open(os.path.join(D, "cf.js")).read()
assert "</script" not in js and "</style" not in css
block = "<!--CERTFOTO:INICIO-->\n<style id=\"cf-style\">\n" + css + "\n</style>\n<script id=\"cf-script\">\n" + js + "\n</script>\n<!--CERTFOTO:FIM-->"
open(os.path.join(D, "block.html"), "w").write(block)
print("block", len(block), "css rules", len(desk), "mobile", len(mob))
