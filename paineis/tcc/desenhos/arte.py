# junta os desenhos: ícones duotone do Phosphor Icons (licença MIT, https://phosphoricons.com) + cérebro e DNA do fundo da página
import re,json
D='../icones/ph/package/assets/duotone/%s-duotone.svg'
v=open('src-v2/arte.js',encoding='utf8').read()
A=json.loads(v[v.index('{'):v.rindex('}')+1])
o={k:A[k] for k in('cer','dna')}
for k,n in dict(balanca='scales',martelo='gavel',cerebro='brain',gene='dna',pena='pen-nib',falas='chats',agenda='calendar-check',relogio='clock-counter-clockwise',caderno='notebook',livro='book-open-text',estrela='seal-check').items():
    s=open(D%n,encoding='utf8').read();o[k]=[re.search(r'viewBox="([^"]+)"',s)[1],re.search(r'<svg[^>]*>(.*)</svg>',s,re.S)[1].strip(),1]
open('src/arte.js','w',encoding='utf8').write('/* desenhos: Phosphor Icons duotone (licença MIT) e os traços do fundo da página */\nwindow.TC_ARTE='+json.dumps(o,ensure_ascii=False)+';\n')
