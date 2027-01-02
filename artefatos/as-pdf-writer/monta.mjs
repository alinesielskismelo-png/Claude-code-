// junta o aplicativo em uma página só. node monta.mjs saida.html [pasta particular]
// A pasta particular (perfil.jpg, perfil.json) tem dados da dona do app e nunca entra no repositório.
import * as esbuild from 'esbuild';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const A=path.dirname(fileURLToPath(import.meta.url)),[,,saida='as-pdf-writer.html',part]=process.argv,mods=process.env.MODULOS||path.join(A,'node_modules');
const b64=f=>fs.readFileSync(f).toString('base64'),ler=f=>fs.readFileSync(path.join(A,f),'utf8'),ex=x=>fs.readdirSync(path.join(A,'exemplos')).filter(f=>f.endsWith(x)),P='../as-pdf/src/';
const V={
 imagens:()=>'export default {'+ex('.jpg').map(f=>`"${f.slice(0,-4)}":"data:image/jpeg;base64,${b64(path.join(A,'exemplos',f))}"`).join(',')+'}',
 pdfs:()=>'export default {'+ex('.pdf').map(f=>`"${f.slice(0,-4)}":"${b64(path.join(A,'exemplos',f))}"`).join(',')+'}',
 // peças já aprovadas no AS PDF: o mesmo arquivo, nunca uma cópia
 adesivos:()=>ler(P+'adesivos.js')+';export{PECAS,PASTEL,ELEMENTOS,ORDEM_SINAIS,ORDEM_ESTUDO,elementoSVG,tracoSVG,PONTAS,NOTAS}',
 ceu:()=>ler(P+'arte.js')+';export{ceuLogin}',
 logo:()=>`export default ${JSON.stringify(ler('marca/logo-writer.svg'))}`,
 pdfjs:()=>`export default ${JSON.stringify(fs.readFileSync(path.join(mods,'pdfjs-dist/build/pdf.min.mjs'),'utf8'))};export const obreiro=${JSON.stringify(fs.readFileSync(path.join(mods,'pdfjs-dist/build/pdf.worker.min.mjs'),'utf8'))}`,
 dona:()=>{const p=part&&fs.existsSync(part+'/perfil.json')?JSON.parse(fs.readFileSync(part+'/perfil.json')):{};return`export default ${JSON.stringify({...p,foto:part&&fs.existsSync(part+'/perfil.jpg')?'data:image/jpeg;base64,'+b64(part+'/perfil.jpg'):''})}`}};
const virtual={name:'virtual',setup(b){b.onResolve({filter:/^virtual:/},a=>({path:a.path.slice(8),namespace:'v'}));b.onLoad({filter:/.*/,namespace:'v'},a=>({contents:V[a.path]()}))}};
const r=await esbuild.build({entryPoints:[path.join(A,'src/app.jsx')],bundle:true,minify:!process.env.ABERTO,write:false,format:'iife',target:'chrome120',jsx:'automatic',jsxImportSource:'preact',nodePaths:[mods],plugins:[virtual],legalComments:'none',logLevel:'warning'});
const fonte=(n,f,x)=>`@font-face{font-family:"${n}";src:url(data:font/woff2;base64,${b64(path.join(mods,f))}) format("woff2");${x}}`,mao=(n,p,aj,pesos)=>pesos.map(w=>fonte(n,`@fontsource/${p}/files/${p}-latin-${w}-normal.woff2`,`font-weight:${w};size-adjust:${aj}%`)).join('');
const css=(await esbuild.transform(ler('src/estilo.css'),{loader:'css',minify:true})).code,I='@fontsource-variable/inter/files/inter-latin-wght-';
// size-adjust: todas ficam do mesmo tamanho aos olhos no mesmo número
const F=fonte('Inter',I+'normal.woff2','font-weight:100 900;font-style:normal')+fonte('Inter',I+'italic.woff2','font-weight:100 900;font-style:italic')+mao('Kalam','kalam',100,[400,700])+mao('Caveat','caveat',128,[400,700])+mao('Handlee','handlee',104,[400])+mao('Patrick Hand','patrick-hand',108,[400]);
fs.writeFileSync(saida,`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0C1650"><title>AS Writer</title><style>${F}${css}</style></head><body><div id="app"></div><div id="impressao"></div><script>${r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')}</script></body></html>`);
console.log((fs.statSync(saida).size/1e6).toFixed(1)+' MB');
