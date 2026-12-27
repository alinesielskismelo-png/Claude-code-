# junta o bloco da Pesquisa que está no ar com a área do TCC
import sys,re
S='../pesq/'
b=open(S+'bloco-v68.html',encoding='utf8').read()
R=[
("us:{nome:'VIII Seminário de Pesquisa da FDRP/USP',curto:'FDRP/USP',titulo:'O direito fundamental à alimentação e as políticas de segurança alimentar no Estado de Goiás',selo:'Aceito nos Anais'}","us:{nome:'VIII Seminário de Pesquisa da FDRP/USP',curto:'FDRP/USP',titulo:'O direito fundamental à alimentação e as políticas de segurança alimentar no Estado de Goiás',selo:'Aceito nos Anais'},\n tcc:{nome:'Trabalho de Conclusão de Curso',curto:'TCC',titulo:'',selo:'Em construção'}"),
("if(d)o.push({d:d,e:f.e[0],t:'Terminar de ler: '+f.t,a:'flid',v:f.id,ok:(S.st['f:'+f.id]||0)>=2})});\n return o.sort","if(d)o.push({d:d,e:f.e[0],t:'Terminar de ler: '+f.t,a:'flid',v:f.id,ok:(S.st['f:'+f.id]||0)>=2})});\n if(window.TCC)o=o.concat(TCC.eventos());\n return o.sort"),
("</b><i>'+['ic','cg','us'].filter(function(k){return es.some","</b><i>'+['ic','cg','us','tcc'].filter(function(k){return es.some"),
("'Calendário desta pesquisa':'Calendário das três pesquisas'","'Calendário desta pesquisa':'Calendário das pesquisas e do TCC'"),
("['us','FDRP/USP']],U.cf)","['us','FDRP/USP'],['tcc','TCC']],U.cf)"),
("<span><u data-e=\"us\"></u>FDRP/USP</span></div>')+'</div><div class=\"cll\">","<span><u data-e=\"us\"></u>FDRP/USP</span><span><u data-e=\"tcc\"></u>TCC</span></div>')+'</div><div class=\"cll\">"),
("selE(U.cf||'ic').replace('name=\"e\"','name=\"e\" aria-label=\"Pesquisa\"')","selE(U.cf||'ic').replace('name=\"e\"','name=\"e\" aria-label=\"Pesquisa\"').replace('</select>','<option value=\"tcc\"'+(U.cf==='tcc'?' selected':'')+'>TCC</option></select>')"),
("var pz=prazos(),p=pz[0],o='';","var pz=prazos().concat(window.TCC?TCC.prazos():[]).sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0}),p=pz[0],o='';"),
("<button class=\"bt\" data-a=\"pzok\" data-v=\"'+p.id+'\">'+ic('ck')+'Já entreguei</button>","<button class=\"bt\" data-a=\"'+(p.e==='tcc'?'tcck':'pzok')+'\" data-v=\"'+p.id+'\">'+ic('ck')+'Já entreguei</button>"),
("o+=calendario('')+rapidas();","o+=calendario('')+rapidas()+(window.TCC?TCC.cartao():'');"),
("us:['VIII Seminário','FDRP/USP']};","us:['VIII Seminário','FDRP/USP'],tcc:['Meu','TCC']};"),
("(e==='ic'?'IC':ESP[e].curto)+'</button>'}).join('')+'</nav></header>'+({ini:pgIni,ic:pgIC,cg:pgCG,us:pgUS}[U.tab])();","(e==='ic'?'IC':ESP[e].curto)+'</button>'}).join('')+'<button role=\"tab\" data-a=\"tab\" data-v=\"tcc\" aria-selected=\"'+(U.tab==='tcc')+'\"><span class=\"pt\" data-e=\"tcc\"></span>TCC</button></nav></header>'+(U.tab==='tcc'?'<div id=\"tc-lugar\"></div>':({ini:pgIni,ic:pgIC,cg:pgCG,us:pgUS}[U.tab])());\n if(U.tab==='tcc'&&window.TCC)TCC.montar(document.getElementById('tc-lugar'));"),
("var A={\n","var A={\n tcck:function(v){TCC.marca(v);draw()},tccdel:function(v){TCC.apaga(v);draw()},\n"),
(" verc:function(){"," verc:function(){if(U.tab==='tcc'){if(!root.querySelector('.calc'))TCC.ir('ver')}else "),
("else if(f==='cal'){if(!o.t||!o.d)return;","else if(f==='cal'){if(!o.t||!o.d)return;if(o.e==='tcc'){TCC.nova({t:o.t,d:o.d,k:o.k});U.cal=o.d.slice(0,7);U.dia=o.d;U.cp=0;draw();toast('Marcado no TCC, em '+br(o.d)+'.');return}"),
("function(){var a=document.activeElement;if(root&&a&&root.contains(a)&&/INPUT|TEXTAREA/.test(a.tagName))return;draw()}","function(){if(U.tab==='tcc'&&root&&root.querySelector('.tc'))return;var a=document.activeElement;if(root&&a&&root.contains(a)&&/INPUT|TEXTAREA/.test(a.tagName))return;draw()}"),
("function recebe(v){if(!v||sujo)return;Object.keys(S).forEach(function(k){if(v[k]!=null)S[k]=v[k]});","function recebe(v){if(!v||sujo)return;Object.keys(S).forEach(function(k){if(v[k]!=null)S[k]=v[k]});if(U.tab==='tcc')return;"),
("window.PESQUISA2.montar(n);","window.PESQUISA2.montar(n);if(window.TCC){TCC.liga();addEventListener('tcc:mudou',function(){window.PESQUISA2.desenhar()})}"),
]
for a,c in R:
    if b.count(a)!=1: sys.exit('remendo %d vezes: %s'%(b.count(a),a[:90]))
    b=b.replace(a,c)
import json;json.dump(R,open('remendos.json','w'),ensure_ascii=False)
def esc(c):
    a,l=c.split('/* leitor */');out=[]
    def sel(m):
        ps=[];d=0;cur=''
        for ch in m[2]:
            if ch=='(':d+=1
            if ch==')':d-=1
            if ch==',' and not d: ps.append(cur);cur=''
            else: cur+=ch
        ps.append(cur)
        return m[1]+','.join(re.sub(r'^(\s*)((?:button)?\.tc)',r'\1.pz.pz \2',p) for p in ps)+'{'
    a=re.sub(r'((?:^|[}{/])\s*)([^{}@/]+)\{',sel,a,flags=re.M)
    return re.sub(r'\.pz (?=(svg)?\.tc|\.bar b)','.pz.pz ',a)+'/* leitor */'+l
r=lambda f:open('src/'+f,encoding='utf8').read()
t='<!--TCC:INICIO-->\n<style>\n'+esc(r('tcc.css'))+'</style>\n<script>\n'+r('tcc-dados.js')+'</script>\n<script>\n'+r('tcc.js')+'</script>\n<script>\n'+r('leitor.js')+'</script>\n<!--TCC:FIM-->\n'
assert t.count('</script>')==3
open('bloco-tcc.html','w',encoding='utf8').write(t);open('bloco.html','w',encoding='utf8').write(t+b);print(len(t),len(b))
