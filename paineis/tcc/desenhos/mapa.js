// tira do artefato (Mapa e Folha do TCC) os dados que a aba usa sozinha. Saída particular: src/mapa-dados.js
const fs=require('fs'),D=__dirname+'/../folha/';
const L=n=>fs.readFileSync(D+n+'.jsonl','utf8').split('\n').filter(l=>l.trim()[0]==='{').map(l=>JSON.parse(l)).map(x=>Object.assign({_id:x.id},x.data));
const m=fs.readFileSync(D+'mapa.html','utf8'),f=fs.readFileSync(D+'folha.html','utf8');
const a=m.indexOf('const REFS='),b=m.indexOf('const $=s');
const M=new Function(m.slice(a,b)+';return{REFS,PASSOS,EIXOS,TEMAS:TEMAS.map(t=>t.n)}')();
const s0=f.indexOf('const norm=s'),s1=f.indexOf('function expand');
const S=new Function(f.slice(s0,s1)+';return{SIN,STOP:[...STOP]}')();
const ent=s=>s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&nbsp;/g,' ');
const lim=s=>ent(s.replace(/<b>/g,'[[').replace(/<\/b>/g,']]').replace(/<[^>]+>/g,'')).replace(/\s+/g,' ').trim();
const um=(s,r)=>{const x=r.exec(s);return x?lim(x[1]):''};
const sec=i=>{const a=m.indexOf('id="'+i+'"');return m.slice(a,m.indexOf('</section>',a))};
const fio=sec('fio').split('class="passo"').slice(1).map(s=>({t:um(s,/<h3>(.*?)<\/h3>/s),x:um(s,/<h3>.*?<p>(.*?)<\/p>/s),c:[...s.matchAll(/class="chip">(.*?)<\/span>/gs)].map(x=>lim(x[1])),s:um(s,/class="src">(.*?)<\/p>/s)}));
const sug=sec('sugestoes').split('<article').slice(1).map(s=>({t:um(s,/<h3>(.*?)<\/h3>/s),x:um(s,/<h3>.*?<p>(.*?)<\/p>/s),o:um(s,/class="onde">(.*?)<\/p>/s).replace(/^Onde: /,'')}));
const pend=[...sec('pendencias').matchAll(/<li>(.*?)<\/li>/gs)].map(x=>lim(x[1]));
const glos=[...sec('glossario').matchAll(/<dt>(.*?)<\/dt><dd>(.*?)<\/dd>/gs)].map(x=>[lim(x[1]),lim(x[2])]);
const fts=L('fontes').sort((a,b)=>a.ordem-b.ordem).map(x=>({id:x._id,t:x.titulo,s:x.sobre,tp:x.tipo,u:x.drive,l:x.itens.map(i=>{const o={d:i.d,c:i.c};if(i.ctx)o.x=i.ctx;if(i.u)o.u=i.u;if(i.r)o.r=i.r;if(i.rel)o.k=i.rel;if(i.topico)o.p=i.topico;if(i.abnt)o.a=i.abnt;return o})}));
const inc=L('incluir').map(x=>{const q=fts.find(z=>z.id===x.fonte),i=q.l.findIndex(z=>z.d===x.d);if(i<0)throw 'dado '+x.d;return[x.fonte+':'+i,x.topico]});
const o={blocos:L('blocos').sort((a,b)=>a.ordem-b.ordem).map(x=>({id:x._id,s:x.secao,t:x.tema,x:x.texto,r:x.refs,a:x.abnt})),marcas:L('marcas').map(x=>({id:x._id,b:x.bloco,k:x.tipo,n:(x.nota||'').trim(),r:x.resposta||'',tr:x.trecho||'',ok:x.status==='feito'?1:0,d:x.em})).sort((a,b)=>a.d-b.d),fontes:fts,inc,abnt:Object.fromEntries(L('abnt').map(x=>[x._id,x.texto])),
refs:M.REFS.map(r=>{const q={t:r.t,u:r.u,s:r.s,d:r.d,m:M.TEMAS.indexOf(r.tema)};if(r.r)q.r=r.r;if(r.pt)q.p=r.pt;return q}),temas:M.TEMAS,eixos:M.EIXOS.slice(1).map(e=>[e.k,e.n]),passos:M.PASSOS,fio,sug,pend,glos,sin:S.SIN,stop:S.STOP};
fs.writeFileSync(__dirname+'/../src/mapa-dados.js','/* Dados do artefato do TCC. Particular: não vai para o repositório público. */\nwindow.TC_MAPA='+JSON.stringify(o).replace(/</g,'\\u003c')+';\n');
console.log(o.blocos.length,o.marcas.length,fts.map(x=>x.l.length).reduce((a,b)=>a+b),inc.length,o.refs.length,o.temas.length,o.passos.length,fio.length,fio[0],sug.length,sug[0],pend.length,glos.length,fs.statSync(__dirname+'/../src/mapa-dados.js').size,o.refs.filter(r=>!r.u).length);
// liga cada fonte do catálogo aos dados do artefato: mesmo sobrenome e mesmo ano, ou lei pelo nome
{const F=JSON.parse(fs.readFileSync(__dirname+'/../fontes.json')).F,nm=s=>(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const lei={'u-cp':/codigo penal|cp, art/,'u-cf':/constituicao/,'u-cpp':/processo penal/,'u-lep':/7\.210|execucao penal \(/,'u-10216':/10\.216/,'u-1830':/1830/,'u-1890':/1890/};
o.lig={};let n=0;for(const x of F){if(/^Obra citada/.test(x.t))continue;const sn=nm(x.au).split(/[ ,;]+/).filter(Boolean),an=(/(1[89]|20)\d\d/.exec(x.au)||[])[0];const s=nm(x.au).split(/,|;| e |et al/)[0].trim().split(' ').pop();const k=[];
o.fontes.forEach(f=>f.l.forEach((d,i)=>{const r=nm(d.r);const ok=lei[x.id]?lei[x.id].test(r):an&&s.length>2&&!/^brasil$/.test(s)&&new RegExp('(^|[^a-z])'+s.replace(/[^a-z-]/g,'')+'([^a-z]|$)').test(r)&&r.includes(an);if(ok)k.push(f.id+':'+i)}));if(k.length){o.lig[x.id]=k;n++}}
console.log('fontes ligadas',n,'dados ligados',new Set(Object.values(o.lig).flat()).size);
fs.writeFileSync(__dirname+'/../src/mapa-dados.js','/* Dados do artefato do TCC. Particular: não vai para o repositório público. */\nwindow.TC_MAPA='+JSON.stringify(o).replace(/</g,'\\u003c')+';\n')}
