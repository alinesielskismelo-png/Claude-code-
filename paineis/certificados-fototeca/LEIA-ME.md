# Certificados e Fototeca nova (Painel da Aline)

Bloco que entra no artefato **Painel da Aline** do Sielskis Workspace, entre
`<!--CERTFOTO:INICIO-->` e `<!--CERTFOTO:FIM-->`, logo antes do último `</body>`.

- `block.html`: o bloco pronto (estilo + script). É ele que vai para o Painel.
- `cf.js`: código das abas (Pessoal › Certificados, Fototeca nova e o cartão do Início).
- `extra.css` + `build.py`: o build junta o CSS da prévia v3 com prefixo `cf-` e gera o `block.html`.

Dados (db do artefato): `certificados/*`, `ftpastas/*`, `cfconfig/geral` (meta de horas, destaques, trilha)
e campos novos em `fotos/*` (`recordacao`, `pasta`, `fav`).

Para atualizar: baixe a versão atual do Painel, troque só o trecho entre os marcadores e salve uma versão nova.
Os blocos de outras frentes (ex.: `<!--ESP:...-->`) ficam como estão.

## v6 (14/12/2026): "Minha fototeca" no Início
O cartão do Início ocupa a largura toda e mostra 9 fotos sorteadas da Fototeca inteira
(6 no celular). A semente do sorteio é a data local, então a seleção muda à meia-noite.
Tocar numa foto abre a foto ampliada na Fototeca.

Atenção: o bloco no ar tem um ajuste na função `url` (46 caracteres) que não está neste repo.
Por isso a v6 foi aplicada com `patch-v6.json` (pares [antigo, novo], cada um aparece uma única vez),
e não trocando o bloco inteiro.

## v7 (15/12/2026): Memórias do mês e músicas pelo Apple Music
- Fototeca abre na aba "Memórias do mês": um capítulo por mês (desde `cfconfig/geral.mesesDesde`, padrão 2026-10),
  do mais antigo para o mais novo, com rolagem lateral. Dados em `ftmeses/AAAA-MM` {fotos (até 5), texto, musica}.
  O mês começa vazio: ela escolhe as fotos, o texto e a música (pedido de 14/12).
- Músicas (vitrola, pastas, certificados, meses): cola o link do Apple Music (ou escreve o nome) e o servidor
  `apple-music` do site (lib/musica.ts, PR #18) devolve nome, artista, capa e link. `window.__musica` fica exposto.
- Hobbies › Música do momento: o bloco acrescenta o mesmo campo no formulário (#muT/#muA/#muU) e grava a capa
  como `capaId` quando Hobbies salva (embrulha `window.dbPut`).
- Publicado por patch: a linha `const url = ...` do bloco no ar é mantida.

## 15/12/2026 (Painel v44–v46)
- `mcpMus` lê `r.payload` (o site responde `{ payload }`); antes a vitrola e Hobbies diziam "Não achei".
- Hobbies (código fora deste bloco, aplicado direto no Painel): o botão "Trocar música" tira o foco antes de `renderMusica()`, porque a trava "não redesenhar com foco dentro de #muMain" impedia o formulário de abrir.
- Campo do Apple Music em Hobbies ocupa a linha inteira do formulário (`grid-column:1/-1`).

## 30/12/2026: Certificados no zoom de 125%, capas em proporção e data com o ano (Painel v99 a v103)
- `correcoes-3012.css` entra cru no build (o parser não trata `@container`). Traz também ajustes de Cursos (`#ccat`) e do Início.
- As regras de Cursos usam `#ccat#ccat` porque o CSS original de Cursos carrega depois, com a mesma força.
- `cf.js`: `folhaCert` desenha o certificado sem arquivo como folha em SVG 842x595, em escala.
- Fora deste bloco (bloco do Início): o título do quadro Hoje voltou a ter o ano ("30 de dezembro de 2026").


## Segunda rodada de 30/12/2026
O final de `correcoes-3012.css` corrige também Humor, Hobbies, Faculdade, Pessoal, Pesquisa, Saúde e Espiritualidade (1093 e 390 px). No código do Painel, o gráfico de 30 dias do Humor passou a usar `W = innerWidth < 600 ? 350 : 620`, `L = W < 600 ? 74 : 76`, `R = 22`, e os rótulos "remédios" e "corpo" ficam alinhados à direita, fora da área dos pontos.
E-mails (821 a 1240 px): botões do e-mail aberto em duas linhas e comentários acima do texto. No ar no Painel v104.
