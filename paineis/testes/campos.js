/* Robô 2: escreve em cada campo de texto da página e confere se o texto e o foco sobrevivem. */
window.roboCampos=async function(h){
  const zz=ms=>new Promise(r=>setTimeout(r,ms)),out={h,n:0,ruim:[]};window.__campos=out;location.hash="arquivo";await zz(80);location.hash=h;await zz(900);
  const vis=e=>e.checkVisibility()&&e.getBoundingClientRect().width>2;
  const campos=()=>[...document.querySelectorAll('textarea,input:not([type]),input[type=text],input[type=search],input[type=url],[contenteditable=true]')].filter(e=>vis(e)&&!e.disabled&&!e.readOnly&&!e.closest('.side'));
  const id=e=>e.tagName+(e.id?'#'+e.id:'')+'['+Object.entries(e.dataset).map(x=>x.join('=').slice(0,30)).join(',')+']'+(e.placeholder||e.getAttribute('aria-label')||'').slice(0,40);
  const feito=new Set();
  const testar=async ctx=>{for(let k=0;k<25;k++){const e=campos().find(x=>!feito.has(ctx+id(x)));if(!e)break;const nome=id(e);feito.add(ctx+nome);out.n++;__err.splice(0);const ce=e.isContentEditable;
      e.focus();const y=scrollY;
      for(const ch of 'abc'){const a=document.activeElement;if(a&&a.matches('textarea,input,[contenteditable=true]'))document.execCommand('insertText',false,ch);await zz(40)}
      await zz(700);const at=document.activeElement,v=at?(at.isContentEditable?at.textContent:at.value||''):'';const p=[];
      if(!at||id(at)!==nome)p.push('perdeu o foco');else if(!v.includes('abc'))p.push('texto virou "'+v.slice(-12)+'"');
      if(Math.abs(scrollY-y)>200)p.push('rolou '+(scrollY-y));if(__err.length)p.push(__err.splice(0).slice(0,2).join(' / '));if(p.length)out.ruim.push(ctx+' '+nome+': '+p.join('; '));if(at&&at.blur)at.blur();await zz(120)}};
  await testar('');
  for(const s of [...document.querySelectorAll('details:not([open])>summary')].slice(0,14)){if(!s.isConnected||!vis(s))continue;s.click();await zz(150);await testar('secao')}
  out.done=true;return out};
