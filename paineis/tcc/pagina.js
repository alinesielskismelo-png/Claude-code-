/* página própria do TCC: cria a seção #view-tcc e um item no menu, ramificado de Pesquisa e logo abaixo dela */
(function(){
"use strict";
var main=document.querySelector('main');if(!main||document.getElementById('view-tcc'))return;
var pg=document.createElement('div');pg.className='page';pg.id='view-tcc';pg.hidden=true;
var n=document.createElement('div');n.id='tcc';n.className='tz';n.appendChild(document.createElement('div'));pg.appendChild(n);main.appendChild(pg);window.TCC.montar(n.firstChild);
if(window.TCC_SO){pg.hidden=false;window.TCC.redesenha();return}
var ref=document.querySelector('#nav a[data-page="pesquisa"]')||document.querySelector('nav a[href="#pesquisa"]'),it=null;
if(ref){it=ref.cloneNode(true);it.dataset.page='tcc';it.setAttribute('href','#tcc');it.removeAttribute('id');it.removeAttribute('aria-current');it.classList.remove('active','on');it.classList.add('tcc-item');var ig=it.querySelector('svg');if(ig){ig.setAttribute('viewBox','0 0 24 24');ig.innerHTML='<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'}
 var tx=document.createTreeWalker(it,NodeFilter.SHOW_TEXT),k;while((k=tx.nextNode()))if(k.nodeValue.trim()==='Pesquisa')k.nodeValue=k.nodeValue.replace('Pesquisa','TCC');
 it.style.paddingLeft=(parseFloat(getComputedStyle(ref).paddingLeft)||10)+18+'px';ref.insertAdjacentElement('afterend',it)}
function vista(){return (location.hash||'').slice(1).split('/')[0]==='tcc'}
function aplica(){if(!vista()){pg.hidden=true;if(it)it.removeAttribute('aria-current');return}
 document.querySelectorAll('main > .page').forEach(function(v){v.hidden=v!==pg});
 document.querySelectorAll('#nav a').forEach(function(a){if(a===it)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})}
addEventListener('hashchange',function(){aplica();if(vista()){setTimeout(aplica,0);window.scrollTo(0,0)}});
setTimeout(aplica,0);setTimeout(aplica,600);
})();
