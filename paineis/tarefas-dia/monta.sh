{ echo '<!--TAREFASDIA:INICIO--><style>'; cat tarefas.css; echo '</style><script>'; cat tarefas.js; echo '</script><!--TAREFASDIA:FIM-->'; } > bloco.html
sed -i '/TAREFASDIA:INICIO/,$d' t.html; cat bloco.html >> t.html
