/* Estudos: planejador, cronômetro, disciplinas e histórico (Painel).
   Banco (window.claude db), um documento por item:
   estudomat    {nome, tipos[fac|pes|cur|pq], cor, prof, datas[{id,nome,data,ag}], mats[{id,nome,url}], agd, arq, criado}  (cat fac/pes antigo continua sendo lido)
   estudocont   {mat, nome, feito, feitoEm, ordem, arq}  id calculado de disciplina + nome: o texto antigo em `assunto` vira conteúdo sem reescrever nada
   estudoplano  {data, hora, mat, assunto, tipo, feito, ag{cal,id}, criado}
   estudoreg    {data, mat, matNome, assunto, tipo, seg, pausa, como, qt, ac, revisar, planoId, inicio, fim, estrelas}
   estudometa   {nome, mat, ate, texto, feito}   estudopost {modelo, cor, texto, criado}   estudolista {texto, feito, feitoEm, criado}
   estudoconfig/ativo {sessao}   estudoconfig/aspdf {url}
   Tudo é desenhado dentro de shadow DOM: o CSS do Painel não entra e o daqui não sai. */
const I={cal:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',timer:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V10M9.5 2.5h5M18.5 6.5l1.5-1.5"/>',tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',plus:'<path d="M12 5v14M5 12h14"/>',pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',play:'<path d="M8 5.5v13l10.5-6.5z"/>',pause:'<path d="M9 6v12M15 6v12"/>',stop:'<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>',left:'<path d="M15 6l-6 6 6 6"/>',right:'<path d="M9 6l6 6-6 6"/>',down:'<path d="M6 9l6 6 6-6"/>',up:'<path d="M6 15l6-6 6 6"/>',exp:'<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>',shrink:'<path d="M4 14h6v6M20 10h-6V4M10 14l-7 7M14 10l7-7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',chk:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',fire:'<path d="M12 22c4 0 7-2.7 7-6.8 0-3.7-2.6-6.2-4.4-8.4-.3 2.1-1.3 3.3-2.6 3.9C12.3 7.4 10.8 4.6 8.6 2.5 8.5 6.6 5 9.3 5 15.2 5 19.3 8 22 12 22z"/>',cafe:'<path d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 2.5v3M12 2.5v3"/>',cap:'<path d="M2 9l10-5 10 5-10 5zM6 11.5V17c3 2.5 9 2.5 12 0v-5.5"/>',srch:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',pdf:'<path d="M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h5"/>',go:'<path d="M7 17L17 7M9 7h8v8"/>',flag:'<path d="M6 21V4h11l-2 4 2 4H6"/>',undo:'<path d="M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',link:'<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7L11.8 7.2M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5"/>',alert:'<path d="M12 3.5 22 20H2zM12 10v4.5M12 17.3v.01"/>',bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4"/>',som:'<path d="M4 9.5h4L13 5v14l-5-4.5H4zM16.5 8.5a5 5 0 0 1 0 7"/>',
folder:'<path d="M3 6h6l2 2.5h10V19H3z"/>',
pes:'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',cur:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4M8 21h8M10 7.3v5.4l4.6-2.7z"/>',pq:'<path d="M6 18h8M3 22h18M14 22a7 7 0 1 0 0-14h-1M9 14h2M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2ZM12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3"/>'};
const T={fac:['Faculdade','cap'],pes:['Pessoal','pes'],cur:['Curso','cur'],pq:['Pesquisa','pq']},LT=Object.keys(T);
const DS=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'],DL=['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'],
MS='Jan Fev Mar Abr Mai Jun Jul Ago Set Out Nov Dez'.split(' '),ML='Janeiro Fevereiro Março Abril Maio Junho Julho Agosto Setembro Outubro Novembro Dezembro'.split(' ');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const SP='M12 1.5c.7 6.2 3.2 9.4 10.5 10.5-7.3 1.1-9.8 4.3-10.5 10.5C11.3 16.3 8.8 13.1 1.5 12 8.8 10.9 11.3 7.7 12 1.5Z';
const es=(s=15,c='currentColor')=>`<svg class="e" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="${SP}" fill="${c}"/></svg>`;
const star=(x,y,s,c,o=1)=>`<path transform="translate(${x-s/2} ${y-s/2}) scale(${s/24})" d="${SP}" fill="${c}" opacity="${o}"/>`;
const circ=(x,y,r,c,o,x2='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1.2" ${x2}/>`;
const pts=(W,H,n,c,o0=.25,o1=.6,sd=7)=>{let s=sd,r=()=>(s=s*16807%2147483647)/2147483647,t='';for(let i=0;i<n;i++)t+=`<circle cx="${(r()*W).toFixed(1)}" cy="${(r()*H).toFixed(1)}" r="${(r()<.85?.9+r()*.6:1.6+r()*.7).toFixed(2)}" fill="${c}" opacity="${(o0+r()*(o1-o0)).toFixed(2)}"/>`;return t};
/* botões: ib = só ícone; at = atributos de ação */
const at=(a,v,k)=>` data-a="${a}"${v!=null?` data-v="${esc(v)}"`:''}${k!=null?` data-k="${esc(k)}"`:''}`;
const ib=(n,l,a='')=>`<button type="button" class="ib" aria-label="${esc(l)}" title="${esc(l)}"${a}>${ic(n)}</button>`;
const seta=(n,l,a='')=>`<button type="button" class="y-st" aria-label="${l}"${a}>${ic(n)}</button>`;

/* ---------- datas e tempo ---------- */
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8),p2=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),dt=s=>{const a=s.split('-');return new Date(+a[0],+a[1]-1,+a[2]||1)},hoje=()=>iso(new Date());
const soma=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)},seg_=s=>soma(s,-((dt(s).getDay()+6)%7)),br=s=>s?s.slice(8)+'/'+s.slice(5,7)+'/'+s.slice(0,4):'';
const mesMais=(m,n)=>{const d=dt(m+'-01');d.setMonth(d.getMonth()+n);return iso(d).slice(0,7)},fimMes=m=>{const d=dt(m+'-01');return new Date(d.getFullYear(),d.getMonth()+1,0).getDate()};
const hms=s=>{s=Math.max(0,Math.floor(s));return p2(s/3600|0)+':'+p2(s%3600/60|0)+':'+p2(s%60)};
const hm=m=>m?`${m/60|0}h${p2(Math.round(m)%60)}`:'0h',hs=s=>{const m=Math.round((s||0)/60);return `${m/60|0}h${p2(m%60)}`};
const numSemana=s=>{const d=dt(s),t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));t.setUTCDate(t.getUTCDate()+4-(t.getUTCDay()||7));const y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return Math.ceil(((t-y)/864e5+1)/7)};
/* "2h05", "2:05", "45 min", "125" (minutos) */
const leTempo=t=>{t=String(t||'').toLowerCase().replace(/\s/g,'');if(!t)return 0;let m=t.match(/^(\d{1,3})[h:](\d{0,2})(?:m(?:in)?)?$/);if(m)return +m[1]*3600+(+m[2]||0)*60;m=t.match(/^(\d{1,4})(?:m(?:in)?)?$/);return m?+m[1]*60:NaN};
const leHora=t=>{const m=String(t||'').trim().match(/^(\d{1,2})(?:[:h.]?(\d{2}))?h?$/i);if(!m||+m[1]>23||+(m[2]||0)>59)return '';return p2(m[1])+':'+p2(m[2]||0)};

/* ---------- cor: a Aline escolhe; daqui saem os tons de cada peça ---------- */
const hsv=(h,s,v)=>{s/=100;v/=100;const f=n=>{const k=(n+h/60)%6;return Math.round(255*(v-v*s*Math.max(0,Math.min(k,4-k,1))))};return '#'+[f(5),f(3),f(1)].map(x=>x.toString(16).padStart(2,'0')).join('')};
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),hex=a=>'#'+a.map(x=>Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,'0')).join('');
const deHex=c=>{const [r,g,b]=rgb(c).map(x=>x/255),v=Math.max(r,g,b),d=v-Math.min(r,g,b);let h=!d?0:v==r?((g-b)/d+6)%6:v==g?(b-r)/d+2:(r-g)/d+4;return {h:Math.round(h*60),s:v?Math.round(d/v*100):0,v:Math.round(v*100)}};
const mix=(a,b,t)=>{const x=rgb(a),y=rgb(b);return hex(x.map((q,i)=>q+(y[i]-q)*t))},esc_=(c,k)=>hex(rgb(c).map(x=>x*k));
const lum=c=>{const f=rgb(c).map(x=>(x/=255)<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*f[0]+.7152*f[1]+.0722*f[2]},contr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const PAL={};const pal=c=>{if(!/^#[0-9a-f]{6}$/i.test(c||''))c='#8A86A8';if(PAL[c])return PAL[c];let f=esc_(c,.82);while(contr(f,'#FFF9F1')<4.7)f=esc_(f,.95);let t=c;while(contr(t,'#FFF9F1')<3.1)t=esc_(t,.95);
 return PAL[c]={c:t,f,l:mix(c,'#ffffff',.87),g:[mix(t,'#ffffff',.24),esc_(t,.87)],s:mix(t,'#ffffff',.34),i:contr(t,'#FFF9F1')>=3?'#FFF9F1':'#1D2A5C'}};

/* ---------- dados ---------- */
const DB={mat:[],cont:[],plano:[],reg:[],meta:[],post:[],lista:[]},COL={mat:'estudomat',cont:'estudocont',plano:'estudoplano',reg:'estudoreg',meta:'estudometa',post:'estudopost',lista:'estudolista'},KS=Object.keys(COL);
let S=null,aspdf='';const ERR={},MORTO={};
const Store={db:null,modo:'?',
 iniciar(){const c=window.claude;if(!c||typeof c.use!='function')return Store.local();
  c.use('db').then(db=>{Store.db=db;Store.modo='db';
   KS.forEach(k=>db.collection(COL[k]).onSnapshot(s=>{const a=[];s.docs.forEach(d=>{const v=d.data();if(v)a.push(Object.assign({},v,{id:d.id}))});DB[k]=a;KS.forEach(q=>{if(q==k)for(const e in ERR)if(ERR[e].k==k&&ERR[e].o){DB[k]=DB[k].filter(x=>x.id!=ERR[e].o.id).concat(ERR[e].o)}});logo()},()=>{st.semBanco=1;logo()}));
   let um=1;db.doc('estudoconfig/ativo').onSnapshot(d=>{if(!um)return;um=0;const v=d&&d.exists?d.data()||{}:{};if(v.sessao&&!S){S=v.sessao;if(S.assunto==null)S.assunto='';tudo()}},()=>{});
   db.doc('estudoconfig/aspdf').onSnapshot(d=>{aspdf=d&&d.exists?(d.data()||{}).url||'':'';logo()},()=>{});
  }).catch(()=>{st.semBanco=1;tudo()})},
 local(){Store.modo='local';let d={};try{d=JSON.parse(localStorage.getItem('painel:estudos')||'{}')||{}}catch(e){}KS.forEach(k=>DB[k]=d[k]||[]);S=d.sessao||null;aspdf=d.aspdf||'';tudo()},
 grava(){const d={sessao:S,aspdf};KS.forEach(k=>d[k]=DB[k]);localStorage.setItem('painel:estudos',JSON.stringify(d))},
 envia(k,o,del){const id=k+'/'+o.id;let p;try{if(Store.modo=='db'){const r=Store.db.collection(COL[k]).doc(o.id);if(del)p=r.delete();else{const c=JSON.parse(JSON.stringify(o));delete c.id;p=r.set(c)}}else if(Store.modo=='local'){Store.grava();p=Promise.resolve()}else p=Promise.reject(new Error('banco'))}catch(e){p=Promise.reject(e)}
  return Promise.resolve(p).then(()=>{if(ERR[id]){delete ERR[id];logo()}},()=>{ERR[id]={k,o:del?null:o,id:o.id,del:!!del};logo()})},
 put(k,o){const i=DB[k].findIndex(x=>x.id==o.id);if(i<0)DB[k].push(o);else DB[k][i]=o;return Store.envia(k,o)},
 del(k,id){DB[k]=DB[k].filter(x=>x.id!=id);return Store.envia(k,{id},1)},
 sT:null,sessao(){clearTimeout(Store.sT);Store.sT=setTimeout(()=>{try{if(Store.modo=='db')Store.db.doc('estudoconfig/ativo').set({sessao:S?JSON.parse(JSON.stringify(S)):null}).catch(()=>{});else Store.grava()}catch(e){}},300)},
 pdf(u){aspdf=u;try{if(Store.modo=='db')Store.db.doc('estudoconfig/aspdf').set({url:u});else Store.grava()}catch(e){}}};
/* excluir na hora, com Desfazer na própria linha por 12 s; o compromisso na agenda só sai quando o prazo passa */
function exclui(k,id,fim){const o=DB[k].find(x=>x.id==id);if(!o)return;MORTO[k+'/'+id]={k,o,fim,i:DB[k].indexOf(o)};Store.del(k,id);const m=MORTO[k+'/'+id];m.t=setTimeout(()=>{if(MORTO[k+'/'+id]!==m)return;delete MORTO[k+'/'+id];if(fim)fim(o);logo()},12000);logo()}
function desfaz(c){const m=MORTO[c];if(!m)return;clearTimeout(m.t);delete MORTO[c];if(m.volta)m.volta();else Store.put(m.k,m.o);tudo()}
const L=k=>{const a=DB[k].slice();for(const c in MORTO){const m=MORTO[c];if(m.k!=k)continue;const j=a.findIndex(x=>x.id==m.o.id);a.splice(j<0?Math.min(m.i||0,a.length):j,j<0?0:1,Object.assign({},m.o,{_m:c}))}return a};
const linhaX=(t,c,cl='')=>`<div class="z-ln ${cl}" role="status"><i>${ic('trash')}</i><b>${t}</b><button type="button"${at('desfaz',c)} data-f="dz-${esc(c)}">${ic('undo')}Desfazer</button></div>`;
const falha=(k,id)=>{const e=ERR[k+'/'+id];return e?`<button type="button" class="n-er"${at('denovo',k+'/'+id)}>${ic('alert')}<span>Não guardou</span><b>Tentar de novo</b></button>`:''};

const mat=id=>DB.mat.find(m=>m.id==id),nome=(id,r)=>{const m=mat(id);return m?m.nome:r&&r.matNome||'Disciplina excluída'},cor=id=>pal((mat(id)||{}).cor);
const curto=n=>String(n).replace(/^Direito (?=[A-ZÀ-Ý])/,''),nc=(id,r)=>esc(curto(nome(id,r)));
const tiposDe=m=>{const t=(m&&m.tipos||[]).filter(k=>T[k]);return t.length?t:[m&&m.cat=='pes'?'pes':'fac']},tipoI=o=>T[o.tipo]?o.tipo:tiposDe(mat(o.mat))[0];
const mats=()=>DB.mat.filter(m=>!m.arq).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR')),vivo=o=>{const m=mat(o.mat);return m&&!m.arq};
const dot=id=>`<i class="d" style="background:${cor(id).c}"></i>`,tl=(id,k)=>`<i class="x-pl" style="background:${cor(id).c};color:${cor(id).i}">${ic(T[k][1])}</i>`;
/* conteúdos: guardados + os que já existem escritos nos estudos */
const norm=s=>String(s||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
const nomeCont=s=>{let t=String(s||'').trim().split(/[:\n;]|\.(?:\s|$)/)[0].trim();if(t.length>70)t=t.slice(0,70).replace(/\s+\S*$/,'')+'…';return t};
const cid=(m,s)=>{const t=norm(nomeCont(s));if(!t)return '';let h=5381;for(const c of t)h=(h*33^c.codePointAt(0))>>>0;return 'c-'+m+'-'+h.toString(36)};
function conts(m){const r={};DB.cont.filter(c=>c.mat==m).forEach(c=>r[c.id]=Object.assign({seg:0},c));const poe=(o,q)=>{if(o.mat!=m)return;const i=cid(m,o.assunto);if(!i)return;const c=r[i]||(r[i]={id:i,mat:m,nome:nomeCont(o.assunto),feito:false,ordem:q||0,seg:0,_v:1});c.seg+=o.seg||0;if(c._v&&q&&q<c.ordem)c.ordem=q};
 DB.reg.forEach(o=>poe(o,o.inicio||0));DB.plano.forEach(o=>poe(o,o.criado||0));return Object.values(r).filter(c=>!c.arq).sort((a,b)=>(a.ordem||0)-(b.ordem||0))}
const ctNome=o=>{const c=DB.cont.find(x=>x.id==cid(o.mat,o.assunto));return c&&!c.arq&&c.nome!=nomeCont(c.orig||c.nome)?c.nome:String(o.assunto||'')};
const gravaCont=(c,q)=>{const o=Object.assign({},c,q);delete o.seg;delete o._v;return Store.put('cont',o)};
const garante=(m,s,q)=>{const i=cid(m,s);if(!i)return;const c=DB.cont.find(x=>x.id==i);if(!c||c.arq||q)gravaCont(c||{id:i,mat:m,nome:nomeCont(s),orig:nomeCont(s),feito:false,ordem:Date.now()},Object.assign({arq:false},q))};
const estrelas=s=>Math.floor((s||0)/1800),regEst=r=>estrelas(r.seg);
const doTipo=o=>st.tipo=='tudo'||tipoI(o)==st.tipo;
const somaS=a=>a.reduce((x,r)=>x+(r.seg||0),0),entre=(a,b)=>DB.reg.filter(r=>r.data>=a&&r.data<=b);
const planos=()=>DB.plano.filter(vivo);
const seguidos=()=>{const d={};DB.reg.forEach(r=>d[r.data]=1);let x=hoje();if(!d[x])x=soma(x,-1);let n=0;while(d[x]){n++;x=soma(x,-1)}return n};
const juntaE=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];
const tiposTx=m=>{const a=tiposDe(m).map(k=>T[k][0]);return juntaE(a.map((x,i)=>i?x.toLowerCase():x))};
const urlOk=u=>{try{const x=new URL(/^https?:\/\//i.test(u)?u:'https://'+u);return /^https?:$/.test(x.protocol)&&x.hostname.includes('.')?x.href:''}catch(e){return ''}};

/* ---------- agenda do Google (mesma ponte do Início); só horário de começo ---------- */
const AG=()=>window.__AG||{};let api=null,cals=null;
const chama=(t,a)=>(api?Promise.resolve(api):Promise.resolve(window.claude&&window.claude.use?window.claude.use('mcp'):Promise.reject(new Error('sem agenda'))).then(w=>api=AG().mcp||w)).then(p=>p.callTool(AG().server||'Google Calendar',t,a)).then(r=>{if(r&&r.error)throw r.error;return r&&r.payload||r});
const qualCal=()=>cals?Promise.resolve(cals):chama('list_calendars',{}).then(r=>{const l=(r.calendars||[]).filter(c=>(c.accessRole=='owner'||c.accessRole=='writer')&&!/di[áa]rio/i.test(c.summary||'')),c=l.find(x=>/faculdade/i.test(x.summary||''))||l.find(x=>x.primary)||l[0];return cals=c?c.id:'primary'});
const agCria=o=>qualCal().then(cal=>{const q={calendarId:cal,summary:o.t,description:o.x||''};if(o.h){q.allDay=false;q.startTime=q.endTime=o.d+'T'+o.h+':00'}else{q.allDay=true;q.startTime=o.d;q.endTime=soma(o.d,1)}
 return chama('create_event',q).then(e=>{const id=e&&(e.id||e.event&&e.event.id);if(!id)throw new Error('sem confirmação');try{api.invalidate&&api.invalidate(AG().server||'Google Calendar')}catch(x){}return {cal,id}})});
const agTira=a=>a&&a.id?chama('delete_event',{calendarId:a.cal,eventId:a.id}).catch(()=>{}):Promise.resolve();
const AGE={};
function planoAg(id,quer){const p=DB.plano.find(x=>x.id==id);if(!p)return;const velho=p.ag;delete AGE[id];if(!quer){if(velho){Store.put('plano',Object.assign({},p,{ag:null}));agTira(velho)}return}
 agCria({t:'Estudar '+nome(p.mat)+(p.assunto?': '+nomeCont(p.assunto):''),d:p.data,h:p.hora,x:p.assunto}).then(a=>{const q=DB.plano.find(x=>x.id==id);if(!q)return agTira(a);Store.put('plano',Object.assign({},q,{ag:a}));if(velho)agTira(velho);logo()}).catch(()=>{AGE[id]=1;logo()})}
