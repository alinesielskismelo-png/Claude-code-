# Saúde · Painel da Aline

Bloco entre `<!--SAUDE:INICIO-->` e `<!--SAUDE:FIM-->`, inserido antes do último `</body>` do Painel.

- Reorganiza a página `#view-saude` só pelo DOM: título novo, abas (Visão geral, Ciclo, Consultas, Exames), Modo discreto e ícones.
- Os textos que já existiam (abas `#sdTabs` e `.sd-panel`) vão para o quadro "Informações e estudos", no fim. As abas TDAH e TAB viram ícones.
- Dados: db `saude/painel` (consultas, lembretes, exames, ficha, rotina), lê `saude/ciclo` (registro do dia) e `saude/novidades` (`{meses: {"AAAA-MM": {em, itens:[{t, tag, r, u, fonte, pt}]}}}`).
- Consultas vão para a agenda do Google cujo nome é "Saúde" (list_calendars + create_event).
- Exames: arquivo via `window.claude.use("assets")` (máx. 4 MB).
