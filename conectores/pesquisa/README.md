# Conector da Pesquisa

Deixa o Claude ler a área Pesquisa do Painel em qualquer conversa: prazos, tarefas, fontes, citações, rascunhos e referências. É um servidor MCP e **só lê**: nenhuma ferramenta muda, cria ou apaga algo.

**Estado (28/12/2026):** construído e testado com dados inventados. Não está ligado ao site nem à conta de ninguém.

## Ferramentas

| Ferramenta | Para que serve | Exemplo de pergunta |
| --- | --- | --- |
| `pesquisa_ver_panorama` | Prazos, tarefas, partes do texto e fontes por decisão | O que falta para o artigo da FDRP? |
| `pesquisa_buscar_fontes` | Procurar no catálogo, com filtros | O que já li para o congresso? |
| `pesquisa_ver_fonte` | Ficha inteira de uma fonte | Me lembra a ideia central dessa lei |
| `pesquisa_buscar_trechos` | Citações prontas em ABNT e destaques | Tenho alguma citação sobre fome? |
| `pesquisa_listar_tarefas` | Tarefas sem dia marcado | O que está aberto na IC? |
| `pesquisa_ler_rascunho` | Texto já escrito em uma parte | Leia a minha introdução e comente |
| `pesquisa_montar_referencias` | Lista de referências das fontes que vão ser usadas | Monte as referências da FDRP |

O que tem dia marcado mora no Google Agenda, com `Pesquisa: <área> · <tipo>` na descrição. O Diário e o cronograma da IC (`pesquisa/estado`) não são lidos.

## Rodar

```bash
npm install
npm run teste        # 12 testes; um deles compara as contas com as de paineis/pesquisa/pesquisa.js
npm run avaliacao    # resolve as 10 perguntas de avaliacao/perguntas.xml só com as ferramentas
PESQUISA_PASTA=exemplo npm start
```

`PESQUISA_PASTA` aponta para uma pasta com `base.json` (o conteúdo de partida, `window.PZ_DADOS`) e `estado.json` (o documento `pesquisaesp/estado`). Os dois são particulares: **não entram no repositório**. A pasta `exemplo/` é toda inventada, gerada por `scripts/gerar-exemplo.mjs`.

As perguntas foram conferidas por um roteiro, não por um modelo. Para medir um modelo, use o `evaluation.py` da skill mcp-builder com uma chave da API.

## Para ligar ao site

1. Trocar `daPasta` por uma leitura do banco D1: `criarServidor(ler)` aceita qualquer função que devolva `Pesquisa`, e o teste por HTTP já usa o mesmo servidor.
2. Pôr login próprio (OAuth) na frente. A sessão do site vale 1h30 e não serve para isso. A permissão deve ser só de leitura e poder ser desligada em `/seguranca`.
3. Publicar depois do PR 23, porque o filtro da frente precisa conhecer a rota nova.

## Se um dia escrever

O Painel aberto regrava `pesquisaesp/estado` inteiro, e vale a última gravação. Um conector que escrevesse ali perderia dados. O caminho é um documento só dele, `pesquisaesp/entrada`, com itens que o Painel recolhe e a pessoa aceita ou exclui.
