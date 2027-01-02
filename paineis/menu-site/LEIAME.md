# Atalhos do site no menu do Painel

Biblioteca, Segurança e Editar saem da barra branca de cima e vão, com o Sair, para o fim do menu lateral do Painel.

- `bloco.html` entra no Painel logo antes do último `</body>` (marcadores `MENUSITE:INICIO/FIM`, prefixo `ms-`).
- O bloco usa `window.claude.use("site")` (`lib/runner/shim.ts`): `menu()` avisa a página, que tira a barra e
  devolve `{ versao }`; `abrir("biblioteca" | "seguranca" | "editar")` navega. Nenhum outro endereço é aceito.
- `sair()` espera 1,2 s (o artefato entrega o que acabou de ser digitado), envia a fila de salvamento, encerra a
  sessão e abre a tela de senha (`lib/client/sair.ts`). Sem internet, a sessão continua e o item avisa.
  Com o site antigo, `sair` não existe e o item não aparece.
- Ordem livre: com o site antigo o bloco não aparece; com o Painel antigo a barra continua.
- Se o Painel quebrar e o bloco não responder em 20 s, a barra volta sozinha (`app/view/[id]/page.tsx`).
- Os outros artefatos e o editor continuam com a barra.
