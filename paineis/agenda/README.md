# Agenda do Início · Painel da Aline

Bloco que entra no Painel entre `<!--AGENDA:INICIO-->` e `<!--AGENDA:FIM-->`.

- `bloco-head.html`: estilos (cores calmas, rolagem por dentro, perfil em texto simples) e a ponte com o Google Agenda. Inserir antes do primeiro `</head>` (precisa rodar antes do script do Painel).
- `bloco-body.html`: Concluir (fica riscado), Editar horário, Excluir, Outro neste horário, aba Concluídos (semana/mês) e a gaveta "Agendas". Inserir antes do último `</body>`.
- `harness.js`: prévia SOMENTE LEITURA dentro da página do Workspace (dados reais, nada é gravado; no Google só passam leituras).

Como funciona: a ponte acrescenta um código invisível (caracteres de largura zero) ao fim do título de cada evento que vem do `list_events`. Assim qualquer visão do Painel (dia, semana, mês, lista, Minha semana) sabe qual evento é, sem mexer no código do Painel.

Dados: db `agenda/concluidos` = `{ itens: { "<agenda>|<id do evento>": {t, ag, c, ini, fim, dia, data, em} } }`.
O site não tem "editar evento" no Google: editar horário cria o novo e apaga o antigo (mesmo título, local e descrição).
Agendas só de leitura (feriados, fases da lua, compartilhadas) podem ser concluídas, mas não editadas nem excluídas.
Preservar os outros blocos (ESP, OCULTAS, TERMINO, CERTFOTO, TREINO, EPISODIO...).
