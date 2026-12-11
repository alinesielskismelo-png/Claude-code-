#!/usr/bin/env python3
"""Monta bloco.html (EMAILS:INICIO/FIM) a partir de emails.css e emails.js."""
import pathlib
d = pathlib.Path(__file__).parent
css = (d / "emails.css").read_text(encoding="utf-8")
js = (d / "emails.js").read_text(encoding="utf-8")
for nome, txt, proib in (("css", css, "</style"), ("js", js, "</script")):
    assert proib not in txt.lower(), f"{nome} contém {proib}"
bloco = ("<!--EMAILS:INICIO-->\n<style id=\"ml-style\">\n" + css + "\n</style>\n<script>\n"
         + js + "\n</script>\n<!--EMAILS:FIM-->\n")
(d / "bloco.html").write_text(bloco, encoding="utf-8")
print("bloco.html", len(bloco), "bytes")
