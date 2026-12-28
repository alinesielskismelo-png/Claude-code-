# Pesquisa · Painel

Bloco que entra no Painel entre `<!--PESQUISA2:INICIO-->` e `<!--PESQUISA2:FIM-->`, antes do último `</body>`.

- `pesquisa.css` / `pesquisa.js` (prefixo `pz`): página inicial e três espaços (IC, Congresso, FDRP/USP).
- `build.py [caminho do dados.js]` gera `bloco.html`. O conteúdo (`dados.js`) e as imagens (`img/`) são particulares e ficam fora do repositório.
- Banco: `pesquisaesp/estado` (novo). O cronograma, as horas e as notas da IC continuam em `PQ` / `pesquisa/estado`.

## Versão 2
Cada espaço usa as cores da sua instituição ou evento (IC: PUC Goiás; Congresso: banner do XII CCTI; FDRP/USP: selo). `desenhos.svg` (ladrilhos e letreiro do evento) fica fora do repositório, junto de `dados.js` e das imagens.

## Agenda na Pesquisa (v6)

- `pesquisa.js` e `pesquisa.css` são a fonte: editar aqui e montar com `build.py`.
- Tudo o que tem data mora no Google Agenda. A pesquisa e o tipo ficam na descrição do compromisso: `Pesquisa: FDRP/USP · tarefa (ref)`.
- O site só cria e apaga compromissos; editar é criar o novo e apagar o antigo (com volta, se falhar).
- Cores na agenda do Início: IC `#0098DA`, Congresso `#F16A8D`, FDRP/USP `#A5292D` (`CORA`).
- v74 também mudou `itensHoje()` no bloco INICIO do Painel: pula o aviso `.empty` e completa o quadro Hoje com o que está em `#mwBody`/`#foBody`, porque `#dayList` segue a aba aberta do calendário.

## Arrumar (só na FDRP/USP)

O botão "Arrumar", no fim das abas, deixa a pessoa mudar a ordem, o tamanho, o nome e a aba de cada bloco, esconder e trazer de volta, criar blocos (lista, anotação, links) e arrumar as próprias abas. Fica tudo em `S.org`:
`bl` ordem por aba, `n` nomes, `l` tamanhos (i, g, m, p), `o` escondidos, `mv` blocos que mudaram de aba, `me` blocos criados, `ab`/`an`/`ao`/`ax` ordem, nomes, escondidas e novas das abas.
Aba em que ninguém mexeu sai exatamente como `pgUS(aba)` a desenha. O identificador de cada bloco vem do rótulo pequeno do cartão: mudar esse rótulo no código solta o bloco do que foi arrumado.
