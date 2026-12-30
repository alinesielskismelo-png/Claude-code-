const{chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1242,height:800}});await p.goto('file://'+__dirname+'/7.html#s');
const st=await p.evaluate(()=>[...document.head.querySelectorAll('style')].map(s=>s.textContent));await b.close();
let css=fs.readFileSync(__dirname+'/base.css','utf8')+'\n'+st.join('\n');css=css.replace(/\/\*[\s\S]*?\*\//g,'');
const parse=t=>{const r=[];let i=0;while(i<t.length){const o=t.indexOf('{',i);if(o<0)break;const s=t.slice(i,o).trim();let d=1,j=o+1;while(d){if(t[j]=='{')d++;if(t[j]=='}')d--;j++}r.push([s,t.slice(o+1,j-1)]);i=j}return r};
const js=process.argv[2]&&fs.existsSync(process.argv[2])?fs.readFileSync(process.argv[2],'utf8'):null;const tok=js&&new Set(js.match(/[A-Za-z_][\w-]*/g));
let fora=0;const sel=s=>s.split(/,(?![^(]*\))/).map(x=>x.trim()).filter(x=>{if(/^\.(app|side|res|foco)\b|\.side\b/.test(x)&&x!='.foco')return false;if(tok){const c=(x.replace(/:not\([^)]*\)/g,'').match(/\.[A-Za-z][\w-]*/g)||[]).map(k=>k.slice(1));if(c.some(k=>!tok.has(k))){fora++;return false}}return true}).map(x=>x.replace(/^:root$/,':host').replace(/^body$/,'.es-r').replace(/(^|[\s>])main(?=$|[\s>:.])/g,'$1.mn').replace(/^\.th /,'').replace(/^\*$/,'.es-r *')).join(',');
const md=s=>s.replace('@media','@container es ').replace(/1150px/g,'928px').replace(/\s+/g,' ');
const go=L=>L.map(([s,b])=>s[0]=='@'?((x=>x?md(s)+'{'+x+'}\n':'')(go(parse(b)).replace(/\n/g,''))):((q=>q?q+'{'+b.trim().replace(/;$/,'')+'}\n':'')(sel(s)))).join('');
const out=go(parse(css)).replace(/(\.\d{2})00\b/g,'$1').replace(/(\d\.\d)00px/g,'$1px');fs.writeFileSync(process.argv[3],out);console.log(out.length,'fora',fora)})()
