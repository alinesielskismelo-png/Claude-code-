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
