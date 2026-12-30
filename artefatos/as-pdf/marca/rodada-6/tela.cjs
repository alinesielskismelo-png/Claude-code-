const fs=require('fs'),R='/home/claude/Claude-code-/artefatos/as-pdf/testes/';const {abre}=require(R+'apoio'),{monta}=require(R+'cena');
(async()=>{const L=fs.readFileSync('logo-marinho.svg','utf8'),C=fs.readFileSync('simbolo-marinho.svg','utf8');
await Promise.all([[1366,860,L,'pc'],[390,844,C,'cel']].map(async([w,h,s,n])=>{const {b,p,leva}=await abre({viewport:{width:w,height:h},deviceScaleFactor:2});await leva('Direito das Sucessões.pdf');await monta(p);
await p.evaluate(s=>{const m=document.querySelector('#bcasasair');m.innerHTML=s;m.style.cssText='padding:0 8px 0 4px;display:flex;align-items:center;flex:none';const v=m.firstElementChild;v.style.cssText='height:26px;width:auto;display:block'},s);await p.waitForTimeout(500);await p.screenshot({path:`tela-${n}.png`});
if(n=='pc'){console.log(JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('#barra .fb')].map(e=>{const s=e.querySelector('svg').getBoundingClientRect(),r=document.createRange();r.selectNodeContents(e.lastElementChild.tagName=='svg'?e:e.lastElementChild);const t=r.getBoundingClientRect();return [e.textContent.trim(),s.y,t.bottom,e.getBoundingClientRect().y]}))));
await p.fill('.bus input','herança');await p.keyboard.press('Enter');await p.waitForTimeout(900);await p.screenshot({path:'tela-busca.png',clip:{x:0,y:0,width:900,height:860}})}
await b.close()}))})()
