# Quadro "Hoje" do Início (28/12/2026)

Ajuste sobre o bloco INICIONOVO do Painel. Parte sempre do código que está no ar.

- `hoje.css`: entra no fim do `<style>` do bloco.
- `proximos.js`: entra antes de "monta o cabeçalho e a lista do Hoje".
- `lista.js`: troca o trecho de `montarHoje` que vai de `var ul=$("#inList",card)` até `else ul.__its=its;`.
- O título passa a ser só "28 de dezembro"; o dia da semana vai na linha de cima.

Com menos de quatro itens hoje, os próximos sete dias ocupam o espaço que sobra. Um item que não cabe inteiro não aparece.
