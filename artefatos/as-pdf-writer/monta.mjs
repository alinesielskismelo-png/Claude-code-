// junta o aplicativo em uma página só. node monta.mjs saida.html [pasta particular]
// A pasta particular (perfil.jpg, foto.jpg, perfil.json) tem dados da dona do app e nunca entra no repositório.
import * as esbuild from 'esbuild';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const A=path.dirname(fileURLToPath(import.meta.url)),[,,saida='as-pdf-writer.html',part]=process.argv,mods=process.env.MODULOS||path.join(A,'node_modules');
const b64=f=>fs.readFileSync(f).toString('base64'),ler=f=>fs.readFileSync(path.join(A,f),'utf8');
const virtual={name:'virtual',setup(b){
 b.onResolve({filter:/^virtual:/},a=>({path:a.path,namespace:'v'}));
 b.onLoad({filter:/.*/,namespace:'v'},a=>{
  if(a.path==='virtual:imagens')return{contents:'export default {'+fs.readdirSync(path.join(A,'img')).map(f=>`"${f.replace('.jpg','')}":"data:image/jpeg;base64,${b64(path.join(A,'img',f))}"`).join(',')+'}'};
  if(a.path==='virtual:adesivos')return{contents:ler('../as-pdf/src/adesivos.js')+';export{PECAS,PASTEL,ELEMENTOS,ORDEM_SINAIS,ORDEM_ESTUDO,elementoSVG}'};
  if(a.path==='virtual:logo')return{contents:`export default ${JSON.stringify(ler('marca/logo-writer.svg'))}`};
  if(a.path==='virtual:dona'){const p=part&&fs.existsSync(part+'/perfil.json')?JSON.parse(fs.readFileSync(part+'/perfil.json')):{};const f=n=>part&&fs.existsSync(`${part}/${n}.jpg`)?'data:image/jpeg;base64,'+b64(`${part}/${n}.jpg`):'';return{contents:`export default ${JSON.stringify({...p,foto:f('perfil'),outra:f('luz')})}`}}
 })}};
const r=await esbuild.build({entryPoints:[path.join(A,'src/app.jsx')],bundle:true,minify:!process.env.ABERTO,write:false,format:'iife',target:'chrome120',jsx:'automatic',jsxImportSource:'preact',nodePaths:[mods],plugins:[virtual],legalComments:'none',logLevel:'warning'});
const fonte=(n,f,x)=>`@font-face{font-family:${n};src:url(data:font/woff2;base64,${b64(path.join(mods,f))}) format("woff2");${x}}`;
const css=(await esbuild.transform(ler('src/estilo.css'),{loader:'css',minify:true})).code;
const I='@fontsource-variable/inter/files/inter-latin-wght-';
fs.writeFileSync(saida,`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0C1650"><title>AS PDF Writer</title><style>${fonte('Inter',I+'normal.woff2','font-weight:100 900;font-style:normal')}${fonte('Inter',I+'italic.woff2','font-weight:100 900;font-style:italic')}${fonte('Norican','@fontsource/norican/files/norican-latin-400-normal.woff2','font-weight:400')}${css}</style></head><body><div id="app"></div><div id="impressao"></div><script>${r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')}</script></body></html>`);
console.log((fs.statSync(saida).size/1e6).toFixed(1)+' MB');
