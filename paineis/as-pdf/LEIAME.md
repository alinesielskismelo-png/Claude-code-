# AS PDF no Painel

- `troca.js`: põe "AS PDF" no menu lateral, logo acima do Hub da Aline, com o mesmo comportamento dele.
- Botão da aba Estudos: já existe (cartão "AS PDF · Abrir"). Só falta gravar o endereço em `estudoconfig/aspdf {url}`.
- `previa.js`: abre uma cópia isolada do Painel com o item, sem gravar nada. Não trocar de aba nela: o link "#aba" recarrega a bancada e a moldura cai (defeito da cópia, igual com ou sem o item). Para testar abas, trocar o clique por `location.hash`.
- Ordem ao publicar: leitor no site (título exato "AS PDF"), depois o menu do Painel, por último o endereço em Estudos.
