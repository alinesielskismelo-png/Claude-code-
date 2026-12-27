/* Robô de teste do Painel: roda numa CÓPIA dentro de um iframe do runner, aberto em /biblioteca.
 * Nada é gravado: a ponte joga fora kv:set e só deixa passar consultas de leitura do Google.
 * Uso (console da página): (0,eval)(texto); await Robo.preparar(); Robo.lote([...abas]); Robo.ver() */
window.Robo=(function(){
const ID="83e308e8-60d2-4734-a853-4109091b4da8", RAW="https://api.github.com/repos/alinesielskismelo-png/claude-code-/contents/";
const W=new Worker(URL.createObjectURL(new Blob(["onmessage=e=>setTimeout(()=>postMessage(e.data[0]),e.data[1])"])));const wm=new Map();let wn=0;W.onmessage=e=>{const f=wm.get(e.data);wm.delete(e.data);f&&f()};
const relogio=(f,ms)=>{wm.set(++wn,f);W.postMessage([wn,ms])};const espera=ms=>new Promise(r=>relogio(r,ms)); const R={RES:{},CUR:{},lista:[]};
const raw=(p,ref)=>fetch(RAW+p+"?ref="+ref,{headers:{Accept:"application/vnd.github.raw"},cache:"no-store"}).then(r=>{if(!r.ok)throw new Error(p+" "+r.status);return r.text()});
const AGENTE=function(){
  window.__err=[]; const E=window.__err;
  // relógio vindo da página mãe (worker): abas em segundo plano não atrasam os timers nem param o requestAnimationFrame
  (function(){let n=1e6;const m=new Map();window.setTimeout=function(f,ms){const id=++n,a=[].slice.call(arguments,2);m.set(id,()=>typeof f==="function"?f.apply(window,a):(0,eval)(f));parent.postMessage({type:"t:tm",id,ms:Math.max(0,+ms||0)},"*");return id};window.clearTimeout=id=>{m.delete(id)};
    window.requestAnimationFrame=f=>window.setTimeout(()=>f(performance.now()),16);window.cancelAnimationFrame=window.clearTimeout;
    addEventListener("message",ev=>{if(ev.data&&ev.data.type==="t:tk"){const f=m.get(ev.data.id);if(f){m.delete(ev.data.id);f()}}})})();
  addEventListener("error",e=>E.push("E "+(e.message||(e.target&&e.target.tagName+" "+String(e.target.src||"").slice(0,60)))),true);
  addEventListener("unhandledrejection",e=>E.push("P "+(e.reason&&e.reason.message||e.reason)));
  const ce=console.error; console.error=function(){E.push("C "+[].map.call(arguments,x=>x&&x.message||String(x)).join(" ").slice(0,200));ce.apply(console,arguments)};
  window.confirm=()=>true;window.alert=()=>{};window.prompt=()=>"Teste";window.print=()=>{};
  const ic=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=function(){if(this.type==="file")return;return ic.call(this)};
  HTMLInputElement.prototype.showPicker=function(){};
  addEventListener("DOMContentLoaded",()=>{window.open=()=>null});
  addEventListener("click",e=>{const t=e.target;if(!t||!t.closest)return;const a=t.closest("a[href]"),l=t.closest("label");if(t.closest("input[type=file]")||(a&&/^(http|mailto|blob|data)/.test(a.getAttribute("href")))||(l&&(l.querySelector("input[type=file]")||(l.control&&l.control.type==="file"))))e.preventDefault()},true);
  addEventListener("message",async ev=>{if(!ev.data||ev.data.type!=="t:eval")return;let r;try{r=await (0,eval)("(async()=>{"+ev.data.code+"})()")}catch(e){r={ERR:e.message,st:String(e.stack).slice(0,300)}}parent.postMessage({type:"t:res",id:ev.data.id,r:JSON.parse(JSON.stringify(r===undefined?null:r))},"*")});
  window.zz=ms=>new Promise(r=>setTimeout(r,ms));
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>=1&&r.height>=1&&e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})};
  const nm=e=>e.tagName.toLowerCase()+(e.id?"#"+e.id:"")+(typeof e.className==="string"&&e.className?"."+e.className.trim().split(/\s+/).slice(0,3).join("."):"");
  const pth=e=>nm(e.parentElement||e)+">"+nm(e)+' "'+(e.textContent||"").trim().replace(/\s+/g," ").slice(0,40)+'"';
  window.aud=function(tudo){
    const o={img:[],dist:[],over:[],clip:[],txt:[],wide:[]}, add=(k,s)=>{if(o[k].length<10&&!o[k].includes(s))o[k].push(s)};
    const W=document.documentElement.clientWidth, lim=tudo?1e6:2200;
    if(document.documentElement.scrollWidth>W+1)add("wide","PAGINA "+document.documentElement.scrollWidth+">"+W);
    let n=0;
    for(const e of document.body.querySelectorAll("*")){
      const r0=e.getBoundingClientRect(); if(!r0.width||!r0.height||r0.bottom<-300||r0.top>lim||r0.left>=W||e.closest("svg")||!vis(e))continue; if(++n>3500)break;
      const cs=getComputedStyle(e);
      if(e.tagName==="IMG"){if(e.complete&&!e.naturalWidth)add("img",pth(e)+" "+(e.getAttribute("src")||"").slice(0,40));else if(e.naturalWidth&&cs.objectFit==="fill"){const r=e.clientWidth/e.clientHeight,q=e.naturalWidth/e.naturalHeight;if(Math.abs(r/q-1)>.04)add("dist",pth(e)+" "+r.toFixed(2)+" vs "+q.toFixed(2))}}
      if(/grid|flex/.test(cs.display)){const ch=[...e.children].slice(0,40).filter(vis).map(c=>[c,getComputedStyle(c),c.getBoundingClientRect()]).filter(([c,s])=>!/absolute|fixed|sticky/.test(s.position)&&s.transform==="none"&&!/^-/.test(s.marginLeft)&&!/^-/.test(s.marginTop)&&!/^-/.test(s.marginRight));
        fora:for(let i=0;i<ch.length;i++)for(let j=i+1;j<Math.min(ch.length,i+6);j++){const a=ch[i][2],b=ch[j][2],x=Math.min(a.right,b.right)-Math.max(a.left,b.left),y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(x>4&&y>4){add("over",nm(e)+": "+nm(ch[i][0])+" x "+nm(ch[j][0])+" "+Math.round(x)+"x"+Math.round(y));break fora}}}
      let own="";for(const c of e.childNodes)if(c.nodeType===3)own+=c.data;
      if(own.trim()&&!/^(STYLE|SCRIPT|OPTION)$/.test(e.tagName)){
        if(/undefined|\bNaN\b|\[object|\bnull\b/.test(own))add("txt",pth(e));
        if(!/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)&&cs.display!=="inline"){
          if(e.scrollWidth>e.clientWidth+2&&cs.overflowX==="visible"&&e.clientWidth)add("clip","W "+pth(e)+" "+e.scrollWidth+">"+e.clientWidth);
          if(/hidden|clip/.test(cs.overflowY)&&e.scrollHeight>e.clientHeight+3&&cs.webkitLineClamp==="none")add("clip","H "+pth(e)+" "+e.scrollHeight+">"+e.clientHeight)}
        if(r0.right>W+2){let p=e,ok=false;while(p&&p!==document.body){const s=getComputedStyle(p);if(s.overflowX!=="visible"||s.position==="fixed"){ok=true;break}p=p.parentElement}if(!ok)add("wide",pth(e))}}
    }
    for(const k in o)if(!o[k].length)delete o[k]; return o};
  window.robo=async function(h,cap,so){
    const rep=window.__rep={h,done:false,n:0,total:0,find:[],miss:[]}, visto=new Set(); let ultimo="";
    const sig=b=>{const t=[];for(const k in b.dataset){const v=b.dataset[k];t.push(k+(/^[a-z][a-zA-Z-]{0,11}$/.test(v)&&!/^(id|fid|key)$/i.test(k)?"="+v:""))}return b.tagName+"."+(typeof b.className==="string"?b.className.trim().split(/\s+/).filter(c=>!/^(on|open|sel|cf-on|active)$/.test(c)).slice(0,3).join("."):"")+(b.id?"#"+b.id:"")+"["+t.join(",")+"]"+(t.length?"":(b.textContent||b.getAttribute("aria-label")||"").trim().replace(/\s+/g," ").replace(/\d+/g,"9").slice(0,24))};
    const btns=()=>[...document.querySelectorAll('button,[role=button],[role=tab],summary,a[href^="#"],[data-act],input[type=checkbox]')].filter(b=>!b.disabled&&!b.closest(".side,#nav")&&!b.matches("[data-oc-guardar]")&&vis(b)&&b.getBoundingClientRect().left<innerWidth&&!(b.closest("nav")&&b.matches('a[href^="#"]')));
    const acha=async s=>{for(let i=0;i<4;i++){const b=btns().find(x=>sig(x)===s);if(b)return b;await zz(120)}return null};
    const volta=async()=>{for(const x of document.querySelectorAll('button[aria-label="Fechar"],button[data-act=zvFechar],button[data-act=fechar]'))if(vis(x))x.click();document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}));await zz(40);location.hash="arquivo";await zz(60);location.hash=h;await zz(300)};
    const dets=()=>[...document.querySelectorAll("details")].filter(vis).map(d=>[(d.querySelector("summary")||d).textContent.trim().replace(/\s+/g," ").slice(0,40),d.open]);
    await volta();await zz(500);E.splice(0);const base=aud();rep.base=base;
    const passo=async(b,s,n)=>{rep.n++;rep.cur=s;parent.postMessage({type:"t:cur",h,s},"*");const d0=dets(),hh=location.hash,y0=scrollY;b.click();await zz(320);const f={},er=E.splice(0).filter(x=>!/ResizeObserver|evid|teste/.test(x));if(er.length)f.err=er.slice(0,3);
      const a=aud();for(const k in a){const nn=a[k].filter(x=>!(base[k]||[]).includes(x));if(nn.length)f[k]=nn.slice(0,4)}
      if(b.tagName!=="SUMMARY"&&location.hash===hh){const d1=dets(),fe=d0.filter(([t,o])=>o&&d1.some(([t2,o2])=>t2===t&&!o2)&&!d1.some(([t2,o2])=>t2===t&&o2)).map(x=>x[0]);if(fe.length)f.fechou=fe.slice(0,4)}
      const chv=JSON.stringify(f);if(chv!=="{}"&&chv!==ultimo)rep.find.push([n,s,(b.textContent||"").trim().replace(/\s+/g," ").slice(0,30),f]);ultimo=chv};
    const aba=s=>/tab|sub|pill|pasta/i.test(s), un=so||[...new Set(btns().map(sig))].sort((a,b)=>aba(a)-aba(b));rep.total=un.length;
    for(const s of un){if(rep.n>=cap){rep.miss.push(s);continue}if(visto.has(s))continue;visto.add(s);const b=await acha(s);if(!b){rep.miss.push(s);continue}const antes=new Set(btns().map(sig));await passo(b,s,1);
      const novos=[...new Set(btns().map(sig))].filter(x=>!antes.has(x)&&!visto.has(x)&&!un.includes(x)).slice(0,aba(s)?40:14);
      for(const q of novos){if(rep.n>=cap)break;visto.add(q);let nb=btns().find(x=>sig(x)===q);if(!nb){await volta();const p=btns().find(x=>sig(x)===s);if(p){p.click();await zz(300)}nb=btns().find(x=>sig(x)===q)}if(nb)await passo(nb,s+" > "+q,2)}
      if(rep.n%1===0)await volta()}
    rep.done=true};
};
R.preparar=async ref=>{
  const s=await raw("lib/runner/shim.ts","main");R.SHIM=s.slice(s.indexOf("`")+1,s.lastIndexOf("`"));
  const al=await fetch("/api/artifacts/"+ID+"?code=0",{cache:"no-store"}).then(r=>r.json());R.vid=al.artifact.currentVersionId;
  R.C=await fetch("/api/artifacts/"+ID+"/versions/"+R.vid+"?raw=1").then(r=>r.text());
  R.KV=(await fetch("/api/artifacts/"+ID+"/kv",{cache:"no-store"}).then(r=>r.json())).kv;
  await R.bloco(ref); return {len:R.C.length,kv:Object.keys(R.KV).length}};
R.bloco=async ref=>{R.BL=await raw("paineis/correcoes-2712/bloco.html",ref||"claudinho/project-thread-v3ms7n");R.RM=JSON.parse(await raw("paineis/correcoes-2712/remendos.json",ref||"claudinho/project-thread-v3ms7n"));const o=R.aplica(R.C);R.C2=o.c;return {bloco:R.BL.length,remendos:o.n}};
R.aplica=c=>{const n=R.RM.map(([a])=>c.split(a).length-1);if(n.some(x=>x!==1))throw new Error("remendo não bate: "+n);for(const [a,b] of R.RM)c=c.split(a).join(b);const i=c.lastIndexOf("</body>");return {n:n.length,c:c.slice(0,i)+R.BL+c.slice(i)}};
R.novo=(code,w,h)=>new Promise(res=>{const f=document.createElement("iframe");f.className="par";f.setAttribute("sandbox","allow-scripts allow-forms allow-modals");
  f.style.cssText="position:fixed;left:0;top:0;width:"+(w||1242)+"px;height:"+(h||(w?780:587))+"px;z-index:99999;border:0;background:#fff";const pend={};let port;
  const I={f,writes:[],T:(c,ms)=>new Promise(r=>{const id=Math.random();pend[id]=r;f.contentWindow.postMessage({type:"t:eval",id,code:c},"*");relogio(()=>r("TIMEOUT"),ms||20000)}),fim:()=>{removeEventListener("message",on);f.remove()}};
  const MC=R.MC=R.MC||{};
  const on=e=>{if(e.source!==f.contentWindow)return;const d=e.data||{};
    if(d.type==="t:tm"){relogio(()=>{if(f.contentWindow)f.contentWindow.postMessage({type:"t:tk",id:d.id},"*")},d.ms);return}
    if(d.type==="shell:ready"&&!port){const ch=new MessageChannel();port=ch.port1;port.onmessage=async m=>{m=m.data||{};if(m.type==="kv:set")I.writes.push(m.key);if(m.type!=="rpc")return;
        if(m.method==="mcp"&&/^(list_|get_|search_|lookup$|search$)/.test(m.args[1])){const k=JSON.stringify(m.args);if(R.semGoogle){port.postMessage({type:"rpc:result",id:m.id,error:{code:"teste",message:"sem Google no teste"}});return}try{const j=await (MC[k]=MC[k]||fetch("/api/mcp",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({server:m.args[0],tool:m.args[1],args:m.args[2]||{}})}).then(r=>r.json()));port.postMessage({type:"rpc:result",id:m.id,result:j&&j.error?undefined:j,error:j&&typeof j.error==="object"?j.error:undefined})}catch(x){port.postMessage({type:"rpc:result",id:m.id,error:{code:"x",message:""+x}})}}
        else port.postMessage({type:"rpc:result",id:m.id,error:{code:"teste",message:"cópia de teste"}})};
      const S="<scr"+"ipt>",Z="</scr"+"ipt>";
      f.contentWindow.postMessage({type:"load",html:code.replace(/<head(\s[^>]*)?>/i,x=>x+S+R.SHIM+Z+S+"("+AGENTE+")()"+Z),kv:JSON.parse(JSON.stringify(R.KV))},"*",[ch.port2]);relogio(()=>res(I),4000)}
    if(d.type==="t:cur")(R.CUR[d.h]=R.CUR[d.h]||[]).push(d.s);
    if(d.type==="t:res"&&pend[d.id]){pend[d.id](d.r);delete pend[d.id]}};
  addEventListener("message",on);f.src="https://sielskis-run.alinesielskismelo.workers.dev/run/shell?v=2&parent="+encodeURIComponent(location.origin);document.body.append(f)});
R.lote=async(hs,cap,w,code)=>{const my=R.my=Math.random();R.pend=hs.length;for(const h of hs){const key=h+(w?"@"+w:"");let so=null,tot={n:0,total:0,find:[],miss:[],done:false};
    for(let v=0;v<8;v++){if(my!==R.my)return;const I=await R.novo(code||R.C2,w);R.atual=I;I.T("robo("+JSON.stringify(h)+","+(cap||110)+","+JSON.stringify(so)+").catch(e=>{__rep.fail=e.message;__rep.done=true});return 1");let nul=0,ult=null;
      for(let i=0;i<120;i++){await espera(1500);const r=await I.T("return window.__rep",6000);if(r==="TIMEOUT"||!r){if(++nul>4){tot.fail="caiu em "+(R.CUR[h]||[]).slice(-1)[0];break}continue}nul=0;ult=r;R.RES[key]={...tot,n:tot.n+r.n,total:tot.total||r.total,base:r.base,find:[...tot.find,...r.find],miss:r.miss};if(r.done||my!==R.my)break}
      I.fim();if(!ult)break;tot.n+=ult.n;tot.total=tot.total||ult.total;tot.base=tot.base||ult.base;tot.find.push(...ult.find);const m=ult.miss||[];if(!m.length||(so&&m.length>=so.length))  {tot.miss=m;break}so=m}
    tot.done=true;R.RES[key]=tot;R.pend--}};
R.curto=()=>Object.entries(R.RES).map(([k,v])=>k+" "+v.n+" de "+v.total+(v.done?" ok":"")+(v.fail?" FALHA":"")+" faltou "+(v.miss||[]).length+" | "+v.find.map(f=>"«"+f[2]+"» "+Object.keys(f[3]).join(",")).join(" ; "));
R.det=(k)=>(R.RES[k]||{find:[]}).find.map(f=>({botao:f[2],nivel:f[0],...f[3]}));
R.ver=(f)=>Object.fromEntries(Object.entries(R.RES).filter(([k])=>!f||f.includes(k)).map(([k,v])=>[k,[v.n+"/"+v.total,v.done,v.fail||"","base "+JSON.stringify(v.base||{}).slice(0,600),...(v.find||[]).map(f=>JSON.stringify(f).slice(0,420)).slice(0,25)]]));
return R})();
