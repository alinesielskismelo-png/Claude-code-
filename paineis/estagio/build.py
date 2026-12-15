"""Monta a página do Estágio (estagio-pagina.html) a partir de estagio.css, estagio.html e estagio.js."""
import pathlib
d = pathlib.Path(__file__).parent
css = (d / "estagio.css").read_text()
html = (d / "estagio.html").read_text()
js = (d / "estagio.js").read_text()
page = f"""<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Estágio</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;500;600;700&family=Inter:ital,wght@0,400..800;1,600..800&display=swap" rel="stylesheet">
<style>
{css}
</style></head><body>
{html}
<script>
{js}
</script>
</body></html>
"""
(d / "estagio-pagina.html").write_text(page)
print("ok", len(page))
