import os
D=os.path.dirname(os.path.abspath(__file__))
r=lambda n:open(os.path.join(D,n)).read()
open(os.path.join(D,"bloco.html"),"w").write("<!--CORRECOES:INICIO--><style>\n"+r("correcoes.css")+r("ampliar.css")+"</style><script>\n"+r("manter-aberto.js")+r("sem-foto.js")+r("ampliar.js")+"</script><!--CORRECOES:FIM-->\n")
