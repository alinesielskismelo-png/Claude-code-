# Conector da Pesquisa

Deixa o Claude ler a área Pesquisa do Painel em qualquer conversa: prazos, tarefas, fontes, citações, rascunhos e referências. É um servidor MCP e **só lê**: nenhuma ferramenta muda, cria ou apaga algo.

**Estado (28/12/2026):** ligação com o site pronta e testada em uma cópia, com dados inventados. Só passa a valer quando o pull request for publicado e a pessoa permitir.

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

## Como funciona no site

O endereço que se cola no Claude é `<site>/mcp`. A entrada é própria (OAuth 2.1 com PKCE), separada da senha do site:

1. O Claude chama `/mcp` sem chave, recebe 401 e descobre os endereços em `/.well-known/`.
2. Ele abre `/ligar-claude`. O site pede a senha, como em qualquer página, e mostra o que vai ser lido.
3. Com "Permitir leitura", o Claude recebe uma chave que vale 1 hora e se renova sozinha. Parada por 90 dias, vence.
4. Em `/seguranca`, "Desligar" encerra tudo na hora.

| Arquivo | O que faz |
| --- | --- |
| `lib/ligacao.ts` | Códigos, chaves, renovação e desligamento. O banco guarda só o resumo das chaves |
| `lib/pesquisa.ts` | Lê do banco só `pesquisaesp/base` e `pesquisaesp/estado` |
| `app/mcp/route.ts` | Confere a chave e entrega o pedido a `criarServidor` |
| `app/ligar-claude/`, `app/seguranca/Claude.tsx` | A confirmação e o cartão com o botão de desligar |

Só `https://claude.ai/api/mcp/auth_callback` recebe o código (claude.ai, aplicativos e Cowork). O Claude Code usa um endereço no próprio computador e **não** é aceito: qualquer programa da máquina poderia se passar por ele.

O conteúdo de partida da Pesquisa vive no código do Painel. Por isso `pesquisa.js` deixa em `pesquisaesp/base` uma cópia do que o conector usa, e a renova quando o código muda. Sem ela, as ferramentas pedem para abrir a Pesquisa no Painel uma vez.

`node scripts/site.mjs` repete a ligação inteira contra uma cópia do site, com o cliente MCP oficial e um navegador. O começo do arquivo diz como preparar.

## Se um dia escrever

O Painel aberto regrava `pesquisaesp/estado` inteiro, e vale a última gravação. Um conector que escrevesse ali perderia dados. O caminho é um documento só dele, `pesquisaesp/entrada`, com itens que o Painel recolhe e a pessoa aceita ou exclui.
