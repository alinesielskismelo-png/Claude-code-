# Estudos · Painel da Aline

Planejador e gerenciador de estudos (pensado para TDAH). Bloco que entra no Painel entre `<!--ESTUDOS:INICIO-->` e `<!--ESTUDOS:FIM-->`, antes do ÚLTIMO `</body>`.

- `estudos.css` / `estudos.js`: código (prefixo `es-`). `build.py` gera `bloco.html`.
- Item "Estudos" nas Ramificações, logo antes de Estágio (`#estudos`).
- Abas: Semana (estudado minimizado acima do planejado, dia expansível), Cronômetro (cronômetro livre ou timer digitado com alarme), Matérias (cores, horas semana/mês, questões por assunto), Histórico (calendário do mês).
- Tela cheia (modo foco) com número grande, estrela a cada 30 min e "+" para detalhes (como estudou, questões, dificuldade, observações).
- Banco: `estudomat`, `estudoplano`, `estudoreg`, `estudoconfig/ativo` (sessão em andamento). Sem banco, cai para localStorage `painel:estudos` com aviso.
- Preservar os outros blocos (OCULTAS, ESP, AGENDA, EPISODIO, REGDIA, TERMINO, CERTFOTO, TREINO, DIARIO, FXTOP...).
