# Espiritualidade (Painel da Aline)

Aba nova em Pessoal, ao lado de Saúde. Código pronto para o Painel (artefato 83e308e8-60d2-4734-a853-4109091b4da8).

- `bloco-head.html`: estilos (todos com escopo em `#view-esp`). Inserir antes de `</head>`.
- `bloco-body.html`: script (módulo isolado). Inserir antes do último `</body>`.
- Ambos entre marcadores `<!--ESP:INICIO-->` e `<!--ESP:FIM-->`. Para atualizar, trocar só o que está entre eles e preservar os blocos CERTFOTO e TERMINO.
- Dados: doc db `painel/espiritualidade` (com cópia em localStorage `painel:espiritualidade`).
- Fonte Inter deve estar carregada no Painel.

Direitos reservados. Conteúdo pessoal de Aline; não copiar nem republicar sem autorização.
