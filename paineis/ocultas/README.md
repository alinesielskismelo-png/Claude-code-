# Arquivo (abas ocultas) · Painel da Aline

Esconde qualquer aba do menu. As abas guardadas só aparecem no **Arquivo**, que abre com senha de 4 a 6 números.

- `bloco-head.html`: estilos + mini-script que esconde as abas já guardadas antes do menu aparecer. Inserir antes do primeiro `</head>`.
- `bloco-body.html`: módulo isolado. Inserir antes do último `</body>`.
- Marcadores `<!--OCULTAS:INICIO-->` / `<!--OCULTAS:FIM-->`. Preservar os blocos CERTFOTO, TERMINO e ESP.
- Dados: db `painel/ocultas` = `{ abas:[ids], pin:{ salt, hash } }` (senha guardada só como SHA-256 com sal). Sem db, fica no navegador.
- Fechar rápido: botão Fechar (canto inferior), Esc duas vezes, ou 10 min parada. Ao recarregar, começa sempre fechado.
- Trancado: as telas guardadas ficam com `display:none` e digitar o endereço volta para o Início.
