# Pessoal · Painel da Aline

Página Pessoal nova. Bloco entre `<!--PESSOAL:INICIO-->` e `<!--PESSOAL:FIM-->`, antes do ÚLTIMO `</body>`.

- `pessoal.css` / `pessoal.js` (prefixo `pe-`); `build.py` gera `bloco.html`.
- Esconde (não apaga) o conteúdo antigo de `#view-pessoal` e monta `#pe-root` no lugar.
- Seções: perfil (largura toda, sem botões), acesso rápido + Diário, Documentos (só rótulos), Memórias favoritas (6 favoritas mais recentes), Livro atual, Música do momento, Hábitos (pontinhos, descanso, versão mínima), Planejador (semana/mês/ano, separado da agenda), Caixa de conquistas, Um dia eu quero.
- Botão **Organizar**: subir/descer, tirar e colocar de volta qualquer seção; tirar/adicionar atalhos. Atalhos nunca mostram abas escondidas no Arquivo.
- Banco: `pessoalconfig/geral`, `pehabitos`, `peplano`, `peconquistas`, `pesonhos`. Lê `perfil/principal`, `documentos/dados`, `fotos`, `livros`, `musica`; grava só `pagina`/`mexido` do livro em leitura (+10 páginas).
- Preservar os outros blocos (OCULTAS, ESP, AGENDA, EPISODIO, REGDIA, TERMINO, CERTFOTO, TREINO, DIARIO, FXTOP, ESTUDOS, SAUDE...).
