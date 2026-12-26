# Pesquisa · Painel

Bloco que entra no Painel entre `<!--PESQUISA2:INICIO-->` e `<!--PESQUISA2:FIM-->`, antes do último `</body>`.

- `pesquisa.css` / `pesquisa.js` (prefixo `pz`): página inicial e três espaços (IC, Congresso, FDRP/USP).
- `build.py [caminho do dados.js]` gera `bloco.html`. O conteúdo (`dados.js`) e as imagens (`img/`) são particulares e ficam fora do repositório.
- Banco: `pesquisaesp/estado` (novo). O cronograma, as horas e as notas da IC continuam em `PQ` / `pesquisa/estado`.

## Versão 2
Cada espaço usa as cores da sua instituição ou evento (IC: PUC Goiás; Congresso: banner do XII CCTI; FDRP/USP: selo). `desenhos.svg` (ladrilhos e letreiro do evento) fica fora do repositório, junto de `dados.js` e das imagens.
