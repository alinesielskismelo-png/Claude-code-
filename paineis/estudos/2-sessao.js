/* ---------- estado da tela ---------- */
const st={tab:'sem',sem:seg_(hoje()),tipo:'tudo',modo:'cro',dig:[0,45,0],alarme:true,som:'sino',pz:0,mat:'',ass:'',planoId:null,foco:false,canc:null,
 mes:hoje().slice(0,7),dia:hoje(),pend:null,dis:null,ftipo:'tudo',ec:null,feitas:false,hper:'s',hdia:hoje(),hdis:null,hbus:'',hac:null,elis:null,edpdf:false,semBanco:0,novo:{lista:'',cont:''},rol:{}};
const PREF='painel:estudos:pref',SONS={sino:'Sino suave',campainha:'Campainha',gotas:'Gotas'},PZ=[[0,'Desligado'],[25,'A cada 25 min'],[45,'A cada 45 min'],[50,'A cada 50 min'],[60,'A cada 1 hora']];
try{const p=JSON.parse(localStorage.getItem(PREF)||'{}');if(SONS[p.som])st.som=p.som;if(p.alarme===false)st.alarme=false;if(Array.isArray(p.dig)&&p.dig.length==3)st.dig=p.dig.map(Number);if(p.pz)st.pz=+p.pz}catch(e){}
const salvaPref=()=>{try{localStorage.setItem(PREF,JSON.stringify({som:st.som,alarme:st.alarme,dig:st.dig,pz:st.pz}))}catch(e){}};
/* ---------- cronômetro e timer ---------- */
const dec=()=>S?(S.acum||0)+(S.rodando?(Date.now()-S.desde)/1000:0):0,resta=()=>S?Math.max(0,S.alvo-dec()):0,pausaS=()=>S?(S.pausa||0)+(!S.rodando&&S.pd?(Date.now()-S.pd)/1000:0):0;
const para=()=>{if(S&&S.rodando){S.acum=dec();S.rodando=false;S.pd=Date.now()}},segue=()=>{if(S&&!S.rodando){S.pausa=pausaS();S.pd=0;S.desde=Date.now();S.rodando=true;S.aviso=false;S.volta=0}};
function comeca(o){if(S){st.foco=true;return tudo()}if(!mat(o.mat))return false;const alvo=o.modo=='tim'?st.dig[0]*3600+st.dig[1]*60+st.dig[2]:0;if(o.modo=='tim'&&!alvo)return false;audio();const n=Date.now();
 S={id:uid(),modo:o.modo,alvo,mat:o.mat,assunto:o.ass||'',tipo:o.tipo||tiposDe(mat(o.mat))[0],planoId:o.planoId||null,data:hoje(),inicio:n,desde:n,acum:0,pausa:0,pd:0,rodando:true,alarme:st.alarme,som:st.som,tocou:false,como:'',qt:'',ac:'',pz:st.pz||0,pzUlt:0,aviso:false,volta:0};
 st.canc=null;Store.sessao();abreFoco();return true}
function abreFoco(){st.foco=true;tudo();try{const h=ov&&ov.host;if(h&&h.requestFullscreen&&!document.fullscreenElement){const p=h.requestFullscreen();p&&p.catch&&p.catch(()=>{})}}catch(e){}}
function fechaFoco(){st.foco=false;try{if(document.fullscreenElement&&document.exitFullscreen){const p=document.exitFullscreen();p&&p.catch&&p.catch(()=>{})}}catch(e){}}
function cancela(){if(!S)return;para();const b=S;S=null;st.canc=b;fechaFoco();if(J&&J.f&&J.f.novo)J=null;Store.sessao();clearTimeout(st.cT);st.cT=setTimeout(()=>{if(st.canc==b){st.canc=null;tudo()}},20000);tudo()}
function finaliza(){if(!S)return;para();fechaFoco();Store.sessao();const s=S;let pl=s.planoId&&DB.plano.find(p=>p.id==s.planoId);if(!pl&&s.assunto)pl=DB.plano.find(p=>!p.feito&&p.data==s.data&&p.mat==s.mat&&cid(p.mat,p.assunto)==cid(s.mat,s.assunto));
 J={k:'reg',f:{novo:true,id:s.id,data:s.data,mat:s.mat,assunto:s.assunto,tipos:s.tipo,tempo:hs(s.acum),seg:Math.round(s.acum),pausa:hs(s.pausa||pausaS()),pseg:Math.round(pausaS()),como:s.como||'',qt:s.qt||'',ac:s.ac||'',revisar:'',feito:false,planoId:pl?pl.id:null,inicio:s.inicio}};J.f.pausa=hs(J.f.pseg);tudo()}
/* ---------- som ---------- */
let AC=null;const audio=()=>{try{if(!AC){const A=window.AudioContext||window.webkitAudioContext;if(A)AC=new A()}if(AC&&AC.state=='suspended')AC.resume()}catch(e){}};
const tom=(f,i,d,t,v)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=t||'sine';o.frequency.value=f;g.gain.setValueAtTime(0,i);g.gain.linearRampToValueAtTime(v||.25,i+.02);g.gain.exponentialRampToValueAtTime(.0001,i+d);o.connect(g);g.connect(AC.destination);o.start(i);o.stop(i+d+.05)};
const toca=(s,n=3)=>{audio();if(!AC)return;const t=AC.currentTime+.05;for(let k=0;k<n;k++){const b=t+k*1.6;if(s=='campainha'){tom(880,b,.35,'triangle',.22);tom(880,b+.45,.35,'triangle',.22)}else if(s=='gotas'){tom(1320,b,.18,'sine',.2);tom(990,b+.22,.18,'sine',.2);tom(1180,b+.44,.22,'sine',.2)}else{tom(660,b,1.4,'sine',.22);tom(990,b,1.2,'sine',.12);tom(1320,b+.02,.9,'sine',.06)}}};
/* ---------- relógio: só troca os números, sem redesenhar ---------- */
const num2=t=>`${t.slice(0,6)}<span class="sg2">${t.slice(6)}</span>`;
function relogio(){if(!S)return;if(S.modo=='tim'&&S.rodando&&resta()<=0&&!S.tocou){S.acum=S.alvo;S.rodando=false;S.pd=Date.now();S.tocou=true;S.aviso=false;if(S.alarme)toca(S.som,4);Store.sessao();return tudo()}
 const e=dec();if(S.pz&&S.rodando&&!S.aviso&&e-(S.pzUlt||0)>=S.pz*60){S.aviso=true;toca('gotas',1);Store.sessao();return tudo()}
 if(S.volta&&!S.rodando&&Date.now()>=S.volta){S.volta=0;toca('sino',2);Store.sessao()}
 const t=hms(S.modo=='tim'?resta():e),pa=hms(pausaS());[root,ov].forEach(r=>{if(!r)return;r.querySelectorAll('[data-num]').forEach(n=>{if(n.dataset.t!=t){n.dataset.t=t;n.innerHTML=num2(t)}});r.querySelectorAll('[data-pau]').forEach(n=>n.textContent=pa);
  r.querySelectorAll('[data-prox]').forEach(n=>{const f=Math.ceil((1800-e%1800)/60);n.textContent=`próxima estrela em ${f} min`});r.querySelectorAll('[data-est]').forEach(n=>{const q=estrelas(e);if(+n.dataset.est!=q){n.dataset.est=q;n.innerHTML=es(26).repeat(Math.min(q,8))}});
  const an=r.querySelector('[data-anel]');if(an){const p=S.alvo?Math.min(1,e/S.alvo):0,R=+an.dataset.r,C=2*Math.PI*R,a=-Math.PI/2+p*2*Math.PI,x=+an.dataset.x+R*Math.cos(a),y=+an.dataset.y+R*Math.sin(a);an.setAttribute('stroke-dasharray',p*C+' '+C);const m=r.querySelector('[data-mar]');m&&m.setAttribute('transform',`translate(${x} ${y})`)}})}
setInterval(relogio,500);document.addEventListener('visibilitychange',relogio);
