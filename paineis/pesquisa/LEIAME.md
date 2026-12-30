# Pesquisa · Painel

Bloco que entra no Painel entre `<!--PESQUISA2:INICIO-->` e `<!--PESQUISA2:FIM-->`, antes do último `</body>`.

- `pesquisa.css` / `pesquisa.js` (prefixo `pz`): página inicial e três espaços (IC, Congresso, FDRP/USP).
- `build.py [caminho do dados.js]` gera `bloco.html`. O conteúdo (`dados.js`) e as imagens (`img/`) são particulares e ficam fora do repositório.
- Banco: `pesquisaesp/estado` (novo). O cronograma, as horas e as notas da IC continuam em `PQ` / `pesquisa/estado`.

## Versão 2
Cada espaço usa as cores da sua instituição ou evento (IC: PUC Goiás; Congresso: banner do XII CCTI; FDRP/USP: selo). `desenhos.svg` (ladrilhos e letreiro do evento) fica fora do repositório, junto de `dados.js` e das imagens.

## Agenda na Pesquisa (v6)

- `pesquisa.js` e `pesquisa.css` são a fonte: editar aqui e montar com `build.py`.
- Tudo o que tem data mora no Google Agenda. A pesquisa e o tipo ficam na descrição do compromisso: `Pesquisa: FDRP/USP · tarefa (ref)`. O nome antigo "Congresso" continua sendo lido como XII CCTI.
- O site só cria e apaga compromissos; editar é criar o novo e apagar o antigo. Regras em "Contrato com o site".
- Cores na agenda do Início: IC `#0098DA`, Congresso `#F16A8D`, FDRP/USP `#A5292D` (`CORA`).
- v74 também mudou `itensHoje()` no bloco INICIO do Painel: pula o aviso `.empty` e completa o quadro Hoje com o que está em `#mwBody`/`#foBody`, porque `#dayList` segue a aba aberta do calendário.

## Arrumar (só na FDRP/USP)

O botão "Arrumar", no fim das abas, deixa a pessoa mudar a ordem, o tamanho, o nome e a aba de cada bloco, esconder e trazer de volta, criar blocos (lista, anotação, links) e arrumar as próprias abas. Fica tudo em `S.org`:
`bl` ordem por aba, `n` nomes, `l` tamanhos (i, g, m, p), `o` escondidos, `mv` blocos que mudaram de aba, `me` blocos criados, `ab`/`an`/`ao`/`ax` ordem, nomes, escondidas e novas das abas.
Aba em que ninguém mexeu sai exatamente como `pgUS(aba)` a desenha. O identificador de cada bloco vem do rótulo pequeno do cartão: mudar esse rótulo no código solta o bloco do que foi arrumado.

## Leitor, trechos e galeria (28/12/2026)

- Ordem no bloco: `pesquisa.css` + `leitor.css`; dados particulares (fora do repositório), `pesquisa.js`, `logos.js`, `leitor.js`.
- `leitor.js` e `leitor.css` são a cópia do leitor do TCC com prefixo `pzl` e uma paleta por área (`data-e`). A ponte é `window.PZ_T` e `window.PZ_ACERVO`, no fim de `pesquisa.js`.
- Marcas completas ficam em `pzanot/<documento>`; o resumo delas, em `S.mk`. Destaques à mão ficam em `S.fic[fonte].dst` e citações em `S.fic[fonte].cit` (g: d direta, i indireta, a citação de citação).
- PDF do aparelho e páginas do resumo ficam no IndexedDB `painel-pesquisa`. Fotos de lembrança usam `assets.upload` e ficam em `S.fot`.
- Sites de pesquisa: `SITES`; o que a pessoa tira ou adiciona fica em `S.sit`.

## Contrato com o site (28/12/2026)

- Estado: só em `pesquisaesp/estado`, um documento de até 1 MB; vale a última gravação. A cópia em `localStorage` só é usada quando não há banco.
- Conector do Claude: `pesquisaesp/base` é uma cópia do conteúdo de partida que `copiaBase()` renova quando o código muda. Ninguém edita esse documento; quem lê é `lib/pesquisa.ts`.
- Campos novos em `S` só se somam: nunca renomear nem mudar o tipo de um campo que já existe.
- `chama(tool, args)` lança `Error` com texto para a pessoa e `er.causa = {code, message}`. `recusou(er)` diz se é certo que nada foi feito.
- `cria`: se a resposta se perde, procura na agenda o compromisso que já entrou antes de criar de novo (`DUV`).
- `apaga`: o que já saiu (`not_found` ou 410) conta como feito; na dúvida, olha a agenda; sem conseguir olhar, marca `er.duv`.
- `troca`: cria o novo, depois apaga o antigo. Se não der para confirmar, ficam os dois e a pessoa é avisada (`c.duv`). O compromisso nunca some.

## Texto reto

Todo texto corrido é justificado, também o que é digitado nos campos. `reto()` mede cada texto depois do desenho e estreita só os que abririam buraco entre as palavras. Campo de texto usa hifenização em português (`lang="pt-BR"`). Título, botão e etiqueta ficam à esquerda; número e palavra solta em tabela podem ser centralizados.

## Publicar (30/12/2026)

O Painel aceita até 5 MB por versão. `publica.js` junta CSS, dados e código da Pesquisa em um pacote gzip dentro de `<script type="text/plain" id="pz-gz">`; ao abrir o Painel, o carregador preenche `#pz-style`, roda o código e monta a página. Usar `PZPUB.monta(codigoNoAr, antigos, novos, particulares)` na página `/teste`. A partir daí, cada publicação troca o pacote inteiro: os três arquivos de dados particulares (FDRP, XII CCTI e IC) vão juntos em `particulares`.
