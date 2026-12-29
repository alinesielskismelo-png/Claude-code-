const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();for(const w of[1242,1093,390]){const p=await b.newPage({viewport:{width:w,height:800},deviceScaleFactor:2});p.on('pageerror',e=>console.log('ERRO',e.message));await p.goto('file://'+__dirname+'/t.html');
const h=await p.evaluate(()=>{const d=new Date(),f=x=>x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2)+'-'+('0'+x.getDate()).slice(-2);const y=new Date(d-864e5),z=new Date(+d+864e5*3);localStorage.setItem('painel:tarefas',JSON.stringify([{id:'a',titulo:'Terminar de ajustar site e funcionalidade',data:f(d),feita:false,feitaEm:0,criada:1},{id:'o',titulo:'De ontem',data:f(y),feita:false,feitaEm:0,criada:2},{id:'z',titulo:'Futura',data:f(z),feita:false,feitaEm:0,criada:3}]));localStorage.removeItem('painel:focos')});await p.reload();
const L=()=>p.evaluate(()=>[...document.querySelectorAll('.tfd-it')].map(l=>l.querySelector('.tfd-tx').textContent.slice(0,14)+'|'+l.querySelector('.tfd-pr').getAttribute('aria-label').slice(12)+(l.classList.contains('tfd-ok')?'|ok':'')).join(' ; '));
console.log(w,'inicio',await L());
await p.screenshot({path:`t0-${w}.png`,fullPage:true});
await p.fill('.tfd-ad input','Comprar <b>água</b>');await p.click('.tfd-np .tfd-pr');await p.click('.tfd-mn [data-v="3"]');await p.click('.tfd-go');console.log('add',await L());
await p.click('[data-id=o] .tfd-ck');console.log('risca',await L());
await p.click('[data-id=a] .tfd-ex');console.log('exclui',await L());await p.click('.tfd-dz');console.log('desfaz',await L());
await p.focus('[data-id=a] .tfd-mv');await p.keyboard.press('ArrowDown');console.log('desce',await L());
const g=await p.locator('[data-id=a] .tfd-mv').boundingBox();await p.mouse.move(g.x+8,g.y+20);await p.mouse.down();await p.mouse.move(g.x+8,g.y-20,{steps:5});await p.mouse.move(g.x+8,g.y-40,{steps:5});await p.mouse.up();console.log('arrasta',await L());
for(const[a,t,s]of[['Pesquisa','Avançar o artigo da FDRP',['Reler a introdução','Conferir as referências','Escrever a conclusão']],['Faculdade','Deixar a matrícula de 2027 pronta',['Escolher as disciplinas','Enviar pelo portal']]]){await p.click('.smn-nf');await p.selectOption('.smn-bx select',a);await p.fill('.smn-bx [name=titulo]',t);await p.click('.smn-gd');for(const x of s){await p.fill('.smn-ap input',x);await p.keyboard.press('Enter')}await p.fill('.smn-ap input','');await p.keyboard.press('Enter')}
if(w<500)await p.click('.smn-f[data-i="0"] h3');
await p.click('.smn-f[data-i="0"] .smn-ps1');await p.click('.smn-f[data-i="0"] .smn-lv');console.log('leva',await L());
await p.evaluate(()=>{const l=[...document.querySelectorAll('.tfd-it')].find(l=>/Conferir/.test(l.textContent));l.querySelector('.tfd-ck').click()});
console.log('passos',await p.evaluate(()=>[...document.querySelectorAll('.smn-f[data-i="0"] .smn-ps1')].map(b=>b.textContent+b.getAttribute('aria-checked')).join(';')));
await p.screenshot({path:`t1-${w}.png`,fullPage:true});
await p.click('.smn-f[data-i="0"] .smn-ed');await p.screenshot({path:`t2-${w}.png`,fullPage:true});await p.click('.smn-xp');await p.click('.smn-gd');
await p.click('.smn-px');console.log('trazer',await p.locator('.smn-tz').count());await p.click('.smn-tz');console.log(await p.evaluate(()=>document.querySelector('.smn-fs').innerText.replace(/\n+/g,' / ')));
await p.reload();console.log('recarrega',await L(),await p.locator('.smn-f:not(.smn-novo)').count());
console.log(JSON.stringify(await p.evaluate(()=>({sw:document.documentElement.scrollWidth,peq:[...document.querySelectorAll('.tfd *,.smn *')].filter(e=>e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType==3&&n.data.trim())&&parseFloat(getComputedStyle(e).fontSize)<14).length}))))}await b.close()})()
