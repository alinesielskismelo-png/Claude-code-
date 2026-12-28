/* Certificados + Fototeca nova (bloco CERTFOTO) — Painel da Aline */
(function(){
"use strict";
if (window.__CF_LOADED) return; window.__CF_LOADED = true;

/* ---------- utilidades ---------- */
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* prefixa as classes: class="a b" -> class="cf-a cf-b" */
const PX = html => html.replace(/class="([^"]*)"/g, (m, v) => 'class="' + v.split(/\s+/).filter(Boolean).map(c => c.indexOf("cf-") === 0 ? c : "cf-" + c).join(" ") + '"');
const sv = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const I = {
  pin:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15 3l6 6-3 1-4 4 1 5-2 2-4-4-5 5-1-1 5-5-4-4 2-2 5 1 4-4z"/></svg>',
  plus:sv('<path d="M12 5v14M5 12h14"/>'), minus:sv('<path d="M5 12h14"/>'),
  cam:sv('<rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l2-3h4l2 3"/>'),
  note:sv('<path d="M4 5h16v11H9l-5 4z"/>'),
  mus:sv('<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'),
  idea:sv('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>'),
  up:sv('<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>'),
  search:sv('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'),
  l:sv('<path d="m15 18-6-6 6-6"/>'), r:sv('<path d="m9 18 6-6-6-6"/>'),
  down:sv('<path d="m6 9 6 6 6-6"/>'), x:sv('<path d="M6 6l12 12M18 6 6 18"/>'),
  heart:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  heartO:sv('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
  fold:sv('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M12 11v5M9.5 13.5h5"/>'),
  copy:sv('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
  play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
  prev:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg>',
  next:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg>',
  zoomin:sv('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M11 8v6M8 11h6"/>'),
  dl:sv('<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>'),
  clock:sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  cal:sv('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>'),
  award:sv('<circle cx="12" cy="9" r="5"/><path d="M9 13.5 7.5 21l4.5-2.5 4.5 2.5-1.5-7.5"/>'),
  trash:sv('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  edit:sv('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
  full:sv('<path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4"/>'),
  expand:sv('<path d="M14 4h6v6M10 20H4v-6M20 4l-6.5 6.5M4 20l6.5-6.5"/>'),
  info:sv('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
  ext:sv('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
  drive:sv('<path d="M12 4v10M8 10l4 4 4-4"/><path d="M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/>'),
  check:sv('<path d="m5 12.5 4.5 4.5L19 7"/>'),
  apple:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.8-.9-3-.8c-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.6s-2.5-1-2.5-3.8zM14.1 5.8c.6-.8 1.1-1.9 1-3-1 0-2.1.6-2.8 1.4-.6.7-1.1 1.8-1 2.9 1.1.1 2.1-.5 2.8-1.3z"/></svg>',
};
const CAT = {
  ev:{n:"Eventos, congressos e workshops",s:"Eventos",c:"#C8105F",bg:"#FDE3EF",fc:"#C2457E",k:"Certificado de participação",d:"Palestras, semanas, jornadas",ic:'<path d="M4 20V9l8-5 8 5v11M9 20v-6h6v6"/>'},
  cu:{n:"Cursos",s:"Cursos",c:"#364F91",bg:"#E7F0FB",fc:"#4A64A8",k:"Certificado de conclusão",d:"Online ou presencial",ic:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>'},
  ap:{n:"Apresentação",s:"Apresentação",c:"#9E1F55",bg:"#FDE6E3",fc:"#A8455F",k:"Certificado de apresentação",d:"Pôster, banca, comunicação oral",ic:'<path d="M12 3v3M4 6h16v10H4zM9 21l3-5 3 5"/>'},
  ou:{n:"Outros",s:"Outros",c:"#6E4C9A",bg:"#EEE6FA",fc:"#7B5DA8",k:"Declaração",d:"Monitoria, liga, voluntariado",ic:'<circle cx="12" cy="12" r="1"/><circle cx="6" cy="12" r="1"/><circle cx="18" cy="12" r="1"/>'},
};
const CK = ["ev","cu","ap","ou"];
/* cores dos gráficos: tons da identidade, bem distintos entre si */
const CHC = { ev:"#E0508E", cu:"#7C8FD8", ap:"#F2C35B", ou:"#A88BD9" };
const FOLDC = [["#F3B3CB","#FDE3EF"],["#B9C9EC","#E7F0FB"],["#F6C3B4","#FDE9E3"],["#CDBCEB","#F1EBFB"],["#A9DAD4","#E5F5F3"]];
const TAPE = ["#F8CFDE","#D6C8F0","#FDE0D2","#C8E1F5","#CFEDE6","#F5D3EA","#FBE5BE"];
/* destaques: até 7 (pedido de 17/12/2026), a primeira grande e seis menores */
const DEST_MAX = 7;
const MES = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
const MES3 = MES.map(m => m.slice(0,3));
const NOME = "Aline Sielskis Franco de Melo";
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);
const today = () => { const d = new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
const br = iso => { if (!iso) return ""; const p = String(iso).slice(0,10).split("-"); return p.length === 3 ? p[2]+"/"+p[1]+"/"+p[0] : iso; };
const yearOf = iso => Number(String(iso || "").slice(0,4)) || null;
const monthOf = iso => Number(String(iso || "").slice(5,7)) || null;

/* ---------- dados ---------- */
let DB = null, AS = null;
const S = { certs:{}, fotos:{}, pastas:{}, cfg:{}, meses:{} };
const U = {
  cat:"all", puc:false, ano:"all", ord:"rec", q:"", vit:0, cert:null, ctab:"mem", addMem:null, edit:false,
  up:null,
  ftab:"meses", mesEdit:null, am:{}, pasta:null, ano2:null, mes:null, openRec:null, recEdit:false, foto:null, fq:"", modal:null, mostrar:false, track:0, addSong:false, velha:null, tdraft:{}
};
const url = id => id ? (AS && AS.url ? AS.url(id) : "/_blob/" + id) : "";
const certs = () => Object.values(S.certs);
const fotos = () => Object.values(S.fotos).filter(f => f && f.assetId);
const pastas = () => Object.values(S.pastas);
const cfg = () => S.cfg || {};
const metaH = () => Number(cfg().metaHoras) || 200;
const dest = () => (cfg().destaques || []).filter(id => S.fotos[id]);
const trilha = () => cfg().trilha || [];
const fotoData = f => f.data || (f.criada ? new Date(f.criada).toISOString().slice(0,10) : "");
const byDate = (a, b) => String(fotoData(b)).localeCompare(String(fotoData(a)));
const certFotos = c => (c.fotos || []).filter(id => S.fotos[id]);
const memCount = c => certFotos(c).length + (c.notas || []).length + (c.musicas || []).length;
/* uma foto pode estar em mais de uma pasta: a principal (pasta) e as outras (outrasPastas) */
const naPasta = (f, pid) => !!pid && (f.pasta === pid || (f.outrasPastas || []).includes(pid));
const fotosDaPasta = p => fotos().filter(f => naPasta(f, p.id)).sort((a,b) => String(fotoData(a)).localeCompare(String(fotoData(b))));
/* data só aparece quando foi ela que pôs (dataSua); a data guardada no envio fica só para ordenar */
const dataSua = f => f && f.dataSua ? String(f.data || "") : "";
const legenda = f => f.legenda || "";
const pastasDaFoto = f => pastas().filter(p => naPasta(f, p.id)).sort((a,b) => String(a.nome).localeCompare(String(b.nome), "pt"));
const mesesDaFoto = f => Object.keys(S.meses).filter(ym => S.meses[ym] && Array.isArray(S.meses[ym].fotos) && S.meses[ym].fotos.includes(f.id)).sort();
async function porNaPasta(f, pid){
  if (!f || !pid || naPasta(f, pid)) return;
  if (!f.pasta) { f.pasta = pid; await put("fotos", f.id, { pasta:pid }); }
  else { f.outrasPastas = (f.outrasPastas || []).concat([pid]); await put("fotos", f.id, { outrasPastas:f.outrasPastas }); }
}
async function tirarDaPasta(f, pid){
  if (!f || !naPasta(f, pid)) return;
  const outras = (f.outrasPastas || []).filter(x => x !== pid);
  const o = f.pasta === pid ? { pasta:outras[0] || "", outrasPastas:outras.slice(1) } : { outrasPastas:outras };
  Object.assign(f, o); await put("fotos", f.id, o);
}
/* tamanho das fotos (P, M, G), como no planejador de posts; guardado por área neste aparelho */
const TAM = (() => { try { return JSON.parse(localStorage.getItem("cf:tam") || "{}"); } catch (e) { return {}; } })();
const tamDe = k => ({ p:1, m:1, g:1 })[TAM[k]] ? TAM[k] : "m";
const TAMN = { p:"pequenas", m:"médias", g:"grandes" };
const tamSeg = k => `<div class="tseg" role="group" aria-label="Tamanho das fotos">${["p","m","g"].map(v => `<button type="button" class="${tamDe(k) === v ? "on" : ""}" aria-pressed="${tamDe(k) === v}" data-act="tam" data-k="${esc(k)}" data-v="${v}" title="Fotos ${TAMN[v]}">${v.toUpperCase()}</button>`).join("")}</div>`;
/* coração e + que aparecem quando o mouse chega perto da foto */
const fzBtns = (f, fixo) => `<span class="fz${f.fav && fixo ? " fixo" : ""}"><span class="fzb fzh${f.fav ? " on" : ""}" role="button" tabindex="0" data-act="fzFav" data-id="${esc(f.id)}" title="${f.fav ? "Tirar das favoritas" : "Favoritar"}" aria-label="${f.fav ? "Tirar das favoritas" : "Favoritar"}">${f.fav ? I.heart : I.heartO}</span><span class="fzb fzp" role="button" tabindex="0" data-act="fzAdd" data-id="${esc(f.id)}" title="Adicionar a uma pasta ou memória" aria-label="Adicionar a uma pasta ou memória">${I.plus}</span></span>`;

/* ---------- ampliar: ícone no cantinho de cada foto ---------- */
/* Cada lista de fotos guarda a ordem em ZL (para andar com as setas na foto ampliada).
   Fotos de fora da Fototeca (Início, perfil, Pessoal, posts) ganham o mesmo ícone ao passar o mouse. */
const ZL = {};
const zl = (ctx, list) => { ZL[ctx] = list.map(f => f.id); };
const zxBtn = (id, ctx) => `<span class="zx" role="button" tabindex="0" data-act="zx" data-id="${esc(id)}" data-ctx="${esc(ctx||"")}" title="Ampliar" aria-label="Ampliar foto">${I.expand}</span>`;
/* proporção de cada foto (largura/altura), guardada para o álbum montar linhas sem cortar */
const AR = (() => { try { return JSON.parse(localStorage.getItem("cf:ar") || "{}"); } catch (e) { return {}; } })();
let arT = 0;
function guardarAR(id, w, h){
  if (!id || !w || !h) return; const r = Math.round(w / h * 1000) / 1000;
  if (Math.abs((AR[id] || 0) - r) < .01) return; AR[id] = r;
  clearTimeout(arT); arT = setTimeout(() => { try { localStorage.setItem("cf:ar", JSON.stringify(AR)); } catch (e) {} if (U.mesAberto) render(); }, 160);
}
const ZV = { on:false, itens:[], i:0, ctx:"" };
function zvItens(ctx){ return (ZL[ctx] || []).filter(id => S.fotos[id]).map(id => ({ id, src:url(S.fotos[id].assetId) })); }
function zvAbrir(itens, i, ctx){ if (!itens.length) return; ZV.on = true; ZV.itens = itens; ZV.i = Math.max(0, Math.min(i, itens.length - 1)); ZV.ctx = ctx || ""; zvDraw(); }
function zvFechar(){ ZV.on = false; const w = document.getElementById("cf-zv"); if (w) w.remove(); document.removeEventListener("keydown", zvTecla, true); }
function zvTecla(ev){
  if (!ZV.on) return;
  if (ev.key === "Escape") { ev.preventDefault(); ev.stopImmediatePropagation(); zvFechar(); }
  else if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") { ev.preventDefault(); ev.stopImmediatePropagation(); zvIr(ev.key === "ArrowRight" ? 1 : -1); }
}
function zvIr(d){ const n = ZV.i + d; if (n < 0 || n >= ZV.itens.length) return; ZV.i = n; zvDraw(); }
/* encaixa a foto num tamanho equilibrado: cabe na tela inteira, sem passar de 1120 x 860 */
function zvMedir(){
  const im = document.querySelector("#cf-zv .cf-zvimg"); if (!im || !im.naturalWidth) return;
  const mob = innerWidth <= 760;
  const W = Math.min(innerWidth - (mob ? 24 : 150), 1120), H = Math.min(innerHeight - (mob ? 150 : 170), 860);
  const k = Math.min(W / im.naturalWidth, H / im.naturalHeight);
  im.style.width = Math.round(im.naturalWidth * k) + "px"; im.style.height = Math.round(im.naturalHeight * k) + "px";
  im.parentNode.classList.add("cf-ok");
}
function zvDraw(){
  let w = document.getElementById("cf-zv");
  if (!w) { w = document.createElement("div"); w.id = "cf-zv"; w.className = "cf-root cf-zvw"; document.body.appendChild(w); document.addEventListener("keydown", zvTecla, true); }
  const it = ZV.itens[ZV.i]; if (!it) return zvFechar();
  const f = it.id && S.fotos[it.id], n = ZV.itens.length, m = U.modal;
  const noPick = ZV.ctx === "pick" && m && m.kind === "pick", pos = noPick ? m.sel.indexOf(it.id) : -1;
  w.innerHTML = PX(`<div class="zv" data-act="zvFechar">
    <div class="zvtop" data-act="zvNada"><span class="zvn"></span><span class="grow"></span>
      ${f ? `<button class="zvb${f.fav ? " on" : ""}" data-act="zvFav" title="${f.fav ? "Tirar das favoritas" : "Favoritar"}">${f.fav ? I.heart : I.heartO}<span>${f.fav ? "Favorita" : "Favoritar"}</span></button>` : ""}
      ${noPick ? `<button class="zvb esc${pos >= 0 ? " on" : ""}" data-act="zvPick">${pos >= 0 ? I.check + "<span>Escolhida</span>" : I.plus + "<span>Escolher esta</span>"}</button>` : ""}
      ${f && !m && pageFromHash() === "fototeca" ? `<button class="zvb" data-act="zvInfo" title="Legenda, data, pasta">${I.info}<span>Detalhes</span></button>` : ""}
      <button class="zvx" data-act="zvFechar" title="Fechar (Esc)">${I.x}</button></div>
    ${ZV.i > 0 ? `<button class="zva l" data-act="zvAnt" title="Anterior">${I.l}</button>` : ""}
    <figure class="zvfig" data-act="zvNada"><img class="zvimg" src="${esc(it.src)}" alt=""></figure>
    ${ZV.i < n - 1 ? `<button class="zva r" data-act="zvProx" title="Próxima">${I.r}</button>` : ""}
  </div>`);
  const im = w.querySelector(".cf-zvimg"); if (im.complete) zvMedir(); else im.onload = zvMedir;
}
window.addEventListener("resize", () => { if (pageFromHash() === "certificados") render(); if (ZV.on) zvMedir(); if (U.mesAberto) { U.algW = 0; U.algH = 0; render(); } });
/* ---------- menu do +: pôr a foto numa pasta ou nas memórias de um mês, sem abrir ---------- */
const ADD = { id:null, r:null };
function addAbrir(id, btn){ ADD.id = id; ADD.r = btn.getBoundingClientRect(); addDraw(); }
function addFechar(){ ADD.id = null; const w = document.getElementById("cf-addm"); if (w) w.remove(); }
function addDraw(){
  const f = ADD.id && S.fotos[ADD.id]; if (!f) return addFechar();
  let w = document.getElementById("cf-addm");
  if (!w) { w = document.createElement("div"); w.id = "cf-addm"; w.className = "cf-root cf-addw"; document.body.appendChild(w); }
  const ps = pastas().sort((a,b) => (b.fixada?1:0)-(a.fixada?1:0) || String(a.nome).localeCompare(String(b.nome), "pt"));
  const ms = mesesLista().slice().reverse();
  const naM = ym => !!(S.meses[ym] && Array.isArray(S.meses[ym].fotos) && S.meses[ym].fotos.includes(f.id));
  const sc = w.querySelector(".cf-addl"), top = sc ? sc.scrollTop : 0;
  w.innerHTML = PX(`<div class="addm" role="menu" aria-label="Adicionar a uma pasta ou memória">
    <div class="addh"><b>Adicionar a</b><button class="addx" data-act="addX" title="Fechar (Esc)" aria-label="Fechar">${I.x}</button></div>
    <div class="addl">
      <small>Pastas</small>
      ${ps.map(p => `<button class="addi${naPasta(f, p.id) ? " on" : ""}" role="menuitemcheckbox" aria-checked="${naPasta(f, p.id)}" data-act="addP" data-p="${p.id}"><span class="addic">${I.fold}</span><span class="addn">${esc(p.nome)}</span><span class="addok">${I.check}</span></button>`).join("")}
      <button class="addi nova" data-act="addNova"><span class="addic">${I.plus}</span><span class="addn">Nova pasta</span></button>
      ${ms.length ? `<small>Memórias favoritas do mês</small>${ms.map(ym => `<button class="addi${naM(ym) ? " on" : ""}" role="menuitemcheckbox" aria-checked="${naM(ym)}" data-act="addM" data-ym="${ym}"><span class="addic st">✦</span><span class="addn">${nomeMes(ym)} <em>${ym.slice(0,4)}</em></span><span class="addok">${I.check}</span></button>`).join("")}` : ""}
    </div></div>`);
  const sc2 = w.querySelector(".cf-addl"); if (sc2) sc2.scrollTop = top;
  /* encaixa perto do +, sempre dentro da tela */
  const m = w.firstElementChild, r = ADD.r, W = m.offsetWidth, H = m.offsetHeight, M = 10;
  let x = r.left, y = r.bottom + 8;
  if (y + H > innerHeight - M) {
    if (r.top - 8 - H >= M) y = r.top - 8 - H;
    else { /* tela baixa: ao lado do +, sem cobrir a foto escolhida */
      y = Math.min(Math.max(M, r.bottom - H), innerHeight - M - H);
      x = r.right + 8 + W <= innerWidth - M ? r.right + 8 : r.left - 8 - W;
    }
  }
  if (x + W > innerWidth - M) x = innerWidth - M - W;
  m.style.left = Math.max(M, Math.round(x)) + "px"; m.style.top = Math.round(y) + "px";
}
document.addEventListener("pointerdown", ev => { if (!ADD.id) return; const t = ev.target; if (t.closest && (t.closest("#cf-addm") || t.closest('[data-act="fzAdd"]'))) return; addFechar(); }, true);
window.addEventListener("scroll", ev => { if (ADD.id && !(ev.target && ev.target.closest && ev.target.closest("#cf-addm"))) addFechar(); }, true);
window.addEventListener("resize", () => { if (ADD.id) addFechar(); });
window.addEventListener("hashchange", () => { if (ADD.id) addFechar(); });
/* fotos de fora da Fototeca: o ícone aparece quando o mouse chega perto */
function zxFlutuante(){
  if (document.getElementById("cf-zxf")) return;
  const b = document.createElement("button"); b.id = "cf-zxf"; b.type = "button"; b.className = "cf-zxf"; b.title = "Ampliar"; b.setAttribute("aria-label", "Ampliar foto"); b.innerHTML = I.expand; b.hidden = true;
  document.body.appendChild(b);
  let alvo = null, t = 0;
  const pode = im => {
    if (!im || im.tagName !== "IMG" || !im.currentSrc && !im.src) return false;
    if (im.closest("#cf-zv, #nav, nav, .cf-kx, .cf-kzv, .cf-cc, .cf-kvimg, .cf-zxh, .cf-lb, .cf-record, .cf-amf, .cf-amres, .pk, .lb, .lb-film, .ps-phone, [data-nozx]")) return false;
    const r = im.getBoundingClientRect(); return r.width >= 64 && r.height >= 64;
  };
  const esconder = () => { clearTimeout(t); t = setTimeout(() => { b.hidden = true; alvo = null; }, 140); };
  document.addEventListener("pointerover", ev => {
    if (ev.pointerType && ev.pointerType !== "mouse") return;
    if (ev.target === b || b.contains(ev.target)) { clearTimeout(t); return; }
    const im = ev.target.tagName === "IMG" ? ev.target : null;
    if (!pode(im)) { if (alvo) esconder(); return; }
    clearTimeout(t); alvo = im; const r = im.getBoundingClientRect();
    b.style.top = Math.round(r.top + 8) + "px"; b.style.left = Math.round(r.right - 38) + "px"; b.hidden = false;
  }, true);
  window.addEventListener("scroll", () => { b.hidden = true; alvo = null; }, true);
  b.addEventListener("click", ev => {
    ev.preventDefault(); ev.stopPropagation(); if (!alvo) return;
    const caixa = alvo.closest("section, article, .card, ul, [class*=grid]") || alvo.parentElement;
    const ims = Array.from(caixa.querySelectorAll("img")).filter(pode);
    if (!ims.includes(alvo)) ims.unshift(alvo);
    const porUrl = {}; fotos().forEach(f => { porUrl[url(f.assetId)] = f.id; });
    const itens = ims.map(im => ({ id:porUrl[im.getAttribute("src")] || null, src:im.currentSrc || im.src }));
    b.hidden = true; zvAbrir(itens, ims.indexOf(alvo), "");
  });
}

function put(col, id, data, merge=true){ return DB.collection(col).doc(id).set(data, { merge }); }
function del(col, id){ return DB.collection(col).doc(id).delete(); }
function setCfg(patch){ S.cfg = Object.assign({}, S.cfg, patch); return DB.doc("cfconfig/geral").set(patch, { merge:true }); }

function toast(msg){
  const t = document.createElement("div"); t.className = "cf-toast"; t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

/* ---------- certificado (papel ou imagem) ---------- */
function paper(c){
  const cat = CAT[c.cat] || CAT.ou;
  const capa = c.arquivo && (c.arquivo.tipo === "img" ? c.arquivo.id : c.arquivo.capa);
  if (capa) {
    const alto = c.arquivo.ch && c.arquivo.cw && c.arquivo.ch > c.arquivo.cw * 0.8;
    const ar = c.arquivo.cw && c.arquivo.ch ? `;--ar:${(c.arquivo.cw / c.arquivo.ch).toFixed(4)}` : "";
    return `<div class="frame isimg"><div class="paper" style="--fc:${cat.fc}${ar}"><img class="img${alto ? " ct" : ""}" src="${esc(url(capa))}" alt="" decoding="async"></div></div>`;
  }
  if (c.arquivo && c.arquivo.tipo === "pdf" && U.capaBusy === c.id)
    return `<div class="frame"><div class="paper" style="--fc:${cat.fc}"><div class="pdfwait"><i></i><span>Preparando a imagem do certificado…</span></div></div></div>`;
  return `<div class="frame"><div class="paper" style="--fc:${cat.fc}"><div class="in"><i class="cn a"></i><i class="cn b"></i><i class="cn c"></i><i class="cn d"></i><span class="orn">✦</span><span class="k">${esc(c.tipoDoc || cat.k)}</span><span class="t">${esc(c.titulo || "Sem título")}</span><span class="cf">conferido a</span><span class="n">${NOME}</span></div><div class="ln"><i></i><span class="ros"><b>✦</b></span><i></i></div></div></div>`;
}
/* imagem do certificado na proporção real (foto ou 1ª página do PDF); sem imagem, o desenho */
function pic(c){
  const capa = c.arquivo && (c.arquivo.tipo === "img" ? c.arquivo.id : c.arquivo.capa);
  return capa ? `<img class="kpic" src="${esc(url(capa))}" alt="" decoding="async" loading="lazy">` : paper(c);
}
const tagCat = c => { const k = CAT[c.cat] || CAT.ou; return `<span class="tag" style="--c:${k.c};--bgc:${k.bg}"><i class="d"></i>${k.s}</span>`; };
const tagPuc = c => c.puc ? '<span class="tag puc">PUC-GO</span>' : "";
const ftype = c => c.arquivo ? (c.arquivo.tipo === "img" ? (/png$/i.test(c.arquivo.nome||"") ? "PNG" : "JPG") : "PDF") : "—";
function memc(c){
  const f = certFotos(c).length, n = (c.notas || []).length;
  if (!(f + n)) return "";
  return `<span class="mem" title="Memórias">${f?`<span>${I.cam}${f}</span>`:""}${n?`<span>${I.note}${n}</span>`:""}</span>`;
}
/* horas complementares: marca e situação no SOL (sistema da PUC) */
const solChip = c => !c.complementar ? "" : c.sol === "sim"
  ? `<span class="solc solok">${I.check}Enviado ao SOL</span>`
  : `<span class="solc solpe">Falta enviar ao SOL</span>`;
function cc(c){
  const k = CAT[c.cat] || CAT.ou;
  return `<article class="kc" data-act="abrir" data-id="${c.id}" style="--bgc:${k.bg};--fc:${k.fc}">
    <div class="kcm"><span class="kcf">${ftype(c)}</span><button class="kcp ${c.fixado?"on":""}" data-act="fixar" data-id="${c.id}" title="${c.fixado?"Tirar dos destaques":"Fixar nos destaques"}">${I.pin}</button><div class="kcpic">${pic(c)}</div></div>
    <div class="kcb"><div class="kct">${tagCat(c)}${tagPuc(c)}</div><h3>${esc(c.titulo)}</h3><p>${esc(c.emissor || "Emissor não informado")}</p>
      <div class="kcs">${solChip(c)}</div>
      <footer><span class="kfi">${I.cal}${br(c.data) || "Sem data"}</span><span class="kfi">${I.clock}${c.horas ? c.horas + " h" : "—"}</span><span class="kfi kfm">${(c.notas||[]).length + certFotos(c).length ? I.note + ((c.notas||[]).length + certFotos(c).length) : ""}</span></footer></div></article>`;
}
function railHtml(){
  const l = filtrados();
  if (!certs().length) return `<div class="kempty"><b>Ainda não há certificados aqui.</b>Toque em Subir certificado para guardar o primeiro.</div>`;
  if (!l.length) return `<div class="kempty"><b>Nada com esses filtros.</b>Tente outra categoria ou outro ano.</div>`;
  if (U.ord === "az") return l.map(cc).join("");
  let out = "", last = null;
  l.forEach(c => { const y = yearOf(c.data) || "Sem data"; if (y !== last) { out += `<div class="kyear"><b>${y}</b><i></i></div>`; last = y; } out += cc(c); });
  return out;
}
/* ---------- página: certificados ---------- */
function filtrados(){
  let l = certs();
  const q = U.q.trim().toLowerCase();
  if (q) l = l.filter(c => (c.titulo + " " + (c.emissor || "")).toLowerCase().includes(q));
  if (U.cat !== "all") l = l.filter(c => c.cat === U.cat);
  if (U.puc) l = l.filter(c => c.puc);
  if (U.ano !== "all") l = l.filter(c => String(yearOf(c.data)) === String(U.ano));
  if (U.ord === "az") l.sort((a,b) => String(a.titulo).localeCompare(String(b.titulo), "pt"));
  else l.sort((a,b) => U.ord === "ant" ? String(a.data||"").localeCompare(String(b.data||"")) : String(b.data||"").localeCompare(String(a.data||"")));
  return l;
}
/* pasta de certificados no Google Drive (link enviado por ela em 20/12/2026) */
const DRIVE_PASTA = "https://drive.google.com/drive/folders/1NvoHvQfdaaGlbhQRAzOKCA3OHbRhKsxy?usp=drive_link";
const DRIVE_ICO = "https://ssl.gstatic.com/images/branding/product/2x/drive_2020q4_48dp.png";
function certPage(){
  const all = certs(), pins = all.filter(c => c.fixado).sort((a,b) => String(b.data||"").localeCompare(String(a.data||"")));
  if (U.vit >= pins.length) U.vit = 0;
  const f = pins[U.vit];
  const comp = all.filter(c => c.complementar), meta = metaH();
  const hsum = l => l.reduce((a,c) => a + (Number(c.horas) || 0), 0);
  const tot = hsum(comp), env = hsum(comp.filter(c => c.sol === "sim")), falta = comp.filter(c => c.sol !== "sim");
  const yrsData = [...new Set(all.map(c => yearOf(c.data)).filter(Boolean))].sort();
  const ylast = yrsData.length ? yrsData[yrsData.length-1] : new Date().getFullYear();
  const yrs = [ylast-3, ylast-2, ylast-1, ylast];
  const pct = Math.min(100, Math.round(tot / meta * 100));
  const R = 52, C = 2 * Math.PI * R, fa = Math.min(1, env / meta), fb = Math.max(0, Math.min(1 - fa, (tot - env) / meta));
  const arc = (cls, f, off) => f > 0 ? `<circle class="${cls}" cx="64" cy="64" r="${R}" stroke-dasharray="${(f*C).toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-off*C).toFixed(2)}"/>` : "";
  const ring = `<div class="kring" role="img" aria-label="${tot} de ${meta} horas"><svg viewBox="0 0 128 128"><g transform="rotate(-90 64 64)"><circle class="tr" cx="64" cy="64" r="${R}"/>${arc("ok", fa, 0)}${arc("pe", fb, fa)}</g></svg><div class="kringc"><b>${pct}%</b><span>${tot} de ${meta} h</span></div></div>`;
  const ymxr = Math.max(1, ...yrs.map(y => all.filter(c => yearOf(c.data) === y).length));
  const yrow = y => { const l = all.filter(c => yearOf(c.data) === y); return `<button class="kyrow ${String(U.ano)===String(y)?"on":""} ${l.length?"":"zero"}" data-act="ano" data-ano="${y}" title="Mostrar só ${y}"><span class="kyl">${y}</span><span class="kyt">${CK.map(k => { const n = l.filter(c => c.cat === k).length; return n ? `<i style="--c:${CHC[k]};width:${(n / ymxr * 100).toFixed(2)}%"></i>` : ""; }).join("")}</span><b>${l.length}</b></button>`; };
  const thumb = c => { const cp = c.arquivo && (c.arquivo.tipo === "img" ? c.arquivo.id : c.arquivo.capa); return cp ? `<img src="${esc(url(cp))}" alt="" loading="lazy">` : `<span class="kth0" style="--fc:${(CAT[c.cat]||CAT.ou).fc}">✦</span>`; };
  const vit = !f ? `<section class="kvit kvit0"><i class="karc"></i><div class="kv0"><div class="eb">Destaques <span class="sp">✦</span></div><h2>Seus certificados favoritos aparecem aqui</h2><p>Toque no alfinete de um certificado na coleção para fixá-lo nos destaques.</p></div></section>` : `<section class="kvit"><i class="karc"></i><i class="karc b"></i>
    <div class="kvg">
      <button class="kvimg" data-act="abrir" data-id="${f.id}" title="Abrir certificado">${pic(f)}</button>
      <div class="kvinfo">
        <div class="eb">Destaques <span class="sp">✦</span></div>
        <div class="tags">${tagCat(f)}${tagPuc(f)}</div>
        <h2>${esc(f.titulo)}</h2>
        <p class="emi">${esc(f.emissor || "")}</p>
        <dl class="kfacts"><div><dt>Emitido em</dt><dd>${br(f.data) || "—"}</dd></div><div><dt>Carga horária</dt><dd>${f.horas ? f.horas + " h" : "—"}</dd></div></dl>
        <div class="acts"><button class="kbw" data-act="abrir" data-id="${f.id}">Abrir certificado</button>${solChip(f)}</div>
      </div>
      <aside class="kvs"><div class="kvst"><span>Fixados</span><b>${pins.length}</b></div>
        <div class="kvl">${pins.map((p, i) => `<button class="kvt ${i === U.vit ? "on" : ""}" data-act="vit" data-i="${i}" title="${esc(p.titulo)}"><span class="kvth">${thumb(p)}</span><span class="kvtt"><b>${esc(p.titulo)}</b><small>${yearOf(p.data) || ""}</small></span></button>`).join("")}${pins.length < 2 ? `<p class="kvhint">${I.pin}Fixe outros certificados e eles aparecem aqui.</p>` : ""}</div>
      </aside>
    </div></section>`;
  const nota = !comp.length ? "Marque Horas complementares no certificado aberto para ele entrar na conta." : falta.length ? `${falta.length} certificado${falta.length>1?"s":""} ainda ${falta.length>1?"precisam":"precisa"} ir para o SOL.` : tot >= meta ? "Meta cumprida e tudo enviado ao SOL." : "Tudo enviado ao SOL.";
  return `<div class="kpg">
  <header class="khead"><div class="kht"><div class="eb">Pessoal › Certificados <span class="sp">✦</span></div><h1>Meus <em>certificados</em></h1>
    <p class="lede">Cada certificado com a sua história: fotos, comentários e pensamentos.</p></div>
    <a class="kdrive" href="${DRIVE_PASTA}" target="_blank" rel="noopener" title="Abrir a pasta de certificados no Google Drive"><img src="${DRIVE_ICO}" alt="" width="18" height="18"><span class="kdl">Pasta no Drive</span>${I.ext}</a></header>
  <div class="kbar"><label class="search">${I.search}<input data-in="q" placeholder="Buscar certificado ou emissor" value="${esc(U.q)}"></label><button class="kb" data-act="curriculo">${I.copy}<span class="kdk">Lista para o currículo</span><span class="kmb">Currículo</span></button><button class="kb kbp" data-act="subir">${I.up}Subir certificado</button></div>
  ${vit}
  <div class="kstats">
    <section class="kpanel khc"><header class="kph"><div><div class="eb">Contagem para o SOL</div><h2>Horas complementares</h2></div><label class="kmeta">Meta<input class="metain" data-in="meta" type="number" min="1" value="${meta}"><span>h</span></label></header>
      <div class="kpbody">
        <div class="khg">${ring}
          <dl class="kleg"><div><dt><i class="kd kdok"></i>Enviadas ao SOL</dt><dd>${env} h</dd></div><div><dt><i class="kd kdpe"></i>Falta enviar</dt><dd>${tot-env} h</dd></div><div><dt><i class="kd kdre"></i>Faltam para a meta</dt><dd>${Math.max(0, meta-tot)} h</dd></div></dl></div>
      </div>
      <footer class="kpf"><span class="kpfi ${falta.length ? "alerta" : ""}">${falta.length ? I.up : I.check}</span>${nota}</footer></section>
    <section class="kpanel kyr"><header class="kph"><div><div class="eb">Toque num ano para filtrar</div><h2>Por ano</h2></div><span class="kpuc">${all.filter(c => c.puc).length} de ${all.length} da PUC-GO</span></header>
      <div class="kpbody"><div class="kyrs">${[...yrs].reverse().map(yrow).join("")}</div></div>
      <footer class="kpf klg">${CK.map(k => `<span style="--c:${CHC[k]}"><i></i>${CAT[k].s}<b>${all.filter(c => c.cat === k).length}</b></span>`).join("")}</footer></section>
  </div>
  <section class="kpanel kcol">
    <header class="kph"><div><div class="eb">Coleção</div><h2>Todos os certificados <small>${all.length}</small></h2></div>
      <div class="ksel"><button class="sw ${U.puc?"on":""}" data-act="puc"><i></i>Só PUC-GO</button><select class="sel" data-in="ano"><option value="all">Todos os anos</option>${[...yrsData].reverse().map(y => `<option value="${y}" ${String(U.ano)===String(y)?"selected":""}>${y}</option>`).join("")}</select>
      <select class="sel" data-in="ord"><option value="rec" ${U.ord==="rec"?"selected":""}>Mais recentes</option><option value="ant" ${U.ord==="ant"?"selected":""}>Mais antigos</option><option value="az" ${U.ord==="az"?"selected":""}>De A a Z</option></select></div></header>
    <div class="ktb"><div class="ctabs"><button class="${U.cat==="all"?"on":""}" data-act="cat" data-cat="all">Todos <small>${all.length}</small></button>${CK.map(k => `<button class="${U.cat===k?"on":""}" data-act="cat" data-cat="${k}" style="--c:${CHC[k]}"><i class="d"></i>${CAT[k].s} <small>${all.filter(c => c.cat===k).length}</small></button>`).join("")}</div>
      <span class="grow"></span>${filtrados().length > 3 ? `<span class="kar"><button class="kr" data-act="rl" title="Anteriores">${I.l}</button><button class="kr" data-act="rr" title="Próximos">${I.r}</button></span>` : ""}</div>
    <div class="krailw"><div class="krail" data-rail>${railHtml()}</div></div>
  </section></div>`;
}

/* expansor do certificado (abre no centro da tela) */
function drawer(){
  const c = S.certs[U.cert]; if (!c) return "";
  const k = CAT[c.cat] || CAT.ou;
  if (U.edit) return `<div class="dim" data-act="fecharCert"></div><aside class="kx kxed"><div class="kxh"><b>Editar certificado</b><span class="grow"></span><button class="round" data-act="cancelEdit">${I.x}</button></div>
    <div class="db">${formCert(c)}<div class="acts"><button class="btn p" data-act="salvarEdit">Salvar</button><button class="btn g" data-act="cancelEdit">Cancelar</button><span class="grow"></span><button class="btn sm g" style="color:#B3261E" data-act="excluirCert">${I.trash}Excluir certificado</button></div></div></aside>`;
  const notas = c.notas || [], fs = certFotos(c);
  const pastaLig = pastas().find(p => p.certId === c.id);
  const nMem = fs.length + notas.length, temMem = nMem > 0;
  const verMem = !!U.addMem || (U.kxMem && temMem);
  const capa = c.arquivo && (c.arquivo.tipo === "img" ? c.arquivo.id : c.arquivo.capa);
  const arq = c.arquivo && c.arquivo.id;
  const nomeArq = (c.arquivo && c.arquivo.nome) || "certificado";
  const add = U.addMem;
  const addForm = add === "comentario" || add === "pensamento" ? `<div class="kmf"><span class="field"><span>${add === "comentario" ? "Novo comentário" : "Novo pensamento"}</span><textarea class="inp" data-in="memtxt" placeholder="${add === "comentario" ? "O que aconteceu, como foi…" : "Uma frase para lembrar"}"></textarea></span><div class="acts"><button class="btn p sm" data-act="salvarNota">Guardar</button><button class="btn g sm" data-act="cancelMem">Cancelar</button></div></div>`
    : "";
  const menuMem = U.memMenu ? `<div class="kmm" role="menu"><button class="kmi" data-act="pickCert">${I.cam}Foto</button><button class="kmi" data-act="addMem" data-t="comentario">${I.note}Comentário</button><button class="kmi" data-act="addMem" data-t="pensamento">${I.idea}Pensamento</button><button class="kmx" data-act="memMenu" title="Fechar">${I.x}</button></div>` : "";
  const memorias = !temMem ? "" : `<section class="kxmem"><h3 class="kxst">Memórias deste certificado</h3>
      ${fs.length ? `<div class="polas">${fs.map(id => `<div class="pola"><img src="${esc(url(S.fotos[id].assetId))}" alt=""><button class="memo" data-act="tirarFoto" data-id="${id}" title="Tirar">${I.x}</button></div>`).join("")}</div>` : ""}
      ${pastaLig ? `<div class="link"><span>${I.fold.replace("<svg",'<svg style="width:18px;height:18px"')}</span><div><small class="muted" style="font-weight:600">Pasta ligada</small><br><b>${esc(pastaLig.nome)}</b></div></div>` : ""}
      ${notas.map((n,i) => n.tipo === "pensamento"
        ? `<div class="kmc kmp"><span class="kmic">${I.idea}</span><div class="kmt"><small>Pensamento${n.data?" · "+br(n.data):""}</small><p>“${esc(n.texto)}”</p></div><button class="kmdel" data-act="tirarNota" data-i="${i}" title="Apagar">${I.x}</button></div>`
        : `<div class="kmc"><span class="kmic">${I.note}</span><div class="kmt"><small>Comentário${n.data?" · "+br(n.data):""}</small><p>${esc(n.texto)}</p></div><button class="kmdel" data-act="tirarNota" data-i="${i}" title="Apagar">${I.x}</button></div>`).join("")}
</section>`;
  const viewer = capa
    ? `<button class="kximg" data-act="kxZoom" title="Clique para ampliar"><img src="${esc(url(capa))}" alt="Imagem do certificado"></button>`
    : `<div class="kxsem">${paper(c)}${c.arquivo && c.arquivo.tipo === "pdf" && U.capaBusy !== c.id ? `<label class="pdfcapa">${I.up}<span>Mostrar a imagem do certificado<small>escolha o mesmo PDF de novo</small></span><input type="file" accept="application/pdf" data-in="capaPdf" hidden></label>` : ""}${U.capaErr && U.capaErr.id === c.id ? `<div class="err">${esc(U.capaErr.msg)}</div>` : ""}</div>`;
  const botoes = arq ? `<a class="kt" href="${esc(url(arq))}" download="${esc(nomeArq)}">${I.dl}Baixar</a><button class="kt" data-act="driveUp" ${U.driveBusy?"disabled":""}><img class="kdi" src="${DRIVE_ICO}" alt="">${U.driveBusy ? "Enviando…" : c.driveId ? "Está no Drive" : "Salvar no Drive"}</button>` : "";
    const rounds = `<div class="kxr"><button class="kround ${c.fixado?"on":""}" data-act="fixar" data-id="${c.id}" title="${c.fixado?"Tirar da vitrine":"Fixar na vitrine"}">${I.pin}</button><button class="kround" data-act="editar" title="Editar">${I.edit}</button><button class="kround" data-act="fecharCert" title="Fechar">${I.x}</button></div>`;
  return `<div class="dim" data-act="fecharCert"></div><aside class="kx" style="--fc:${k.fc};--bgc:${k.bg};--ar:${c.arquivo && c.arquivo.cw && c.arquivo.ch ? (c.arquivo.cw / c.arquivo.ch).toFixed(4) : "1.4142"}" role="dialog" aria-label="${esc(c.titulo)}">
    <div class="kxv">
      <div class="kxvt"><div class="eb">Pessoal › Certificados <span class="sp">✦</span></div>${rounds}</div>
      <div class="kxpic">${viewer}</div>
      ${botoes ? `<div class="kxa">${botoes}</div>` : ""}
    </div>
    <div class="kxi">
      <div class="kxit"><div class="tags">${tagCat(c)}${tagPuc(c)}</div>${rounds}</div>
        <div class="kxb">
          ${verMem ? `<div class="kxhd"><div class="kxk">${esc(c.tipoDoc || k.k)}</div><h2 class="kxh2s">${esc(c.titulo)}</h2></div>${addForm}${memorias}` : `
          <div class="kxhd"><div class="kxk">${esc(c.tipoDoc || k.k)}</div>
          <h2>${esc(c.titulo)}</h2>
          <p class="emi">${esc(c.emissor || "Emissor não informado")}</p></div>
          <dl class="kxf"><div><dt>Emitido em</dt><dd>${br(c.data) || "—"}</dd></div><div><dt>Carga horária</dt><dd>${c.horas ? c.horas + " horas" : "—"}</dd></div><div><dt>Arquivo</dt><dd>${c.arquivo ? ftype(c) : "—"}</dd></div></dl>
          <div class="kxc ${c.complementar?"on":""}"><button class="kchk" data-act="comp" role="checkbox" aria-checked="${c.complementar?"true":"false"}"><span class="bx">${c.complementar?I.check:""}</span><span><b>Horas complementares</b><small>Conta como atividade complementar</small></span></button>
            ${c.complementar ? `<div class="ksol"><span>Já enviou para o SOL?</span><div class="seg"><button class="${c.sol==="sim"?"on":""}" data-act="sol" data-v="sim">Sim</button><button class="${c.sol==="nao"?"on":""}" data-act="sol" data-v="nao">Não</button></div></div>` : ""}</div>
`}
        </div>
        <div class="kxadd">${menuMem || `${temMem ? `<button class="klink" data-act="kxMem">${verMem ? I.l + "Voltar às informações" : I.note + `Ver memórias (${nMem})`}</button><span class="grow"></span>` : ""}<button class="klink" data-act="memMenu">${I.plus}Adicionar memória</button>`}</div>
      </div>
    </div></aside>${U.kxZoom && capa ? `<div class="kzv" data-act="kxZoomX"><img src="${esc(url(capa))}" alt=""><button class="round" data-act="kxZoomX" title="Fechar">${I.x}</button></div>` : ""}`;
}
function formCert(c){
  c = c || {};
  return `<div class="row2"><label class="field" style="grid-column:span 2"><span>Nome do certificado</span><input class="inp" data-f="titulo" value="${esc(c.titulo||"")}" placeholder="Ex.: Semana Jurídica"></label>
    <label class="field"><span>Quem emitiu</span><input class="inp" data-f="emissor" value="${esc(c.emissor||"")}" placeholder="Ex.: PUC Goiás"></label>
    <label class="field"><span>Data</span><input class="inp" type="date" data-f="data" value="${esc(c.data||"")}"></label>
    <label class="field"><span>Carga horária (horas)</span><input class="inp" type="number" min="0" data-f="horas" value="${esc(c.horas||"")}" placeholder="Ex.: 10"></label>
    <label class="field"><span>Tipo escrito no papel</span><input class="inp" data-f="tipoDoc" value="${esc(c.tipoDoc||"")}" placeholder="Ex.: Certificado de participação"></label></div>
    <div><div class="lab">Categoria</div><div class="opts">${CK.map(k => `<button class="opt ${ (c.cat||"ev")===k?"on":""}" data-act="fcat" data-cat="${k}" style="--c:${CAT[k].c};--bgc:${CAT[k].bg}"><span class="oi">${sv(CAT[k].ic)}</span><div style="text-align:left"><b>${CAT[k].n}</b><small>${CAT[k].d}</small></div></button>`).join("")}</div></div>
    <button class="togg" data-act="fpuc" style="text-align:left"><span class="sw ${c.puc?"on":""}"><i></i></span><div><b>Etiqueta PUC-GO</b><p>Aparece no filtro PUC-GO, seja qual for a categoria.</p></div></button>`;
}
function readForm(box, base){
  const o = Object.assign({}, base);
  $$("[data-f]", box).forEach(i => { o[i.dataset.f] = i.value.trim(); });
  o.horas = Number(o.horas) || 0;
  return o;
}

/* envio em 3 passos */
function uploadModal(){
  const u = U.up; if (!u) return "";
  const st = (n, t) => `<span class="stp ${u.step>n?"done":u.step===n?"on":""}"><i>${u.step>n?"✓":n}</i>${t}</span>`;
  const prev = u.d.arquivo ? `<div class="kupic">${pic(u.d)}</div>` : `<div class="frame"><div class="paper" style="--fc:#C2457E"><div class="in"><span class="orn">✦</span><span class="k">seu certificado</span><span class="t">aparece aqui</span></div></div></div>`;
  let body = "";
  if (u.step === 1) body = `<div class="mright"><div class="lab">Escolha o arquivo do certificado</div>
      <label class="drop">${I.up}<span>${u.busy ? "Enviando e preparando a imagem…" : "Toque para escolher um PDF, PNG ou JPEG"}</span><small class="muted" style="font-weight:500">até 4 MB</small><input type="file" accept="application/pdf,image/png,image/jpeg" data-in="arquivo" hidden></label>
      ${u.d.arquivo ? `<div class="sum"><dt>Arquivo</dt><dd>${esc(u.d.arquivo.nome)}</dd></div>` : ""}${u.err ? `<div class="err">${esc(u.err)}</div>` : ""}</div>`;
  else if (u.step === 2) body = `<div class="mright">${formCert(u.d).split('<div><div class="lab">Categoria')[0]}</div>`;
  else body = `<div class="mright"><div><div class="lab">Que tipo de certificado é?</div><div class="opts">${CK.map(k => `<button class="opt ${u.d.cat===k?"on":""}" data-act="fcat" data-cat="${k}" style="--c:${CAT[k].c};--bgc:${CAT[k].bg}"><span class="oi">${sv(CAT[k].ic)}</span><div style="text-align:left"><b>${CAT[k].n}</b><small>${CAT[k].d}</small></div></button>`).join("")}</div></div>
      <button class="togg" data-act="fpuc" style="text-align:left"><span class="sw ${u.d.puc?"on":""}"><i></i></span><div><b>Etiqueta PUC-GO</b>${u.autoPuc?'<span class="auto">marcada porque o emissor é a PUC</span>':""}<p>Aparece no filtro PUC-GO, seja qual for a categoria.</p></div></button>
      <button class="togg" data-act="ffix" style="text-align:left"><span class="sw pink ${u.d.fixado?"on":""}"><i></i></span><div><b>Fixar na vitrine</b><p>Fica no topo da página, junto com os outros fixados.</p></div></button>
      <label class="togg"><span class="lab" style="margin:0;white-space:nowrap">Ligar a uma pasta da Fototeca</span><select class="sel" data-in="upasta" style="flex:1"><option value="">Nenhuma</option>${pastas().map(p => `<option value="${p.id}" ${u.pasta===p.id?"selected":""}>${esc(p.nome)}</option>`).join("")}</select></label></div>`;
  return `<div class="dim"></div><div class="modal"><div class="mbox">
    <div class="steps">${st(1,"Arquivo")}<span class="stl ${u.step>1?"done":""}"></span>${st(2,"Dados")}<span class="stl ${u.step>2?"done":""}"></span>${st(3,"Categoria e etiquetas")}<span class="grow"></span><button class="round" data-act="fecharUp">${I.x}</button></div>
    <div class="mgrid" data-upbox><div class="mleft">${prev}${u.d.titulo?`<dl class="sum"><dt>Nome</dt><dd>${esc(u.d.titulo)}</dd><dt>De onde</dt><dd>${esc(u.d.emissor||"—")}</dd><dt>Data</dt><dd>${br(u.d.data)||"—"}</dd><dt>Carga</dt><dd>${u.d.horas?u.d.horas+" horas":"—"}</dd></dl>`:""}</div>${body}</div>
    <div class="mfoot"><span class="muted" style="font-size:13px">Passo ${u.step} de 3 · tudo pode ser mudado depois</span><div class="acts">${u.step>1?'<button class="btn g" data-act="upVoltar">Voltar</button>':""}${u.step<3?`<button class="btn p" data-act="upSeguir" ${u.step===1&&!u.d.arquivo?"disabled style=\"opacity:.5\"":""}>Continuar</button>`:'<button class="btn p" data-act="upSalvar">Salvar certificado</button>'}</div></div>
  </div></div>`;
}

/* seletor de fotos (destaques, certificado, pasta, mês): 4 por linha, por mês, com o ícone de ampliar */
function picker(){
  const m = U.modal; if (!m || m.kind !== "pick") return "";
  let l = fotos().sort(byDate);
  if (m.only) l = l.filter(m.only);
  const sel = m.sel, f0 = m.f || "todas";
  const FIL = [["todas","Todas",l.length],["fav","♥ Favoritas",l.filter(f => f.fav).length],["sel","Escolhidas",sel.length]];
  if (f0 === "fav") l = l.filter(f => f.fav); else if (f0 === "sel") l = sel.map(id => S.fotos[id]).filter(Boolean);
  zl("pick", l);
  let ult = "", corpo = "";
  l.forEach(f => {
    const ym = String(fotoData(f)).slice(0,7);
    if (f0 !== "sel" && ym !== ult) { ult = ym; corpo += `<div class="pkm">${ym.length === 7 ? nomeMes(ym) + " de " + ym.slice(0,4) : "Sem data"}</div>`; }
    const i = sel.indexOf(f.id);
    corpo += `<button class="pkt zxh${i>=0?" on":""}" data-act="pickToggle" data-id="${f.id}"><img src="${esc(url(f.assetId))}" alt="" loading="lazy">${i>=0?`<i>${m.max||m.target==="mes"?i+1:I.check}</i>`:""}${zxBtn(f.id, "pick")}</button>`;
  });
  return `<div class="dim" data-act="fecharModal"></div><div class="modal"><div class="mbox pkbox">
    <div class="steps"><div class="pkt1"><b>${esc(m.title)}</b><small>${esc(m.hint||"")}</small></div><span class="grow"></span><button class="round" data-act="fecharModal">${I.x}</button></div>
    <div class="pkbar"><div class="ctabs">${FIL.map(([k,t,n]) => `<button class="${f0===k?"on":""}" data-act="pickFil" data-f="${k}">${t} <small>${n}</small></button>`).join("")}</div><span class="grow"></span>${m.upload?`<label class="btn sm">${I.up}Enviar fotos novas<input type="file" accept="image/*" multiple data-in="fotosNovas" hidden></label>`:""}</div>
    ${l.length?`<div class="pick">${corpo}</div>`:`<div class="empty"><b>${f0==="sel"?"Nenhuma foto escolhida ainda.":f0==="fav"?"Nenhuma favorita ainda.":"Nenhuma foto disponível."}</b></div>`}
    <div class="mfoot"><span class="pkn">${sel.length ? `<b>${sel.length}</b> escolhida${sel.length===1?"":"s"}${m.max?` de ${m.max}`:""}` : "Toque para escolher · o ícone no canto amplia a foto"}</span><div class="acts"><button class="btn g" data-act="fecharModal">Cancelar</button><button class="btn p" data-act="pickOk">Salvar</button></div></div></div></div>`;
}
function pastaModal(){
  const m = U.modal; if (!m || m.kind !== "pasta") return "";
  const p = m.p || {};
  return `<div class="dim" data-act="fecharModal"></div><div class="modal"><div class="mbox" style="width:min(560px,100%)" data-pbox>
    <div class="steps"><b style="font-size:16px">${m.p && m.p.id ? "Editar pasta" : "Nova pasta"}</b><span class="grow"></span><button class="round" data-act="fecharModal">${I.x}</button></div>
    <div style="padding:18px 22px;display:flex;flex-direction:column;gap:12px">
      <label class="field"><span>Nome da pasta</span><input class="inp" data-f="nome" value="${esc(p.nome||"")}" placeholder="Ex.: Ciência Delas 2026"></label>
      <label class="field"><span>Recordação da pasta</span><textarea class="inp" data-f="recordacao" placeholder="O que essa pasta guarda?">${esc(p.recordacao||"")}</textarea></label>
      <div class="field"><span>Música da pasta</span>${musField("pasta", p.musica)}</div>
      <label class="field"><span>Ligar a um certificado</span><select class="inp" data-f="certId"><option value="">Nenhum</option>${certs().map(c => `<option value="${c.id}" ${p.certId===c.id?"selected":""}>${esc(c.titulo)}</option>`).join("")}</select></label>
    </div>
    <div class="mfoot">${m.p && m.p.id ? `<button class="btn sm g" style="color:#B3261E" data-act="excluirPasta">${I.trash}Excluir pasta</button>` : "<span></span>"}<div class="acts"><button class="btn g" data-act="fecharModal">Cancelar</button><button class="btn p" data-act="salvarPasta">Salvar</button></div></div></div></div>`;
}

/* ---------- página: fototeca ---------- */
function bento(){
  const ids = dest();
  zl("dest", ids.map(id => S.fotos[id]));
  const tiles = ids.map((id,i) => { const f = S.fotos[id]; return `<figure class="bt zxh ${U.openRec===id?"chosen":""}" style="--tc:${TAPE[i%TAPE.length]}" data-act="foto" data-id="${id}"><div class="im"><img src="${esc(url(f.assetId))}" alt="" loading="lazy">${zxBtn(id, "dest")}</div><figcaption><span class="num">${i+1}</span><span class="cap">${esc(f.legenda || "")}</span><button class="memo ${U.openRec===id?"open":""}" data-act="rec" data-id="${id}" title="Recordação">${U.openRec===id?I.minus:I.plus}</button></figcaption></figure>`; });
  for (let i = ids.length; i < DEST_MAX; i++) tiles.push(`<button class="bt add" data-act="trocarDest" style="border-top:0">${I.plus.replace("<svg",'<svg style="width:22px;height:22px"')}<br>Escolher foto</button>`);
  let strip = "";
  const o = U.openRec && S.fotos[U.openRec];
  if (o) strip = U.recEdit || !o.recordacao
    ? `<div class="recstrip"><img src="${esc(url(o.assetId))}" alt=""><div><small>Recordação${o.legenda?" · "+esc(o.legenda):""}</small><textarea class="inp" data-in="rectxt" style="min-height:56px;margin-top:4px" placeholder="Escreva a lembrança desta foto">${esc(o.recordacao||"")}</textarea></div><button class="btn sm p" data-act="salvarRec">Guardar</button><button class="round" data-act="rec" data-id="${o.id}">${I.x}</button></div>`
    : `<div class="recstrip"><img src="${esc(url(o.assetId))}" alt=""><div><small>Recordação${o.legenda?" · "+esc(o.legenda):""}</small><p>${esc(o.recordacao)}</p></div><button class="btn sm" data-act="editRec">Editar</button><button class="round" data-act="rec" data-id="${o.id}">${I.x}</button></div>`;
  return `<section class="card mural"><div class="ch pad"><div><div class="eb">Você escolhe até ${DEST_MAX} <span class="sp">✦</span></div><h2>Meus <em>destaques</em></h2></div><div class="acts"><button class="btn sm" data-act="trocarDest">Trocar destaques</button></div></div>
    <div class="bento">${tiles.join("")}</div>${strip}</section>`;
}
/* ---------- músicas: padrão Apple Music (link → nome, artista, capa) ---------- */
/* O link é lido pelo servidor do site (window.claude.use("mcp") → "apple-music").
   Spotify continua aceito. window.__musica fica disponível para Hobbies e outras abas. */
let MCP = null;
const amCache = {};
async function mcpMus(tool, args){
  if (!MCP) MCP = await window.claude.use("mcp");
  const r = await MCP.callTool("apple-music", tool, args);
  if (r && r.error) throw new Error(r.error.message || "Não deu certo");
  /* o site devolve { payload }: a música vem dentro dele */
  return r && typeof r === "object" && "payload" in r ? r.payload : r;
}
function normMus(r){ return r ? { nome:r.nome||"", artista:r.artista||"", album:r.album||"", capa:r.capa||"", link:r.link||"", previa:r.previa||"", fonte:r.fonte||"apple" } : null; }
const ehLink = v => /^https?:\/\//i.test(String(v||"").trim());
const MUS = {
  lookup(link){ link = String(link||"").trim(); if (!amCache[link]) amCache[link] = mcpMus("lookup", { url:link }).then(normMus).catch(e => { delete amCache[link]; throw e; }); return amCache[link]; },
  buscar(termo){ return mcpMus("search", { termo:String(termo||"").trim(), limite:4 }).then(r => (r.resultados||[]).map(normMus)); },
  ouvir(m){ if (!m) return "#"; if (m.link) return m.link; return "https://music.apple.com/br/search?term=" + encodeURIComponent(((m.nome||"") + " " + (m.artista||"")).trim()); }
};
window.__musica = window.__musica || MUS;
const ouvir = m => MUS.ouvir(m);
/* capa pequena (ou disquinho, para músicas antigas sem capa) */
const capaMini = (m, cls) => m && m.capa ? `<img class="${cls||"amc"}" src="${esc(m.capa)}" alt="" loading="lazy">` : `<span class="rec"></span>`;
/* linha padrão de música (vitrola, pasta, certificado, mês) */
function musRow(m, extra){
  return `<div class="vin">${capaMini(m)}<div style="min-width:0"><b>${esc(m.nome)}</b><span>${esc(m.artista||"")}</span></div>${extra||""}</div>`;
}
/* campo padrão: cola o link (ou escreve o nome) e a música aparece com capa */
function musField(k, atual, dark){
  const st = U.am[k] || (U.am[k] = { m: atual && atual.nome ? atual : null, res:null, busy:false, err:"", txt: atual && atual.link || "" });
  const m = st.m;
  return `<div class="amf${dark?" dk":""}" data-amf="${k}">
    ${m ? (st.edit ? amEditHtml(k, st) : `<div class="amok">${m.capa?`<img src="${esc(m.capa)}" alt="">`:`<span class="rec"></span>`}<div style="min-width:0"><b>${esc(m.nome)}</b><span>${esc(m.artista||"")}</span></div><div class="amb"><button class="btn sm g" data-act="amCorrigir" data-k="${k}" title="Corrigir nome, artista ou capa">${I.edit}Corrigir</button><button class="btn sm g" data-act="amTrocar" data-k="${k}">Trocar</button></div></div>`)
    : `<div class="amrow"><input class="inp" data-am="${k}" placeholder="Cole o link do Apple Music ou escreva o nome" value="${esc(st.txt||"")}"><button class="btn sm p" data-act="amBuscar" data-k="${k}">${st.busy?"Buscando…":"Buscar"}</button></div>
      ${st.err?`<div class="amerr">${esc(st.err)}</div>`:""}
      ${st.res&&st.res.length?`<div class="amres">${st.res.map((r,i) => `<button data-act="amPick" data-k="${k}" data-i="${i}">${r.capa?`<img src="${esc(r.capa)}" alt="">`:`<span class="rec"></span>`}<span><b>${esc(r.nome)}</b><small>${esc(r.artista)}</small></span></button>`).join("")}</div>`:""}
      <div class="amhint">${I.apple}No Apple Music: Compartilhar › Copiar link. Link do Spotify também serve.</div>`}
  </div>`;
}
/* corrigir o que veio do link: nome, artista e capa (escolhendo entre capas encontradas) */
function amEditHtml(k, st){
  const m = st.m, cs = st.capas;
  return `<div class="amed">
    <div class="amedtop">${m.capa?`<img src="${esc(m.capa)}" alt="">`:`<span class="rec"></span>`}<div class="amedf">
      <label><span>Música</span><input class="inp" data-amn="${k}" data-f="nome" value="${esc(m.nome||"")}"></label>
      <label><span>Artista</span><input class="inp" data-amn="${k}" data-f="artista" value="${esc(m.artista||"")}"></label></div></div>
    <div class="amedc"><button class="btn sm g" data-act="amCapas" data-k="${k}">${st.cbusy?"Procurando capas…":"Outra capa"}</button>${m.capa?`<button class="btn sm g" data-act="amSemCapa" data-k="${k}">Sem capa</button>`:""}<button class="btn sm p" data-act="amPronto" data-k="${k}">Pronto</button></div>
    ${cs&&cs.length?`<div class="amcs">${cs.map((c,i) => `<button data-act="amCapa" data-k="${k}" data-i="${i}" title="${esc(c.nome)} · ${esc(c.artista)}" class="${c.capa===m.capa?"on":""}"><img src="${esc(c.capa)}" alt=""></button>`).join("")}</div>`:cs?`<div class="amerr">Não achei outras capas. Confira o nome e o artista.</div>`:""}
  </div>`;
}
async function amCapas(k){
  const st = U.am[k]; if (!st || !st.m) return;
  st.cbusy = true; render();
  try {
    const r = await MUS.buscar(((st.m.nome||"") + " " + (st.m.artista||"")).trim());
    const vistos = {}; st.capas = r.filter(x => x.capa && !vistos[x.capa] && (vistos[x.capa] = 1)).slice(0, 8);
  } catch (e) { st.capas = []; }
  st.cbusy = false; render();
}
/* o que já foi digitado na pasta ou no mês não se perde quando a música aparece */
function guardarRascunho(){
  if (U.modal && U.modal.kind === "pasta") { const box = $("[data-pbox]", root.foto); if (box) $$("[data-f]", box).forEach(i => { U.modal.p[i.dataset.f] = i.value; }); }
  const mt = $('[data-in="mtxt"]', root.foto); if (mt) U.mesDraft = { ym:mt.dataset.ym, v:mt.value };
  const mp = $('[data-in="mpal"]', root.foto); if (mp) U.palDraft = { ym:mp.dataset.ym, v:mp.value };
  }
async function amBuscar(k){
  const st = U.am[k]; if (!st) return;
  const inp = $(`[data-am="${k}"]`); const v = ((inp && inp.value) || st.txt || "").trim(); st.txt = v;
  if (!v) { st.err = "Cole o link ou escreva o nome da música."; render(); return; }
  st.busy = true; st.err = ""; st.res = null; render();
  try {
    if (ehLink(v)) { st.m = await MUS.lookup(v); if (!st.m || !st.m.nome) { st.m = null; st.err = "Não consegui ler esse link. Tente de novo ou escreva o nome."; } }
    else { st.res = await MUS.buscar(v); if (!st.res.length) st.err = "Não achei. Tente com o nome do artista junto."; }
  } catch (e) { st.err = (e && e.message) || "Não consegui ler esse link agora."; }
  st.busy = false; render();
}
/* vitrola: uma música por vez, com a capa no meio do disco. Não toca nada: é só a lembrança da música */
const musicaAtual = () => { const t = trilha(); const i = t.findIndex(m => m && m.nome); return i < 0 ? null : { m:t[i], i }; };
function vitrola(){
  const a = musicaAtual(), cur = a && a.m;
  if (cur && !cur.capa && !U.vcapaTentou) { U.vcapaTentou = true; capaQueFalta(a.i); }
  return `<section class="card vitrola"><div class="ch pad"><div><div class="eb">Trilha do momento <span class="sp">✦</span></div><h2>Minha <em>vitrola</em></h2></div></div>
  ${U.addSong?`<div class="vform">${musField("trk", null)}<div class="acts"><button class="btn sm p" data-act="salvarTrk" ${U.am.trk&&U.am.trk.m?"":"disabled"}>Guardar</button><button class="btn sm vcan" data-act="cancelTrk">Cancelar</button></div></div>`
  :`<div class="deck"><div class="platter"><div class="record${cur&&cur.capa?" tc":""}">${cur&&cur.capa?`<img class="lbl" src="${esc(cur.capa)}" alt="Capa de ${esc(cur.nome)}" data-nozx>`:""}</div><span class="arm"></span></div></div>
  <div class="now">${cur ? `<b>${esc(cur.nome)}</b><span>${esc(cur.artista||"")}</span>` : `<b>Nenhuma música ainda</b><span>cole o link do Apple Music</span>`}</div>
  <div class="vfoot">${cur?`<button class="btn sm" data-act="addTrk">${I.mus}Trocar música</button><button class="btn sm" data-act="corrigirTrk">${I.edit}Corrigir</button>`:`<button class="btn sm" data-act="addTrk">${I.plus}Escolher música</button>`}</div>`}</section>`;
}
/* música antiga sem capa: procura a capa pelo nome e artista, uma vez */
async function capaQueFalta(i){
  try {
    const t = trilha().slice(), m = t[i]; if (!m || m.capa) return;
    const r = (await MUS.buscar(m.nome + " " + (m.artista||""))).find(x => x.capa);
    if (r) { t[i] = Object.assign({}, m, { capa:r.capa, album:m.album || r.album || "", link:m.link || r.link || "" }); await setCfg({ trilha:t }); render(); }
  } catch (e) {}
}
function folder(p, i){
  const fs = fotosDaPasta(p), cl = FOLDC[i % FOLDC.length];
  const ds = fs.map(dataSua).filter(Boolean).sort();
  const per = ds.length ? (ds[0].slice(0,7) === ds[ds.length-1].slice(0,7) ? `${MES3[monthOf(ds[0])-1]} ${yearOf(ds[0])}` : `${MES3[monthOf(ds[0])-1]} a ${MES3[monthOf(ds[ds.length-1])-1]} ${yearOf(ds[ds.length-1])}`) : "";
  return `<div class="folder" data-act="abrirPasta" data-id="${p.id}" style="--fb:${cl[0]};--ff:${cl[1]}"><span class="tabf"></span><span class="back"></span>
  <div class="peek">${fs.slice(0,3).map(f => `<img src="${esc(url(f.assetId))}" alt="" loading="lazy">`).join("")}</div>
  <div class="front"><b>${esc(p.nome)}</b><small>${fs.length ? `${fs.length} foto${fs.length===1?"":"s"}${per ? " · " + per : ""}` : "vazia"}</small>${p.musica && p.musica.nome ? `<span class="ms">${I.mus}${esc(p.musica.nome)}${p.musica.artista?" · "+esc(p.musica.artista):""}</span>` : '<span class="ms" style="color:var(--muted);font-weight:500">+ música da pasta</span>'}
  <div class="ic3">${p.recordacao?`<span title="tem recordação">${I.note}</span>`:""}${p.certId&&S.certs[p.certId]?`<span title="ligada a certificado">${I.award}</span>`:""}<button class="pinb ${p.fixada?"on":""}" data-act="fixarPasta" data-id="${p.id}" title="${p.fixada?"Desafixar":"Fixar"}">${I.pin}</button></div></div></div>`;
}
function grid(list, cls, ctx, coracao, tam){
  if (!list.length) return `<div class="empty"><b>Nenhuma foto aqui ainda.</b></div>`;
  zl(ctx || "grade", list);
  return `<div class="${cls||"mgal"}"${tam ? ` data-tam="${tam}"` : ""}>${list.map(f => `<button class="zxh" data-act="foto" data-id="${f.id}"><img src="${esc(url(f.assetId))}" alt="" loading="lazy">${fzBtns(f, coracao)}${zxBtn(f.id, ctx || "grade")}</button>`).join("")}</div>`;
}
/* ---------- memórias favoritas do mês ---------- */
/* Um capítulo por mês, de outubro de 2026 até o mês atual, do mais antigo para o mais novo.
   O mês começa vazio e ela monta: favoritas, texto e música. Dados: ftmeses/AAAA-MM {fotos, texto, musica}. */
const MES_MAX = 5; /* só o mosaico do cartão; as favoritas não têm limite */
const ymNow = () => today().slice(0,7);
function mesesLista(){
  const ini = String(cfg().mesesDesde || "2026-10"), fim = ymNow(), out = [];
  let [y, m] = ini.split("-").map(Number);
  for (let n = 0; n < 240; n++) { const ym = y + "-" + String(m).padStart(2,"0"); if (ym > fim) break; out.push(ym); m++; if (m > 12) { m = 1; y++; } }
  return out;
}
const fotosDoMes = ym => fotos().filter(f => String(fotoData(f)).slice(0,7) === ym);
function favoritasDoMes(ym){
  const d = S.meses[ym], todas = fotosDoMes(ym);
  if (d && Array.isArray(d.fotos) && d.fotos.length) return { auto:false, l:d.fotos.map(id => S.fotos[id]).filter(Boolean), total:todas.length };
  /* sem escolha, o mês fica vazio: ela monta cada capítulo */
  return { auto:false, l:[], total:todas.length };
}
const nomeMes = ym => { const m = Number(ym.slice(5,7)); return MES[m-1][0].toUpperCase() + MES[m-1].slice(1); };
/* cartão do mês: só as fotos. Frase e música aparecem quando o mês é aberto */
function mesCard(ym, n){
  const fv = favoritasDoMes(ym), atual = ym === ymNow(), N = fv.l.length;
  zl("mes:" + ym, fv.l);
  const mosaic = N
    ? `<div class="mmos n${Math.min(N, MES_MAX)}">${fv.l.slice(0, MES_MAX).map((f,i,a) => `<button class="zxh${i===0?" big":""}" data-act="mesAbrir" data-ym="${ym}" title="Abrir ${esc(nomeMes(ym))}"><img src="${esc(url(f.assetId))}" alt="" loading="lazy">${i===a.length-1&&N>MES_MAX?`<span class="mmais">+${N-MES_MAX}</span>`:zxBtn(f.id, "mes:" + ym)}</button>`).join("")}</div>`
    : `<button class="mempty" data-act="mesFotos" data-ym="${ym}">${I.cam}<b>Escolher as favoritas</b><small>quantas quiser, de qualquer foto</small></button>`;
  return `<article class="mcard${atual?" now":""}" data-mes="${ym}">
    <div class="mhead"><div class="mtop"><span class="eb">Memórias favoritas de</span><span class="grow"></span><button class="round" data-act="mesFotos" data-ym="${ym}" title="Escolher as favoritas do mês">${I.heartO}</button></div>
      <h3>${nomeMes(ym)} <em>${ym.slice(0,4)}</em>${atual?`<span class="mpill">este mês</span>`:""}</h3></div>
    ${mosaic}
    <div class="mcf"><button class="mver" data-act="mesAbrir" data-ym="${ym}">Abrir o mês${I.r}</button></div>
  </article>`;
}
/* texto e palavra do mês: guardam sozinhos quando ela sai do campo (ou fecha/troca o mês) */
async function salvarCampoMes(el){
  if (!el || !el.dataset || !el.dataset.ym) return;
  const k = el.dataset.in, campo = k === "mtxt" ? "texto" : k === "mpal" ? "palavra" : ""; if (!campo) return;
  const ym = el.dataset.ym, v = String(el.value || "").replace(/\s+$/, "").replace(/^\s+/, "").slice(0, campo === "texto" ? TXT_MAX : PAL_MAX);
  if (v === ((S.meses[ym] || {})[campo] || "")) return;
  const doc = { [campo]:v }; S.meses[ym] = Object.assign({ id:ym }, S.meses[ym], doc);
  try { await put("ftmeses", ym, doc); toast(campo === "texto" ? "Texto guardado" : "Palavra guardada"); }
  catch (e) { console.error(e); toast("Não consegui guardar. Tente de novo."); }
}
function salvarMesAberto(){ $$('[data-in="mtxt"],[data-in="mpal"]', root.foto).forEach(salvarCampoMes); U.mesDraft = null; U.palDraft = null; }
/* texto do mês: o que ela quiser deixar em destaque, até 350 caracteres */
const TXT_MAX = 350, PAL_MAX = 22;
/* o mês aberto: à esquerda, música e texto (editados ali mesmo); à direita, o mural das fotos,
   numa grade alinhada que se ajusta a 3 ou a 50 fotos. A janela tem a altura da tela: o que passar rola por dentro */
function gradeMes(n, W, mob, H){
  if (n <= 1) return { c:1, hero:false };
  if (n === 2) return { c:2, hero:false };
  /* fotos grandes: cada uma com uns 240px; a primeira só fica dupla se couber inteira na altura */
  const ideal = mob ? 2 : Math.max(3, Math.min(4, Math.round(W / 240)));
  const cols = mob ? [2, 3] : [3, 4];
  const lado = c => (W - (c - 1) * 12) / c;
  let best = null;
  cols.forEach(c => [true, false].forEach(hero => {
    if (hero && (c < 3 || n < 3)) return;
    if (!hero && n < c) return;
    const cells = n + (hero ? 3 : 0), rows = Math.ceil(cells / c);
    /* com mais de 2 linhas a grade rola: aí a foto dupla só entra se couber inteira na altura */
    if (hero && H && rows > 2 && lado(c) * 2 + 12 > H) return;
    if (hero && rows < 2) return;
    const nota = (rows * c - cells) * 10 + Math.abs(c - ideal) * 2 + (hero ? 0 : 1);
    if (!best || nota < best.nota) best = { c, hero, nota };
  }));
  return best || { c:Math.min(n, 4), hero:false };
}
function mesAlbum(){
  const ym = U.mesAberto; if (!ym || U.foto) return "";
  const l = mesesLista(), n = l.indexOf(ym), d = S.meses[ym] || {}, fv = favoritasDoMes(ym);
  const ant = n > 0 ? l[n-1] : null, prox = n >= 0 && n < l.length - 1 ? l[n+1] : null;
  const ctx = "mes:" + ym; zl(ctx, fv.l);
  const ed = U.mesEdit && U.mesEdit.ym === ym ? U.mesEdit.k : "", temTxt = !!(d.texto && d.texto.trim()), temMus = !!(d.musica && d.musica.nome);
  const mob = innerWidth <= 760, N = fv.l.length, nm = nomeMes(ym);
  const lapis = (k, t) => `<button class="alpen" data-act="mesEditar" data-ym="${ym}" data-k="${k}" title="${t}">${I.edit}</button>`;
  let mus;
  if (ed === "mus") mus = `<div class="alm aled"><div class="alk">Música do mês</div>${musField("mes", d.musica)}
      <div class="aleda"><span class="grow"></span><button class="btn sm g" data-act="mesCancelar">Cancelar</button><button class="btn sm p" data-act="mesSalvar" data-ym="${ym}">Guardar</button></div></div>`;
  else if (temMus) mus = `<div class="alm"><span class="alart"><span class="alcov">${d.musica.capa?`<img src="${esc(d.musica.capa)}" alt="" data-nozx>`:I.mus}</span><span class="aldisc"></span></span><div class="almt"><div class="alk">Música do mês</div><b>${esc(d.musica.nome)}</b><span>${esc(d.musica.artista||"")}</span></div>${lapis("mus", "Trocar ou corrigir a música")}</div>`;
  else mus = `<button class="alfalta" data-act="mesEditar" data-ym="${ym}" data-k="mus"><i>${I.mus}</i><span><b>Música do mês</b><small>cole o link do Apple Music</small></span></button>`;
  /* o texto do mês: só o espaço para escrever, no tamanho exato de 350 caracteres. Guarda sozinho ao sair do campo */
  const vt = U.mesDraft && U.mesDraft.ym === ym ? U.mesDraft.v : (d.texto || "");
  const txt = `<label class="alq"><textarea class="alta" data-in="mtxt" data-ym="${ym}" maxlength="${TXT_MAX}" spellcheck="true" placeholder="Escreva aqui o que quiser guardar de ${nm.toLowerCase()}.">${esc(vt)}</textarea><span class="alcnt"><span data-cnt>${vt.length}</span>/${TXT_MAX}</span></label>`;
  /* a palavra do mês: uma palavra só, que resume o mês */
  const vp = U.palDraft && U.palDraft.ym === ym ? U.palDraft.v : (d.palavra || "");
  const pal = `<label class="alpal${vp ? " tem" : ""}"><span class="sp">✦</span><input data-in="mpal" data-ym="${ym}" maxlength="${PAL_MAX}" value="${esc(vp)}" placeholder="a palavra de ${nm.toLowerCase()}" autocomplete="off" spellcheck="true"><span class="sp">✦</span></label>`;
  let fotosHtml;
  if (!N) fotosHtml = `<button class="mempty alvazio" data-act="mesFotos" data-ym="${ym}">${I.cam}<b>Escolher as favoritas de ${nm.toLowerCase()}</b><small>quantas quiser, de qualquer foto da Fototeca</small></button>`;
  else {
    const W = U.algW || (mob ? innerWidth - 48 : Math.min(1180, innerWidth - 48) - 420);
    const H = mob ? 0 : (U.algH || innerHeight - 44 - 186);
    const g = gradeMes(N, W, mob, H), um = N === 1, ar = um ? Math.max(.5, Math.min(2, AR[fv.l[0].id] || .8)) : 1;
    const r = Math.ceil((N + (g.hero ? 3 : 0)) / g.c);
    fotosHtml = `<div class="alg${um ? " um" : r <= 2 ? " fit" : ""}" style="--c:${g.c};--r:${r}${um ? `;--ar:${ar}` : ""}">${fv.l.map((f, i) => `<figure class="alf zxh${g.hero && i === 0 ? " hero" : ""}" data-act="zx" data-id="${f.id}" data-ctx="${ctx}"><img src="${esc(url(f.assetId))}" alt="" loading="lazy" data-ar="${f.id}">${zxBtn(f.id, ctx)}</figure>`).join("")}</div>`;
  }
  return `<div class="dim" data-act="mesFechar"></div><div class="album" role="dialog" aria-label="${esc(nm)} de ${ym.slice(0,4)}">
    <header class="alh"><div class="alt"><div class="eb">Memórias favoritas de</div><h2>${nm} <em>${ym.slice(0,4)}</em></h2></div>
      <div class="ala"><button class="btn sm" data-act="mesFotos" data-ym="${ym}">${I.heartO}Escolher favoritas</button>
      <span class="alsep"></span><button class="round" data-act="mesAbrir" data-ym="${ant||""}" title="Mês anterior" ${ant?"":"disabled"}>${I.l}</button><button class="round" data-act="mesAbrir" data-ym="${prox||""}" title="Próximo mês" ${prox?"":"disabled"}>${I.r}</button><button class="round alfx" data-act="mesFechar" title="Fechar">${I.x}</button></div></header>
    <div class="alcorpo"><aside class="alside">${mus}${txt}${pal}</aside><div class="alfotos">${fotosHtml}</div></div></div>`;
}
function mesesBody(){
  const l = mesesLista();
  const prox = (() => { const [y,m] = ymNow().split("-").map(Number); return m === 12 ? (y+1) + "-01" : y + "-" + String(m+1).padStart(2,"0"); })();
  return `<div class="frail mrail" data-frail>${l.map((ym,i) => mesCard(ym, i+1)).join("")}
    <div class="mnext"><span>${I.cal}</span><b>${nomeMes(prox)} aparece aqui</b><small>quando o mês começar. Você escolhe as favoritas, a frase e a música.</small></div></div>
    <div class="cfoot"><span>${l.length} ${l.length===1?"mês":"meses"} · do mais antigo para o mais novo · arraste para o lado</span><span>Abra o mês para ver o texto e a música</span></div>`;
}
function tabBody(){
  const all = fotos();
  if (U.ftab === "meses") return mesesBody();
  if (U.ftab === "pastas") {
    const ps = pastas().sort((a,b) => (b.fixada?1:0)-(a.fixada?1:0) || (b.criada||0)-(a.criada||0));
    return `<div class="frail" data-frail><div class="folder new" data-act="novaPasta"><span class="tabf"></span><span class="back"></span><div class="front">${I.fold}<b style="color:var(--vinho)">Nova pasta</b><small>com recordação e música</small></div></div>${ps.map(folder).join("")}</div>
      <div class="cfoot"><span>${ps.length} pasta${ps.length===1?"":"s"} · ${ps.filter(p => p.fixada).length} fixada${ps.filter(p => p.fixada).length===1?"":"s"} · arraste para o lado</span><span>${I.award.replace("<svg",'<svg style="width:13px;height:13px;vertical-align:-2px"')} = pasta ligada a um certificado</span></div>`;
  }
  if (U.ftab === "tempo") {
    const anos = [...new Set(all.map(f => yearOf(fotoData(f))).filter(Boolean))].sort();
    if (!anos.length) return `<div class="empty"><b>Sem fotos com data.</b></div>`;
    if (!U.ano2 || !anos.includes(U.ano2)) U.ano2 = anos[anos.length-1];
    const doAno = all.filter(f => yearOf(fotoData(f)) === U.ano2);
    const Q = MES.map((_,i) => doAno.filter(f => monthOf(fotoData(f)) === i+1).length);
    if (!U.mes || !Q[U.mes-1]) { const lastM = Q.map((q,i) => q ? i+1 : 0).filter(Boolean).pop(); U.mes = lastM || 1; }
    const mx = Math.max(...Q, 1);
    const doMes = doAno.filter(f => monthOf(fotoData(f)) === U.mes).sort(byDate);
    const comRec = doMes.filter(f => f.recordacao).length;
    const lim = U.mostrar ? doMes : doMes.slice(0,13);
    return `<div class="tl"><div class="tlbar">${Q.map((q,i) => `<button class="mo ${i+1===U.mes?"on":""}" data-act="mes" data-m="${i+1}">${q?`<small>${q}</small>`:""}<i style="height:${q?Math.max(10, q/mx*80):4}px"></i></button>`).join("")}</div>
      <div class="mos2">${MES3.map((m,i) => `<button class="${i+1===U.mes?"on":""}" data-act="mes" data-m="${i+1}">${m}</button>`).join("")}</div></div>
      <div class="ch" style="padding:10px 20px 0"><div><h2>${MES[U.mes-1][0].toUpperCase()+MES[U.mes-1].slice(1)} <em>${U.ano2}</em></h2><span class="muted" style="font-size:13.5px">${doMes.length} foto${doMes.length===1?"":"s"} · ${comRec} com recordação</span></div><div class="acts">${doMes.length?`<button class="btn sm" data-act="pastaMes">Criar pasta com este mês</button>`:""}</div></div>
      <div class="${U.mostrar?"scrollbox":""}">${grid(lim, "", "tempo")}</div>
      <div class="cfoot"><span>Toque num mês do gráfico para ver as fotos dele</span>${doMes.length>13?`<button class="btn sm" data-act="mostrar">${U.mostrar?"Mostrar menos":`Ver todas as ${doMes.length}`}</button>`:""}<span>${U.ano2}: <b style="color:var(--ink)">${doAno.length} fotos</b></span></div>`;
  }
  let l = all.sort(byDate);
  if (U.ftab === "fav") l = l.filter(f => f.fav);
  const q = U.fq.trim().toLowerCase();
  if (q) l = l.filter(f => ((f.legenda||"") + " " + (f.recordacao||"")).toLowerCase().includes(q));
  return `<div class="scrollbox">${grid(l, "", U.ftab === "fav" ? "fav" : "todas", U.ftab !== "fav", tamDe(U.ftab === "fav" ? "fav" : "todas"))}</div><div class="cfoot"><span>${q ? `${l.length} foto${l.length===1?"":"s"} encontrada${l.length===1?"":"s"}` : ""}</span><span>Toque na foto para ver detalhes · ${I.expand.replace("<svg",'<svg style="width:11px;height:11px;vertical-align:-1px"')} amplia</span></div>`;
}
function fotoPage(){
  if (U.pasta && S.pastas[U.pasta]) return pastaPage(S.pastas[U.pasta]);
  const tabs = [["meses","Memórias favoritas do mês"],["pastas","Pastas"],["tempo","Linha do tempo"],["todas","Todas as fotos"],["fav","♥ Favoritas"]];
  return `<header class="fh"><div class="eb">Fototeca <span class="sp">✦</span></div><h1>Minha <em>fototeca</em></h1><p class="lede">As recordações ficam guardadas atrás do <b>+</b> de cada foto.</p></header>
  <div class="fbar"><label class="search">${I.search}<input data-in="fq" placeholder="Buscar foto ou recordação" value="${esc(U.fq)}"></label>
    <button class="btn" data-act="posts">${I.note}Planejar posts</button><button class="btn" data-act="novaPasta">${I.fold}Nova pasta</button><label class="btn p">${I.plus}Adicionar fotos<input type="file" accept="image/*" multiple data-in="fotosNovas" hidden></label></div>
  <div class="top2">${bento()}${vitrola()}</div>
  <section class="card"><div class="tb"><div class="ctabs">${tabs.map(([k,t]) => `<button class="${U.ftab===k||(U.fq&&k==="todas"&&U.ftab!=="fav")?"on":""}" data-act="ftab" data-t="${k}">${t}</button>`).join("")}</div><span class="grow"></span>${U.ftab==="pastas"||U.ftab==="meses"?`<button class="round" data-act="fl">${I.l}</button><button class="round dk" data-act="fr">${I.r}</button>`:U.ftab==="tempo"?`<span class="acts"><button class="round" data-act="ano2" data-d="-1">${I.l}</button><b style="font-size:18px">${U.ano2||""}</b><button class="round dk" data-act="ano2" data-d="1">${I.r}</button></span>`:tamSeg(U.ftab === "fav" ? "fav" : "todas")}</div>
  ${tabBody()}</section>`;
}
function pastaPage(p){
  const fs = fotosDaPasta(p), cert = p.certId && S.certs[p.certId];
  const ds = fs.map(dataSua).filter(Boolean).sort();
  /* P, M e G: 8, 5 e 3 por linha (no celular 4, 3 e 2); fechada, mostra duas linhas inteiras */
  const tam = tamDe("pasta:" + p.id), LIM = (innerWidth <= 760 ? { p:8, m:6, g:4 } : { p:16, m:10, g:6 })[tam];
  const lim = U.mostrar ? fs : fs.slice(0,LIM);
  zl("pasta", fs);
  let tiles = "";
  lim.forEach(f => {
    const ehDest = dest().includes(f.id);
    tiles += `<button class="ph zxh${U.openRec===f.id&&f.recordacao?" recab":""}" data-act="foto" data-id="${f.id}"><img src="${esc(url(f.assetId))}" alt="" loading="lazy">${fzBtns(f, true)}${zxBtn(f.id, "pasta")}${ehDest?`<span class="hl5">${I.heart}Destaque</span>`:""}${f.recordacao?`<span class="memo ${U.openRec===f.id?"open":""}" data-act="rec" data-id="${f.id}">${U.openRec===f.id?I.minus:I.plus}</span>`:""}</button>`;
    if (U.openRec === f.id && f.recordacao) tiles += `<div class="phrec"><small>Recordação${dataSua(f)?" · "+br(dataSua(f)).slice(0,5):""} <button class="memo open" data-act="rec" data-id="${f.id}">${I.minus}</button></small><p>${esc(f.recordacao)}</p></div>`;
  });
  return `<div class="head"><div><div class="eb">Fototeca › Pastas <span class="sp">✦</span></div></div><div class="acts"><button class="btn" data-act="voltarPastas">${I.l}Voltar às pastas</button><button class="btn ${p.fixada?"r":""}" data-act="fixarPasta" data-id="${p.id}">${I.pin}${p.fixada?"Fixada":"Fixar"}</button><button class="btn" data-act="editarPasta">Editar pasta</button><button class="btn p" data-act="addNaPasta">${I.plus}Adicionar fotos</button></div></div>
  <section class="card phead">${fs.length?`<div class="collage">${fs.slice(0,3).map(f => `<img src="${esc(url(f.assetId))}" alt="">`).join("")}</div>`:`<div class="collage"><div class="add" style="grid-row:span 2">Pasta vazia</div></div>`}
    <div style="display:flex;flex-direction:column;gap:10px;min-width:0"><h1 style="margin:0">${esc(p.nome)}</h1><span class="muted">${fs.length} foto${fs.length===1?"":"s"}${ds.length?" · "+br(ds[0])+(ds.length>1&&ds[0]!==ds[ds.length-1]?" a "+br(ds[ds.length-1]):""):""}</span>
      ${p.recordacao?`<div class="recor"><small><span>Recordação da pasta</span></small>${esc(p.recordacao)}</div>`:`<button class="add" style="padding:14px" data-act="editarPasta">+ Escrever a recordação da pasta</button>`}</div>
    <div style="display:flex;flex-direction:column;gap:10px">${p.musica&&p.musica.nome?musRow(p.musica):`<button class="add" style="padding:14px" data-act="editarPasta">+ Música da pasta</button>`}
      ${cert?`<button class="link" style="border:0;text-align:left" data-act="abrirCertDaPasta" data-id="${cert.id}"><div class="frame" style="width:56px">${paper(cert).replace(/^<div class="frame[^"]*">/,"").replace(/<\/div>$/,"")}</div><div><small class="muted" style="font-weight:600">Ligada ao certificado</small><br><b>${esc(cert.titulo)}</b></div></button>`:""}</div></section>
  <section class="card"><div class="tb"><b>Fotos da pasta</b><span class="grow"></span>${fs.length?tamSeg("pasta:" + p.id):""}</div>
    ${fs.length?`<div class="${U.mostrar?"scrollbox":""}"><div class="pgrid" data-tam="${tam}">${tiles}</div></div>`:`<div class="empty"><b>Ainda não há fotos aqui.</b>Use “Adicionar fotos”.</div>`}
    ${fs.length>LIM?`<div class="cfoot" style="justify-content:center"><button class="btn" data-act="mostrar">${U.mostrar?"Mostrar menos":`Ver mais ${fs.length-LIM} fotos`}</button></div>`:""}</section>`;
}
/* o que a foto é: favorita, pastas e memórias do mês. Sem nada, não aparece nada */
function lbInfo(f){
  const it = [];
  if (f.fav) it.push(`<span class="lbc fav">${I.heart}Favorita</span>`);
  pastasDaFoto(f).forEach(p => it.push(`<button class="lbc" data-act="lbIrPasta" data-id="${p.id}" title="Abrir a pasta">${I.fold}${esc(p.nome)}</button>`));
  mesesDaFoto(f).forEach(ym => it.push(`<span class="lbc mes"><i>✦</i>Memórias de ${nomeMes(ym).toLowerCase()} de ${ym.slice(0,4)}</span>`));
  return it.length ? `<div class="lbinfo"><small>Está em</small><div class="lbcs">${it.join("")}</div></div>` : "";
}
/* a ordem da foto aberta: a pasta, as favoritas ou todas, conforme de onde ela veio */
function lbCtx(id){
  if (U.pasta && S.pastas[U.pasta]) return fotosDaPasta(S.pastas[U.pasta]);
  const todas = fotos().sort(byDate);
  if (U.ftab === "fav") { const fv = todas.filter(f => f.fav); if (fv.some(f => f.id === id)) return fv; }
  return todas;
}
/* ---------- tela cheia: setas do teclado e setinhas que aparecem quando o mouse chega perto ---------- */
const FS = { on:false, l:[], i:0, t:0, cheia:false, z:1, tx:0, ty:0, pt:new Map(), g:null };
const FS_ZMAX = 6;
function fsAbrir(){
  const l = lbCtx(U.foto), i = l.findIndex(x => x.id === U.foto); if (i < 0) return;
  FS.on = true; FS.l = l.map(f => f.id); FS.i = i; FS.cheia = false; FS.z = 1; FS.tx = 0; FS.ty = 0; FS.pt.clear(); FS.g = null;
  const w = document.createElement("div"); w.id = "cf-fs"; w.className = "cf-root cf-fsw"; document.body.appendChild(w);
  w.addEventListener("mousemove", fsMexeu); w.addEventListener("mouseleave", () => fsQuieto(0));
  /* zoom: roda do mouse ou pinça do trackpad, sempre em direção ao ponto do cursor */
  w.addEventListener("wheel", ev => {
    if (!ev.target.closest || ev.target.closest(".cf-fszb")) return;
    ev.preventDefault(); fsMexeu(ev);
    const k = Math.exp(-ev.deltaY * (ev.ctrlKey ? .012 : .0018));
    fsZoom(FS.z * k, ev.clientX, ev.clientY, false);
  }, { passive:false });
  w.addEventListener("dblclick", ev => { if (ev.target.closest && ev.target.closest("button")) return; fsZoom(FS.z > 1.05 ? 1 : 2.5, ev.clientX, ev.clientY, true); });
  /* dedos e mouse: arrastar a foto ampliada, pinça no celular, deslizar para passar quando não há zoom */
  w.addEventListener("dragstart", ev => ev.preventDefault());
  w.addEventListener("pointerdown", ev => {
    if (ev.pointerType !== "mouse") FS.toque = Date.now();
    if (ev.target.closest && ev.target.closest("button")) { if (ev.pointerType !== "mouse") fsMexeu(); return; }
    w.setPointerCapture && w.setPointerCapture(ev.pointerId);
    FS.pt.set(ev.pointerId, { x:ev.clientX, y:ev.clientY });
    FS.g = { x0:ev.clientX, y0:ev.clientY, tx:FS.tx, ty:FS.ty, z:FS.z, d:fsDist(), m:fsMeio(), multi:FS.pt.size > 1 };
    if (FS.z > 1) w.classList.add("cf-arr");
  });
  w.addEventListener("pointermove", ev => {
    if (!FS.pt.has(ev.pointerId) || !FS.g) return;
    FS.pt.set(ev.pointerId, { x:ev.clientX, y:ev.clientY });
    if (FS.pt.size > 1) {
      if (!FS.g.multi) FS.g = { x0:0, y0:0, tx:FS.tx, ty:FS.ty, z:FS.z, d:fsDist(), m:fsMeio(), multi:true };
      const m = fsMeio(); FS.tx = FS.g.tx + (m.x - FS.g.m.x); FS.ty = FS.g.ty + (m.y - FS.g.m.y);
      fsZoom(FS.g.z * fsDist() / (FS.g.d || 1), m.x, m.y, false, true);
    } else if (FS.z > 1 && !FS.g.multi) {
      FS.tx = FS.g.tx + ev.clientX - FS.g.x0; FS.ty = FS.g.ty + ev.clientY - FS.g.y0; fsAplicar();
    }
  });
  const solta = ev => {
    if (!FS.pt.has(ev.pointerId)) return;
    FS.pt.delete(ev.pointerId); w.classList.remove("cf-arr");
    const g = FS.g; if (!FS.pt.size) FS.g = null;
    /* celular: um toque mostra as setas, o X e o zoom; somem sozinhos depois de 2 segundos */
    if (g && !g.multi && ev.pointerType !== "mouse" && Math.hypot(ev.clientX - g.x0, ev.clientY - g.y0) < 10) { fsMexeu(); w.classList.add("cf-vl", "cf-vr"); }
    if (g && !g.multi && FS.z <= 1.01 && ev.pointerType !== "mouse") { const dx = ev.clientX - g.x0; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(ev.clientY - g.y0)) fsIr(dx < 0 ? 1 : -1); }
  };
  w.addEventListener("pointerup", solta); w.addEventListener("pointercancel", solta);
  document.addEventListener("keydown", fsTecla, true);
  fsDraw(); fsMexeu(); if (matchMedia("(hover:none)").matches) w.classList.add("cf-vl", "cf-vr");
  try { if (w.requestFullscreen && !document.fullscreenElement) w.requestFullscreen().then(() => { FS.cheia = true; }).catch(() => {}); } catch (e) {}
}
function fsFechar(){
  if (!FS.on) return; FS.on = false; clearTimeout(FS.t);
  document.removeEventListener("keydown", fsTecla, true);
  const w = document.getElementById("cf-fs");
  if (document.fullscreenElement && document.fullscreenElement === w) document.exitFullscreen().catch(() => {});
  if (w) w.remove();
  const id = FS.l[FS.i]; if (id && S.fotos[id]) { U.foto = id; render(); }
}
document.addEventListener("fullscreenchange", () => { if (FS.on && FS.cheia && !document.fullscreenElement) fsFechar(); });
function fsTecla(ev){
  if (!FS.on) return;
  if (ev.key === "Escape") { ev.preventDefault(); ev.stopImmediatePropagation(); fsFechar(); }
  else if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") { ev.preventDefault(); ev.stopImmediatePropagation(); fsIr(ev.key === "ArrowRight" ? 1 : -1); }
  else if (ev.key === "+" || ev.key === "=") { ev.preventDefault(); ev.stopImmediatePropagation(); fsZoom(FS.z * 1.5, null, null, true); }
  else if (ev.key === "-" || ev.key === "_") { ev.preventDefault(); ev.stopImmediatePropagation(); fsZoom(FS.z / 1.5, null, null, true); }
  else if (ev.key === "0") { ev.preventDefault(); ev.stopImmediatePropagation(); fsZoom(1, null, null, true); }
}
function fsIr(d){ const n = FS.i + d; if (n < 0 || n >= FS.l.length) return; FS.i = n; FS.z = 1; FS.tx = 0; FS.ty = 0; fsDraw(); }
const fsDist = () => { const p = [...FS.pt.values()]; return p.length > 1 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0; };
const fsMeio = () => { const p = [...FS.pt.values()]; return p.length > 1 ? { x:(p[0].x + p[1].x) / 2, y:(p[0].y + p[1].y) / 2 } : { x:innerWidth / 2, y:innerHeight / 2 }; };
/* aproxima mantendo parado o ponto (px, py) da tela */
function fsZoom(z, px, py, suave, semAncora){
  const z1 = FS.z, z2 = Math.max(1, Math.min(FS_ZMAX, z));
  if (px == null) { px = innerWidth / 2; py = innerHeight / 2; }
  if (!semAncora) { const cx = innerWidth / 2, cy = innerHeight / 2; FS.tx = (px - cx) - (px - cx - FS.tx) * (z2 / z1); FS.ty = (py - cy) - (py - cy - FS.ty) * (z2 / z1); }
  FS.z = z2; fsAplicar(suave);
}
/* a foto ampliada nunca sai da tela: só anda até a borda dela encostar na borda da tela */
function fsAplicar(suave){
  const w = document.getElementById("cf-fs"), im = w && w.querySelector(".cf-fsimg"); if (!im) return;
  if (FS.z <= 1) { FS.z = 1; FS.tx = 0; FS.ty = 0; }
  const mx = Math.max(0, (im.offsetWidth * FS.z - innerWidth) / 2), my = Math.max(0, (im.offsetHeight * FS.z - innerHeight) / 2);
  FS.tx = Math.max(-mx, Math.min(mx, FS.tx)); FS.ty = Math.max(-my, Math.min(my, FS.ty));
  im.classList.toggle("cf-suave", !!suave);
  im.style.transform = FS.z === 1 ? "" : `translate(${Math.round(FS.tx)}px, ${Math.round(FS.ty)}px) scale(${FS.z.toFixed(3)})`;
  w.classList.toggle("cf-zoom", FS.z > 1);
  const v = w.querySelector(".cf-fszv"); if (v) v.textContent = Math.round(FS.z * 100) + "%";
  const mn = w.querySelector('[data-act="fsMenos"]'), ma = w.querySelector('[data-act="fsMais"]');
  if (mn) mn.disabled = FS.z <= 1; if (ma) ma.disabled = FS.z >= FS_ZMAX;
}
/* as setas e o X aparecem quando o mouse se mexe e somem sozinhos; cada seta só perto do seu lado */
function fsMexeu(ev){
  const w = document.getElementById("cf-fs"); if (!w) return;
  w.classList.add("cf-mov");
  const toque = Date.now() - (FS.toque || 0) < 900;
  if (ev && !toque) { const perto = Math.max(140, innerWidth * .12); w.classList.toggle("cf-vl", ev.clientX < perto); w.classList.toggle("cf-vr", ev.clientX > innerWidth - perto); }
  const sobre = !toque && ev && ev.target && ev.target.closest && ev.target.closest(".cf-fsa, .cf-fsx, .cf-fszb");
  clearTimeout(FS.t); if (!sobre) FS.t = setTimeout(() => fsQuieto(), 2000);
}
function fsQuieto(){ const w = document.getElementById("cf-fs"); if (w) w.classList.remove("cf-mov", "cf-vl", "cf-vr"); }
function fsDraw(){
  const w = document.getElementById("cf-fs"); if (!w) return;
  const id = FS.l[FS.i], f = S.fotos[id]; if (!f) return fsFechar();
  const n = FS.l.length;
  w.innerHTML = PX(`<div class="fs">
    <img class="fsimg" src="${esc(url(f.assetId))}" alt="" draggable="false">
    ${FS.i > 0 ? `<button class="fsa l" data-act="fsAnt" title="Anterior (seta para a esquerda)" aria-label="Foto anterior">${I.l}</button>` : ""}
    ${FS.i < n - 1 ? `<button class="fsa r" data-act="fsProx" title="Próxima (seta para a direita)" aria-label="Próxima foto">${I.r}</button>` : ""}
    <button class="fsx" data-act="fsFechar" title="Sair da tela cheia (Esc)" aria-label="Sair da tela cheia">${I.x}</button>
    <div class="fszb" role="group" aria-label="Zoom"><button data-act="fsMenos" title="Afastar (tecla −)" aria-label="Afastar">${I.minus}</button><button class="fszv" data-act="fsZ100" title="Voltar ao tamanho da tela (tecla 0)">100%</button><button data-act="fsMais" title="Aproximar (tecla +)" aria-label="Aproximar">${I.plus}</button></div>
  </div>`);
  const im = w.querySelector(".cf-fsimg"); if (im.complete) fsAplicar(); else im.onload = () => fsAplicar();
  [FS.i - 1, FS.i + 1].forEach(k => { const o = S.fotos[FS.l[k]]; if (o) { const im = new Image(); im.src = url(o.assetId); } });
}
function lightbox(){
  const f = U.foto && S.fotos[U.foto]; if (!f) return "";
  const ctx = lbCtx(f.id);
  const i = ctx.findIndex(x => x.id === f.id);
  const ds = dest(), noDest = ds.includes(f.id);
  const ligados = certs().filter(c => (c.fotos||[]).includes(f.id));
  const near = ctx.slice(Math.max(0,i-4), i+5);
  return `<div class="lb"><div class="lbimg"><button class="lbfs" data-act="lbTela" title="Ver em tela cheia (tecla F)">${I.full}<span>Tela cheia</span></button><div class="lbph">${i>0?`<button class="round" style="left:24px" data-act="lbp">${I.l}</button>`:""}<img src="${esc(url(f.assetId))}" alt="">${i<ctx.length-1?`<button class="round" style="right:24px" data-act="lbn">${I.r}</button>`:""}</div>
    <div class="strip">${near.map(x => `<button data-act="foto" data-id="${x.id}"><img class="${x.id===f.id?"on":""}" src="${esc(url(x.assetId))}" alt=""></button>`).join("")}</div></div>
    <aside class="lbside"><div class="ch"><div class="eb">Detalhes da foto <span class="sp">✦</span></div><button class="round" data-act="fecharFoto">${I.x}</button></div>
      ${lbInfo(f)}
      <label class="field"><span>Legenda</span><input class="inp" data-lb="legenda" value="${esc(f.legenda||"")}" placeholder="Uma legenda curta"></label>
      <label class="field"><span>Recordação (fica escondida atrás do +)</span><textarea class="inp" data-lb="recordacao" placeholder="O que você quer lembrar desta foto?">${esc(f.recordacao||"")}</textarea></label>
      <button class="lrow" data-act="toggleDest" style="text-align:left"><span class="lbr"><i class="lbst">✦</i>${noDest?"Está nos destaques":"Colocar nos destaques"}</span><b style="color:var(--vinho)">${noDest?(ds.indexOf(f.id)+1)+" de "+DEST_MAX:ds.length+" de "+DEST_MAX}</b></button>
      <button class="lrow" data-act="toggleFav" style="text-align:left"><span class="lbr">${f.fav?I.heart:I.heartO}${f.fav?"Tirar das favoritas":"Marcar como favorita"}</span></button>
      <label class="lrow"><span>Pasta</span><select class="sel" data-lb="pasta"><option value="">Sem pasta</option>${pastas().map(p => `<option value="${p.id}" ${f.pasta===p.id?"selected":""}>${esc(p.nome)}</option>`).join("")}</select></label>
      <label class="lrow"><span>Data da foto</span><input class="inp" type="date" data-lb="data" value="${esc(dataSua(f))}" style="width:auto;padding:4px 8px"></label>
      ${ligados.map(c => `<button class="link" style="border:0;text-align:left" data-act="abrirCertDaPasta" data-id="${c.id}"><span>${I.award.replace("<svg",'<svg style="width:18px;height:18px"')}</span><div><small class="muted" style="font-weight:600">Também aparece em</small><br><b>${esc(c.titulo)}</b></div></button>`).join("")}
      ${certs().length?`<label class="lrow"><span>Ligar a um certificado</span><select class="sel" data-lb="cert"><option value="">Escolher…</option>${certs().filter(c => !(c.fotos||[]).includes(f.id)).map(c => `<option value="${c.id}">${esc(c.titulo)}</option>`).join("")}</select></label>`:""}
      <div class="acts" style="margin-top:auto"><button class="btn sm p" data-act="salvarFoto">Guardar mudanças</button><a class="btn sm" href="${esc(url(f.assetId))}" download>${I.dl}Baixar</a><button class="btn sm g" style="color:#B3261E" data-act="excluirFoto">${I.trash}Excluir</button></div></aside></div>`;
}

/* ---------- início ---------- */
/* "Minha fototeca": sorteio do dia. A semente é a data local, então a seleção
   fica a mesma o dia todo e troca sozinha à meia-noite. */
const HOME_N = 9;
function seedOf(str){ let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
function sorteioDoDia(){
  const lista = fotos().slice().sort((a, b) => String(a.id).localeCompare(String(b.id)));
  const rnd = seedOf("fototeca:" + today());
  for (let i = lista.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = lista[i]; lista[i] = lista[j]; lista[j] = t; }
  return lista.slice(0, HOME_N);
}
function homeCard(){
  const todas = fotos(), sel = sorteioDoDia(), t = trilha().find(m => m && m.nome), pin = certs().filter(c => c.fixado).sort((a,b) => String(b.data||"").localeCompare(String(a.data||"")))[0];
  if (!sel.length && !pin) return "";
  zl("home", sel);
  return `<div class="home hwide">${sel.length?`<section class="card mural hfoto"><div class="ch pad hhead"><div><div class="eb">Sorteio do dia <span class="sp">✦</span></div><h2>Minha <em>fototeca</em></h2><div class="hsub">${sel.length} de ${todas.length} fotos · outra seleção à meia-noite</div></div><a class="btn sm" href="#fototeca">Ver fototeca</a></div>
      <div class="hgrid">${sel.map((f, i) => `<button class="ht zxh${i === 0 ? " big" : ""}" data-act="homeFoto" data-id="${esc(f.id)}" title="${esc(f.legenda || "Abrir na Fototeca")}"><img src="${esc(url(f.assetId))}" alt="${esc(f.legenda || "")}" loading="lazy">${zxBtn(f.id, "home")}</button>`).join("")}</div>
      ${t?`<div class="hvin"><div class="vin">${capaMini(t)}<div><b>${esc(t.nome)}</b><span>${esc(t.artista||"")}</span></div></div></div>`:""}</section>`:""}
    ${pin?`<section class="card"><div class="hcert">${paper(pin)}<div style="min-width:0"><div class="eb">Conquista da vitrine</div><h3 style="font-size:16px;margin:2px 0 6px">${esc(pin.titulo)}</h3><div class="acts" style="gap:6px">${tagCat(pin)}${tagPuc(pin)}</div><a class="btn sm" style="margin-top:10px" href="#certificados">Ver certificados</a></div></div></section>`:""}</div>`;
}

/* ---------- montagem na página ---------- */
let root = { cert:null, foto:null, home:null };
function mount(){
  const main = $("main"); if (!main) return false;
  if (!$("#cf-view-cert")) {
    const a = document.createElement("div"); a.className = "page"; a.id = "cf-view-cert"; a.hidden = true;
    a.innerHTML = '<div class="cf-root" data-cf="cert"></div>'; main.appendChild(a);
    const b = document.createElement("div"); b.className = "page"; b.id = "cf-view-foto"; b.hidden = true;
    b.innerHTML = '<div class="cf-root" data-cf="foto"></div>'; main.appendChild(b);
  }
  root.cert = $('[data-cf="cert"]'); root.foto = $('[data-cf="foto"]');
  const nav = $("#nav");
  if (nav && !nav.querySelector('a[data-page="certificados"]')) {
    const ref = nav.querySelector('a.sub[data-parent="pessoal"][data-page="cursos"]') || nav.querySelector('a.sub[data-parent="pessoal"]');
    const a = document.createElement("a");
    a.className = "sub"; a.setAttribute("data-parent", "pessoal"); a.setAttribute("data-page", "certificados"); a.href = "#certificados";
    a.innerHTML = I.award + "<span>Certificados</span>";
    if (ref) { if (ref.hidden) a.hidden = true; ref.after(a); } else nav.appendChild(a);
  }
  try { if (typeof PAGES === "object" && PAGES) PAGES.certificados = "Certificados"; } catch (e) {}
  const ini = $("#view-inicio");
  if (ini && !$("#cf-home")) {
    const h = document.createElement("div"); h.id = "cf-home"; h.className = "cf-root"; h.style.gap = "0";
    const anchor = $("#muHome", ini) || ini.children[2] || null;
    ini.insertBefore(h, anchor);
  }
  root.home = $("#cf-home");
  return true;
}
const MY = { certificados:"cf-view-cert", fototeca:"cf-view-foto" };
function pageFromHash(){ return (location.hash || "").replace(/^#\/?/, "").split(/[\/?&]/)[0]; }
function route(){
  mount();
  const h = pageFromHash();
  $("#cf-view-cert").hidden = true; $("#cf-view-foto").hidden = true;
  if (h !== "fototeca") U.velha = null;
  if (h === "fototeca" && U.velha) { abrirVelha(); return; }
  const bar = $("#cf-velha-bar"); if (bar) bar.parentNode.removeChild(bar);
  if (!MY[h]) return;
  $$("main > .page").forEach(p => { if (p.id !== MY[h]) p.hidden = true; });
  $("#" + MY[h]).hidden = false;
  $$("#nav a[data-page]").forEach(a => { if (a.dataset.page === h) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  if (h === "fototeca" && U.pasta && !S.pastas[U.pasta]) U.pasta = null;
  render();
}
function abrirVelha(){
  const v = $("#view-fototeca"); if (!v) { U.velha = null; toast("Não achei o planejamento de posts"); return; }
  $$("main > .page").forEach(p => { if (p !== v) p.hidden = true; });
  v.hidden = false;
  if (!$("#cf-velha-bar")) v.insertAdjacentHTML("afterbegin", PX(`<div id="cf-velha-bar" class="root" data-cf><div class="velha"><button class="btn" data-act="voltarNova">${I.l}Voltar para a Fototeca</button><span>Planejamento de posts e ideias. Tudo o que você já tinha continua aqui.</span></div></div>`));
  const t = v.querySelector('[data-ft="' + U.velha + '"]'); if (t) t.click();
  window.scrollTo(0, 0);
}
let raf = 0;
/* texto que não cabe: corta numa palavra inteira (nunca no meio) e põe reticências */
const MIUDA = /^(de|da|do|das|dos|e|em|no|na|para|a|o|-|–|—|·)$/i;
function caber(sc){
  /* travessão/hífen de separação nunca começa linha: fica preso à palavra de antes */
  sc.querySelectorAll(".cf-kvtt b, .cf-kcb h3, .cf-kvinfo h2, .cf-kx h2").forEach(el => { if (/ [-–—] /.test(el.textContent)) el.textContent = el.textContent.replace(/ ([-–—]) /g, "\u00a0$1 "); });
  sc.querySelectorAll(".cf-kvtt b, .cf-kcb h3, .cf-kcb p, .cf-kvinfo h2, .cf-kvinfo .cf-emi").forEach(el => {
    const cheio = () => el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
    if (!el.clientHeight || !cheio()) return;
    const todo = el.textContent.trim(); let w = todo.split(/\s+/);
    while (w.length > 1) {
      w.pop(); while (w.length > 1 && MIUDA.test(w[w.length - 1])) w.pop();
      el.textContent = w.join(" ").replace(/[\s,;:.\-–—]+$/, "") + "…";
      if (!cheio()) break;
    }
    if (!el.title) el.title = todo;
  });
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => render());
function render(){ cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
function draw(){
  if (!root.cert) return;
  const h = pageFromHash();
  // guarda o que estava sendo digitado
  const act = document.activeElement, key = act && act.dataset && act.dataset.in, pos = key && act.selectionStart;
  if (h === "certificados") {
    const sc = $("[data-rail]", root.cert); const sl = sc ? sc.scrollLeft : 0;
    const pk = $(".cf-pick", root.cert), pkt = pk ? pk.scrollTop : 0;
    root.cert.innerHTML = PX(certPage() + (U.cert ? drawer() : "") + (U.up ? uploadModal() : "") + picker());
    if (U.cert) { const c = S.certs[U.cert], im = root.cert.querySelector(".cf-kximg img");
      if (c && c.arquivo && !(c.arquivo.cw && c.arquivo.ch) && im) {
        const fix = () => { if (!im.naturalWidth) return; c.arquivo.cw = im.naturalWidth; c.arquivo.ch = im.naturalHeight;
          const kx = root.cert.querySelector(".cf-kx"); if (kx) kx.style.setProperty("--ar", (c.arquivo.cw / c.arquivo.ch).toFixed(4));
          Promise.resolve(put("certificados", c.id, { arquivo: Object.assign({}, c.arquivo) })).catch(() => {}); };
        if (im.complete) fix(); else im.addEventListener("load", fix, { once:true }); } }
    if (U.cert && U.addMem) { const t = root.cert.querySelector(".cf-kxb textarea"); if (t && document.activeElement !== t) t.focus(); }
    const pk2 = $(".cf-pick", root.cert); if (pk2 && pkt && !U.rolarZero) pk2.scrollTop = pkt; U.rolarZero = false;
    const sc2 = $("[data-rail]", root.cert); if (sc2) sc2.scrollLeft = sl;
    caber(root.cert);
  } else if (h === "fototeca") {
    const fr = $("[data-frail]", root.foto); const fl = fr ? fr.scrollLeft : 0;
    const box = sel => { const n = $(sel, root.foto); return n ? n.scrollTop : 0; }, pk = box(".cf-pick"), al = box(".cf-alcorpo"), af = box(".cf-alfotos"), sd = box(".cf-alside"), sb = box(".cf-scrollbox");
    root.foto.innerHTML = PX(fotoPage() + mesAlbum() + lightbox() + picker() + pastaModal());
    const fr2 = $("[data-frail]", root.foto); if (fr2) fr2.scrollLeft = fl;
    const volta = (sel, v) => { const n = $(sel, root.foto); if (n && v) n.scrollTop = v; };
    if (!U.rolarZero) volta(".cf-pick", pk); if (!U.albumZero) { volta(".cf-alcorpo", al); volta(".cf-alfotos", af); volta(".cf-alside", sd); } U.albumZero = false; volta(".cf-scrollbox", sb); U.rolarZero = false;
    const ag = $(".cf-alg", root.foto), afo = $(".cf-alfotos", root.foto);
    if (ag && afo && innerWidth > 760) { const cs = getComputedStyle(afo), w = afo.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), h = afo.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      if (Math.abs(w - (U.algW || 0)) > 2 || Math.abs(h - (U.algH || 0)) > 2) { U.algW = w; U.algH = h; render(); } }
    else if (ag && Math.abs(ag.clientWidth - (U.algW || 0)) > 2) { U.algW = ag.clientWidth; render(); }
  }
  if (root.home) root.home.innerHTML = PX(homeCard());
  const amk = act && act.dataset && act.dataset.am;
  if (amk) { const n = document.querySelector(`[data-am="${amk}"]`); if (n) { n.focus(); try { n.setSelectionRange(n.value.length, n.value.length); } catch (e) {} } }
  if (key && (key === "q" || key === "fq" || key === "mtxt" || key === "mpal")) { const n = document.querySelector(`[data-in="${key}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } }
}

/* ---------- envio de arquivos ---------- */
function shrink(file, max=2000){
  return new Promise(res => {
    if (!/^image\//.test(file.type) || file.size < 900*1024) return res(file);
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement("canvas"); cv.width = Math.round(img.width*k); cv.height = Math.round(img.height*k);
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u);
      cv.toBlob(b => res(b || file), "image/jpeg", 0.86);
    };
    img.onerror = () => { URL.revokeObjectURL(u); res(file); };
    img.src = u;
  });
}
/* guarda o arquivo do certificado na pasta do Drive (precisa da permissão de escrita do Google no site) */
const DRIVE_PASTA_ID = "1NvoHvQfdaaGlbhQRAzOKCA3OHbRhKsxy";
async function salvarNoDrive(c){
  if (!c || !c.arquivo || U.driveBusy) return;
  U.driveBusy = true; render();
  try {
    if (!MCP) MCP = await window.claude.use("mcp");
    const r = await MCP.callTool("Google Drive", "upload_file", { assetId:c.arquivo.id, nome:c.arquivo.nome || (c.titulo + ".pdf"), pasta:DRIVE_PASTA_ID });
    if (r && r.error) throw new Error(r.error.message || "erro");
    const p = r && (r.payload || r); const fid = p && (p.id || p.fileId);
    if (!fid) throw new Error("sem id");
    c.driveId = fid; await put("certificados", c.id, { driveId:fid }); toast("Guardado na pasta do Drive");
  } catch (e) { toast("Não consegui enviar ao Drive agora"); }
  U.driveBusy = false; render();
}
/* PDF do certificado -> imagem da 1ª página (pdf.js no navegador; o PDF original continua guardado) */
let pdfLib = null;
function carregarPdfJs(){
  if (pdfLib) return pdfLib;
  const base = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/";
  const tag = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => no(new Error("pdfjs")); document.head.appendChild(s); });
  pdfLib = tag(base + "pdf.min.js").then(() => {
    const lib = window.pdfjsLib;
    try { lib.GlobalWorkerOptions.workerPort = new Worker(URL.createObjectURL(new Blob([`importScripts("${base}pdf.worker.min.js")`], { type:"text/javascript" }))); }
    catch (e) { return tag(base + "pdf.worker.min.js").then(() => lib); }
    return lib;
  }).catch(e => { pdfLib = null; throw e; });
  return pdfLib;
}
async function abrirPdf(lib, dados){
  const tarefa = lib.getDocument({ data:dados.slice(), isEvalSupported:false });
  const limite = new Promise((_, no) => setTimeout(() => no(new Error("tempo")), 15000));
  try { return await Promise.race([tarefa.promise, limite]); }
  catch (e) {
    try { tarefa.destroy(); } catch (x) {}
    if (lib.GlobalWorkerOptions.workerPort === null && window.pdfjsWorker) throw e;
    /* plano B: sem worker separado (o pdf.js roda na própria página) */
    lib.GlobalWorkerOptions.workerPort = null;
    if (!window.pdfjsWorker) await new Promise((ok, no) => { const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js"; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    return await lib.getDocument({ data:dados.slice(), isEvalSupported:false }).promise;
  }
}
async function capaDoPdf(file){
  try {
    const lib = await carregarPdfJs();
    const doc = await abrirPdf(lib, new Uint8Array(await file.arrayBuffer()));
    const pg = await doc.getPage(1), v1 = pg.getViewport({ scale:1 });
    const k = Math.min(4, 2000 / Math.max(v1.width, v1.height)), vp = pg.getViewport({ scale:k });
    const cv = document.createElement("canvas"); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
    const cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height);
    await pg.render({ canvasContext:cx, viewport:vp }).promise;
    doc.destroy();
    let q = 0.88, b = null;
    do { b = await new Promise(r => cv.toBlob(r, "image/jpeg", q)); q -= 0.12; } while (b && b.size > 3.5*1024*1024 && q > 0.4);
    if (!b) return null;
    const r = await AS.upload(b);
    return { capa:r.id, cw:cv.width, ch:cv.height };
  } catch (e) { console.warn("capa do PDF", e); return null; }
}
/* data real da foto: lê o EXIF (DateTimeOriginal) do arquivo original, antes de encolher */
async function dataDaFotoExif(file){
  try {
    if (!/jpe?g/i.test(file.type) && !/\.jpe?g$/i.test(file.name || "")) return "";
    const b = new DataView(await file.slice(0, 256 * 1024).arrayBuffer());
    if (b.getUint16(0) !== 0xFFD8) return "";
    let o = 2;
    while (o + 4 < b.byteLength) {
      const mk = b.getUint16(o), len = b.getUint16(o + 2);
      if (mk === 0xFFE1 && b.getUint32(o + 4) === 0x45786966) {
        const t = o + 10, le = b.getUint16(t) === 0x4949;
        const u16 = x => b.getUint16(x, le), u32 = x => b.getUint32(x, le);
        const ler = (ifd, tags) => { const out = {}; if (t + ifd + 2 > b.byteLength) return out; const n = u16(t + ifd);
          for (let i = 0; i < n; i++) { const e = t + ifd + 2 + i * 12; if (e + 12 > b.byteLength) break; const tag = u16(e);
            if (tags.includes(tag)) { const tipo = u16(e + 2), cnt = u32(e + 4);
              if (tipo === 2) { const at = cnt > 4 ? t + u32(e + 8) : e + 8; let str = ""; for (let k = 0; k < cnt - 1 && at + k < b.byteLength; k++) str += String.fromCharCode(b.getUint8(at + k)); out[tag] = str; }
              else out[tag] = u32(e + 8); } }
          return out; };
        const ifd0 = ler(u32(t + 4), [0x8769, 0x0132]);
        const ex = ifd0[0x8769] ? ler(ifd0[0x8769], [0x9003, 0x9004]) : {};
        const v = ex[0x9003] || ex[0x9004] || ifd0[0x0132] || "";
        const m = /^(\d{4}):(\d{2}):(\d{2})/.exec(v);
        return m && m[1] !== "0000" ? `${m[1]}-${m[2]}-${m[3]}` : "";
      }
      if ((mk & 0xFF00) !== 0xFF00) break;
      o += 2 + len;
    }
  } catch (e) {}
  return "";
}
async function enviarFotos(files, pastaId){
  const list = Array.from(files || []); if (!list.length) return [];
  toast(`Enviando ${list.length} foto${list.length>1?"s":""}…`);
  const ids = [];
  for (const file of list) {
    try {
      const blob = await shrink(file);
      const r = await AS.upload(blob);
      const id = uid();
      const ex = await dataDaFotoExif(file);
      const d = file.lastModified ? new Date(file.lastModified) : new Date();
      const doc = { assetId:r.id, criada:Date.now(), data:ex || d.toISOString().slice(0,10), legenda:"" };
      if (pastaId) doc.pasta = pastaId;
      await put("fotos", id, doc, false); S.fotos[id] = Object.assign({ id }, doc); ids.push(id);
    } catch (e) { toast("Não consegui enviar " + file.name + (e && e.code === "too_large" ? " (grande demais)" : "")); }
  }
  if (ids.length) toast(`${ids.length} foto${ids.length>1?"s guardadas":" guardada"}`);
  render(); return ids;
}

/* ---------- ações ---------- */
function openPicker(o){ U.modal = Object.assign({ kind:"pick", sel:[] }, o); render(); }
async function onAct(act, el, ev){
  const id = el.dataset.id;
  switch (act) {
    /* certificados */
    case "abrir": U.cert = id; U.edit = false; U.addMem = null; U.memMenu = false; U.kxZoom = false; U.kxMem = false; break;
    case "fecharCert": U.cert = null; U.edit = false; U.addMem = null; U.memMenu = false; U.kxZoom = false; U.kxMem = false; break;
    case "kxMem": U.kxMem = !U.kxMem; U.addMem = null; U.memMenu = false; break;
    case "memMenu": U.memMenu = !U.memMenu; U.addMem = null; break;
    case "kxZoom": U.kxZoom = true; break;
    case "kxZoomX": U.kxZoom = false; break;
    case "comp": { const c = S.certs[U.cert]; c.complementar = !c.complementar; await put("certificados", c.id, { complementar:c.complementar }); break; }
    case "sol": { const c = S.certs[U.cert]; c.sol = el.dataset.v; await put("certificados", c.id, { sol:c.sol }); break; }
    case "driveUp": { await salvarNoDrive(S.certs[U.cert]); break; }
    case "fixar": { ev.stopPropagation(); const c = S.certs[id]; if (!c) return; c.fixado = !c.fixado; await put("certificados", id, { fixado:c.fixado }); toast(c.fixado ? "Fixado nos destaques" : "Saiu dos destaques"); break; }
    case "vit": U.vit = Number(el.dataset.i); break;
    case "vitp": case "vitn": { const n = certs().filter(c => c.fixado).length; U.vit = (U.vit + (act==="vitn"?1:-1) + n) % n; break; }
    case "cat": U.cat = el.dataset.cat; break;
    case "puc": U.puc = !U.puc; break;
    case "ano": U.ano = String(U.ano) === el.dataset.ano ? "all" : el.dataset.ano; break;
    case "rl": case "rr": { const r = $("[data-rail]", root.cert); if (r) r.scrollBy({ left: act==="rr"?520:-520, behavior:"smooth" }); return; }
    case "curriculo": {
      const l = certs().sort((a,b) => String(b.data||"").localeCompare(String(a.data||"")));
      const txt = CK.map(k => { const g = l.filter(c => c.cat === k); return g.length ? CAT[k].n.toUpperCase() + "\n" + g.map(c => `• ${c.titulo} · ${c.emissor||""}${c.data?" ("+br(c.data)+")":""}${c.horas?" · "+c.horas+"h":""}`).join("\n") : ""; }).filter(Boolean).join("\n\n");
      try { await navigator.clipboard.writeText(txt); toast("Lista copiada. É só colar no currículo."); }
      catch (e) { const t = document.createElement("textarea"); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); toast("Lista copiada."); } catch (x) { toast("Não consegui copiar."); } t.remove(); }
      return;
    }
    case "subir": U.up = { step:1, d:{ cat:"ev", puc:false, fixado:false } }; break;
    case "fecharUp": U.up = null; break;
    case "upVoltar": U.up.step--; break;
    case "upSeguir": {
      if (U.up.step === 2) { const box = $("[data-upbox]", root.cert); Object.assign(U.up.d, readForm(box, {})); if (!U.up.d.titulo) { toast("Dê um nome ao certificado"); return; }
        if (/puc|pontif[ií]cia universidade cat[oó]lica de goi/i.test(U.up.d.emissor || "") && !U.up.d.puc) { U.up.d.puc = true; U.up.autoPuc = true; } }
      U.up.step++; break;
    }
    case "fcat": { if (U.up) U.up.d.cat = el.dataset.cat; else if (U.edit) { $$('[data-act="fcat"]', root.cert).forEach(b => b.classList.toggle("cf-on", b === el)); U.editCat = el.dataset.cat; return; } break; }
    case "fpuc": { if (U.up) { U.up.d.puc = !U.up.d.puc; U.up.autoPuc = false; } else if (U.edit) { const s = $(".cf-sw", el); s.classList.toggle("cf-on"); U.editPuc = s.classList.contains("cf-on"); return; } break; }
    case "ffix": U.up.d.fixado = !U.up.d.fixado; break;
    case "upSalvar": {
      const d = U.up.d, nid = uid();
      const doc = { titulo:d.titulo, emissor:d.emissor||"", data:d.data||"", horas:Number(d.horas)||0, tipoDoc:d.tipoDoc||"", cat:d.cat, puc:!!d.puc, fixado:!!d.fixado, arquivo:d.arquivo||null, fotos:[], notas:[], musicas:[], criado:Date.now() };
      if (U.up.pasta) { doc.fotos = fotos().filter(f => f.pasta === U.up.pasta).map(f => f.id); await put("ftpastas", U.up.pasta, { certId:nid }); }
      await put("certificados", nid, doc, false); S.certs[nid] = Object.assign({ id:nid }, doc);
      U.up = null; U.cert = nid; toast("Certificado guardado"); break;
    }
    case "editar": U.edit = true; U.editCat = null; U.editPuc = null; break;
    case "cancelEdit": U.edit = false; break;
    case "salvarEdit": {
      const c = S.certs[U.cert]; const box = $(".cf-db", root.cert); const o = readForm(box, {});
      if (U.editCat) o.cat = U.editCat; if (U.editPuc !== null && U.editPuc !== undefined) o.puc = U.editPuc;
      Object.assign(c, o); await put("certificados", c.id, o); U.edit = false; toast("Certificado atualizado"); break;
    }
    case "excluirCert": { if (!confirm("Excluir este certificado? As fotos continuam na Fototeca.")) return; await del("certificados", U.cert); delete S.certs[U.cert]; U.cert = null; U.edit = false; toast("Certificado excluído"); break; }
    case "addMem": U.addMem = el.dataset.t; U.memMenu = false; delete U.am.cert; break;
    case "cancelMem": U.addMem = null; break;
    case "salvarNota": {
      const t = ($('[data-in="memtxt"]', root.cert) || {}).value || ""; if (!t.trim()) return;
      const c = S.certs[U.cert]; c.notas = (c.notas || []).concat([{ tipo:U.addMem, texto:t.trim(), data:today() }]);
      await put("certificados", c.id, { notas:c.notas }); U.addMem = null; U.kxMem = true; break;
    }
    case "salvarMus": {
      const m = U.am.cert && U.am.cert.m; if (!m) { toast("Cole o link do Apple Music e toque em Buscar"); return; }
      const c = S.certs[U.cert]; c.musicas = (c.musicas || []).concat([m]);
      await put("certificados", c.id, { musicas:c.musicas }); U.addMem = null; delete U.am.cert; break;
    }
    case "tirarNota": { const c = S.certs[U.cert]; c.notas = (c.notas||[]).filter((_,i) => i !== Number(el.dataset.i)); await put("certificados", c.id, { notas:c.notas }); break; }
    case "tirarMus": { const c = S.certs[U.cert]; c.musicas = (c.musicas||[]).filter((_,i) => i !== Number(el.dataset.i)); await put("certificados", c.id, { musicas:c.musicas }); break; }
    case "tirarFoto": { const c = S.certs[U.cert]; c.fotos = (c.fotos||[]).filter(x => x !== id); await put("certificados", c.id, { fotos:c.fotos }); break; }
    case "pickCert": { const c = S.certs[U.cert]; openPicker({ title:"Escolher fotos para este certificado", sel:certFotos(c).slice(), target:"cert", hint:"Toque nas fotos para marcar ou desmarcar" }); return; }
    /* foto ampliada */
    case "zx": { ev.stopPropagation(); const ctx = el.dataset.ctx || ""; const it = zvItens(ctx); let i = it.findIndex(x => x.id === id);
      if (i < 0) { const f = S.fotos[id]; if (!f) return; it.splice(0, it.length, { id, src:url(f.assetId) }); i = 0; }
      zvAbrir(it, i, ctx); return; }
    case "zvNada": return;
    case "zvFechar": zvFechar(); return;
    case "zvAnt": zvIr(-1); return;
    case "zvProx": zvIr(1); return;
    case "zvFav": { const it = ZV.itens[ZV.i], f = it && S.fotos[it.id]; if (!f) return; f.fav = !f.fav; zvDraw(); render(); await put("fotos", f.id, { fav:f.fav }); toast(f.fav ? "Favoritada" : "Saiu das favoritas"); return; }
    case "zvPick": { const it = ZV.itens[ZV.i], m = U.modal; if (!it || !m || m.kind !== "pick") return; const i = m.sel.indexOf(it.id);
      if (i >= 0) m.sel.splice(i, 1); else { if (m.max && m.sel.length >= m.max) { toast(`Escolha no máximo ${m.max}`); return; } m.sel.push(it.id); }
      zvDraw(); render(); return; }
    case "zvInfo": { const it = ZV.itens[ZV.i]; if (!it || !it.id) return; zvFechar(); U.foto = it.id; break; }
    case "pickFil": U.modal.f = el.dataset.f; U.rolarZero = true; break;
    /* seletor */
    case "pickToggle": {
      const m = U.modal, i = m.sel.indexOf(id);
      if (i >= 0) m.sel.splice(i, 1); else { if (m.max && m.sel.length >= m.max) { toast(`Escolha no máximo ${m.max}`); return; } m.sel.push(id); }
      break;
    }
    case "pickOk": {
      const m = U.modal;
      if (m.target === "dest") { await setCfg({ destaques:m.sel.slice(0,DEST_MAX) }); toast("Destaques atualizados"); }
      else if (m.target === "cert") { const c = S.certs[U.cert]; c.fotos = m.sel.slice(); await put("certificados", c.id, { fotos:c.fotos }); }
      else if (m.target === "mes") { await put("ftmeses", m.ym, { fotos:m.sel.slice() }); S.meses[m.ym] = Object.assign({ id:m.ym }, S.meses[m.ym], { fotos:m.sel.slice() }); toast("Favoritas do mês guardadas"); }
      else if (m.target === "pasta") { for (const fid of m.sel) await porNaPasta(S.fotos[fid], U.pasta); toast("Fotos colocadas na pasta"); }
      U.modal = null; break;
    }
    case "fecharModal": U.modal = null; break;
    /* fototeca */
    case "trocarDest": openPicker({ title:`Escolha até ${DEST_MAX} destaques`, sel:dest().slice(), max:DEST_MAX, target:"dest", hint:"A ordem em que você toca é a ordem do mural", upload:true }); return;
    case "rec": { ev.stopPropagation(); U.openRec = U.openRec === id ? null : id; U.recEdit = false; break; }
    case "editRec": U.recEdit = true; break;
    case "salvarRec": { const t = ($('[data-in="rectxt"]', root.foto) || {}).value || ""; const f = S.fotos[U.openRec]; f.recordacao = t.trim(); await put("fotos", f.id, { recordacao:f.recordacao }); U.recEdit = false; toast("Recordação guardada"); break; }
    case "trk": { const n = trilha().length; U.track = (U.track + Number(el.dataset.d) + n) % n; break; }
    case "hbBuscar": await hbBuscar(); return;
    case "hbPick": { const st = HB.st; if (st && st.res) { st.m = st.res[Number(el.dataset.i)]; st.res = null; hbPreencher(st.m); } hbDraw(); return; }
    case "hbCapas": { const st = HB.st; if (!st || !st.m) return; st.cbusy = true; hbDraw();
      const v = id => ((document.getElementById(id)||{}).value || "").trim();
      try { const r = await MUS.buscar((v("muT") || st.m.nome) + " " + (v("muA") || st.m.artista)); const vis = {}; st.capas = r.filter(x => x.capa && !vis[x.capa] && (vis[x.capa] = 1)).slice(0, 8); } catch (e) { st.capas = []; }
      st.cbusy = false; hbDraw(); return; }
    case "hbCapa": { const st = HB.st, c = st && st.capas && st.capas[Number(el.dataset.i)]; if (!c) return;
      st.m = Object.assign({}, st.m, { capa:c.capa }); const tit = ((document.getElementById("muT")||{}).value || st.m.nome);
      HB.capa = { url:c.capa, titulo:tit, busy:true, id:null };
      capaParaSite(c.capa).then(id => { if (HB.capa && HB.capa.url === c.capa) { HB.capa.id = id; HB.capa.busy = false; hbDraw(); } }).catch(() => { if (HB.capa) { HB.capa.busy = false; HB.capa.falhou = true; hbDraw(); } });
      hbDraw(); return; }
    case "hbTrocar": { if (HB.st) { HB.st.m = null; HB.st.res = null; HB.st.err = ""; HB.st.capas = null; } HB.capa = null; hbDraw(); return; }
    case "trkCapas": {
      if (U.capasBusy) return; U.capasBusy = true; render();
      const t = trilha().slice(); let n = 0;
      for (let i = 0; i < t.length; i++) {
        if (t[i].capa) continue;
        try { const r = (await MUS.buscar(t[i].nome + " " + (t[i].artista||"")))[0]; if (r) { t[i] = Object.assign({}, r, { nome:t[i].nome || r.nome, artista:t[i].artista || r.artista }); n++; } } catch (e) {}
      }
      U.capasBusy = false; if (n) await setCfg({ trilha:t }); toast(n ? `Capa encontrada para ${n} música${n===1?"":"s"}` : "Não achei capas novas"); break;
    }
    case "addTrk": U.addSong = true; U.trkIdx = null; U.tdraft = {}; delete U.am.trk; break;
    case "corrigirTrk": { const a = musicaAtual(); if (!a) return; U.addSong = true; U.trkIdx = a.i; delete U.am.trk; U.am.trk = { m:Object.assign({}, a.m), res:null, busy:false, err:"", txt:a.m.link||"", edit:true, capas:null }; break; }
    case "amBuscar": guardarRascunho(); await amBuscar(el.dataset.k); return;
    case "amPick": { guardarRascunho(); const st = U.am[el.dataset.k]; if (st && st.res) { st.m = st.res[Number(el.dataset.i)]; st.res = null; } break; }
    case "amCorrigir": { guardarRascunho(); const st = U.am[el.dataset.k]; if (st && st.m) { st.m = Object.assign({}, st.m); st.edit = true; st.capas = null; } break; }
    case "amPronto": { guardarRascunho(); const st = U.am[el.dataset.k]; if (st) { st.edit = false; st.capas = null; } break; }
    case "amCapas": guardarRascunho(); await amCapas(el.dataset.k); return;
    case "amCapa": { guardarRascunho(); const st = U.am[el.dataset.k], c = st && st.capas && st.capas[Number(el.dataset.i)]; if (c) { st.m.capa = c.capa; if (!st.m.album || st.m.album === "") st.m.album = c.album || ""; } break; }
    case "amSemCapa": { guardarRascunho(); const st = U.am[el.dataset.k]; if (st && st.m) st.m.capa = ""; break; }
    case "amTrocar": { guardarRascunho(); const st = U.am[el.dataset.k]; if (st) { st.m = null; st.res = null; st.err = ""; st.edit = false; st.capas = null; } break; }
    case "mesAbrir": if (!el.dataset.ym) return; salvarMesAberto(); U.mesAberto = el.dataset.ym; U.mesEdit = null; U.albumZero = true; U.mesDraft = null; delete U.am.mes; break;
    case "mesFechar": salvarMesAberto(); U.mesAberto = null; U.mesEdit = null; break;
    case "mesEditar": guardarRascunho(); U.mesAberto = el.dataset.ym; U.mesEdit = { ym:el.dataset.ym, k:el.dataset.k || "txt" }; U.mesDraft = null; delete U.am.mes; break;
    case "mesCancelar": U.mesEdit = null; U.mesDraft = null; delete U.am.mes; break;
    case "mesSalvar": {
      guardarRascunho();
      const ym = el.dataset.ym, d0 = S.meses[ym] || {}, st = U.am.mes, k = U.mesEdit && U.mesEdit.k;
      const doc = k === "mus" ? { musica:st && st.m && st.m.nome ? st.m : null }
        : { texto:String(U.mesDraft != null ? U.mesDraft : (d0.texto || "")).trim().slice(0, TXT_MAX) };
      await put("ftmeses", ym, doc); S.meses[ym] = Object.assign({ id:ym }, S.meses[ym], doc);
      U.mesEdit = null; U.mesDraft = null; delete U.am.mes; toast(k === "mus" ? "Música do mês guardada" : "Texto guardado"); break;
    }
    case "mesFotos": { const ym = el.dataset.ym; openPicker({ title:`Favoritas de ${MES[Number(ym.slice(5,7))-1]} de ${ym.slice(0,4)}`, sel:favoritasDoMes(ym).l.map(f => f.id), target:"mes", ym, hint:"Quantas quiser, de qualquer data. O ícone no canto de cada foto amplia para você ver melhor.", upload:true }); return; }
    case "cancelTrk": U.addSong = false; U.trkIdx = null; U.tdraft = {}; delete U.am.trk; break;
    case "salvarTrk": {
      const m = U.am.trk && U.am.trk.m;
      if (!m) { toast("Cole o link do Apple Music e toque em Buscar"); return; }
      const lim = Object.assign({}, m); lim.nome = String(lim.nome||"").trim(); lim.artista = String(lim.artista||"").trim();
      if (!lim.nome) { toast("Escreva o nome da música"); return; }
      /* uma música por vez: a nova fica no lugar. A lista antiga fica guardada à parte, sem aparecer */
      const velha = trilha(), patch = { trilha:[lim] };
      if (!cfg().trilhaAnterior && velha.filter(x => x && x.nome).length > 1) patch.trilhaAnterior = velha;
      const ed = U.trkIdx != null;
      delete U.am.trk; await setCfg(patch); U.track = 0; U.trkIdx = null; U.addSong = false; U.tdraft = {}; U.vcapaTentou = false;
      toast(ed ? "Música corrigida" : "Música nova na vitrola"); break;
    }
    case "posts": U.velha = "posts"; route(); return;
    case "voltarNova": U.velha = null; route(); window.scrollTo(0, 0); return;
    case "tirarTrk": { await setCfg({ trilha:trilha().filter((_,i) => i !== Number(el.dataset.i)) }); break; }
    case "ftab": U.ftab = el.dataset.t; U.mostrar = false; if (U.fq && el.dataset.t !== "todas") U.fq = ""; break;
    case "fl": case "fr": { const r = $("[data-frail]", root.foto); if (r) { const c = r.firstElementChild, gap = parseFloat(getComputedStyle(r).columnGap) || 0, passo = c ? Math.round(c.getBoundingClientRect().width + gap) : 500; r.scrollBy({ left: act==="fr"?passo:-passo, behavior:"smooth" }); } return; }
    case "mes": U.mes = Number(el.dataset.m); U.mostrar = false; break;
    case "ano2": { U.ano2 = (U.ano2 || new Date().getFullYear()) + Number(el.dataset.d); U.mes = null; break; }
    case "mostrar": U.mostrar = !U.mostrar; break;
    case "pastaMes": {
      const nome = MES[U.mes-1][0].toUpperCase() + MES[U.mes-1].slice(1) + " " + U.ano2, pid = uid();
      await put("ftpastas", pid, { nome, recordacao:"", criada:Date.now(), fixada:false }, false); S.pastas[pid] = { id:pid, nome, criada:Date.now() };
      for (const f of fotos().filter(f => yearOf(fotoData(f)) === U.ano2 && monthOf(fotoData(f)) === U.mes && !f.pasta)) { f.pasta = pid; await put("fotos", f.id, { pasta:pid }); }
      U.pasta = pid; toast("Pasta criada com as fotos do mês"); break;
    }
    case "novaPasta": U.modal = { kind:"pasta", p:{} }; delete U.am.pasta; break;
    case "editarPasta": U.modal = { kind:"pasta", p:Object.assign({}, S.pastas[U.pasta]) }; delete U.am.pasta; break;
    case "salvarPasta": {
      const box = $("[data-pbox]", root.foto), v = {}; $$("[data-f]", box).forEach(i => v[i.dataset.f] = i.value.trim());
      if (!v.nome) { toast("Dê um nome à pasta"); return; }
      const doc = { nome:v.nome, recordacao:v.recordacao, musica:U.am.pasta && U.am.pasta.m ? U.am.pasta.m : null, certId:v.certId || "" };
      const pid = U.modal.p.id || uid();
      if (!U.modal.p.id) { doc.criada = Date.now(); doc.fixada = false; }
      await put("ftpastas", pid, doc); S.pastas[pid] = Object.assign({ id:pid }, S.pastas[pid], doc);
      if (doc.certId && S.certs[doc.certId]) { const c = S.certs[doc.certId]; const add = fotosDaPasta(S.pastas[pid]).map(f => f.id).filter(x => !(c.fotos||[]).includes(x)); if (add.length) { c.fotos = (c.fotos||[]).concat(add); await put("certificados", c.id, { fotos:c.fotos }); } }
      const comFoto = U.modal.comFoto && S.fotos[U.modal.comFoto];
      if (comFoto) { await porNaPasta(comFoto, pid); U.modal = null; delete U.am.pasta; toast(`Foto colocada em ${doc.nome}`); break; }
      U.modal = null; U.pasta = pid; delete U.am.pasta; toast("Pasta guardada"); break;
    }
    case "excluirPasta": { if (!confirm("Excluir esta pasta? As fotos continuam na Fototeca.")) return; const pid = U.modal.p.id; for (const f of fotos().filter(f => naPasta(f, pid))) await tirarDaPasta(f, pid); await del("ftpastas", pid); delete S.pastas[pid]; U.modal = null; U.pasta = null; break; }
    case "abrirPasta": U.pasta = id; U.mostrar = false; U.openRec = null; break;
    case "voltarPastas": U.pasta = null; U.ftab = "pastas"; break;
    case "fixarPasta": { ev.stopPropagation(); const p = S.pastas[id]; p.fixada = !p.fixada; await put("ftpastas", id, { fixada:p.fixada }); break; }
    case "addNaPasta": openPicker({ title:"Adicionar fotos à pasta", only:f => !naPasta(f, U.pasta), target:"pasta", hint:"Marque as fotos ou envie novas", upload:true }); return;
    case "abrirCertDaPasta": U.foto = null; U.cert = id; location.hash = "#certificados"; return;
    case "homeFoto": U.foto = id; U.pasta = null; if (pageFromHash() !== "fototeca") { location.hash = "#fototeca"; return; } break;
    case "foto": U.foto = id; break;
    case "lbTela": fsAbrir(); return;
    case "fsAnt": fsIr(-1); return;
    case "fsProx": fsIr(1); return;
    case "fsFechar": fsFechar(); return;
    case "fsMais": fsZoom(FS.z * 1.5, null, null, true); return;
    case "fsMenos": fsZoom(FS.z / 1.5, null, null, true); return;
    case "fsZ100": fsZoom(1, null, null, true); return;
    /* foto pelo lado de fora: tamanho, coração e + */
    case "tam": { TAM[el.dataset.k] = el.dataset.v; try { localStorage.setItem("cf:tam", JSON.stringify(TAM)); } catch (e) {} U.mostrar = false; break; }
    case "fzFav": { ev.stopPropagation(); const f = S.fotos[id]; if (!f) return; f.fav = !f.fav; render(); if (ADD.id) addDraw(); await put("fotos", f.id, { fav:f.fav }); if (!f.fav && U.ftab === "fav" && !U.pasta) toast("Saiu das favoritas"); return; }
    case "fzAdd": { ev.stopPropagation(); if (ADD.id === id) { addFechar(); return; } addAbrir(id, el); return; }
    case "addP": { const f = S.fotos[ADD.id], pid = el.dataset.p; if (!f) return; if (naPasta(f, pid)) await tirarDaPasta(f, pid); else await porNaPasta(f, pid); addDraw(); break; }
    case "addM": {
      const f = S.fotos[ADD.id], ym = el.dataset.ym; if (!f) return;
      const atual = (S.meses[ym] && Array.isArray(S.meses[ym].fotos)) ? S.meses[ym].fotos.slice() : [];
      const nv = atual.includes(f.id) ? atual.filter(x => x !== f.id) : atual.concat([f.id]);
      S.meses[ym] = Object.assign({ id:ym }, S.meses[ym], { fotos:nv }); addDraw(); render();
      await put("ftmeses", ym, { fotos:nv }); return;
    }
    case "addNova": { const fid = ADD.id; addFechar(); U.modal = { kind:"pasta", p:{}, comFoto:fid }; delete U.am.pasta; break; }
    case "addX": addFechar(); return;
    case "lbIrPasta": U.foto = null; U.pasta = id; U.mostrar = false; U.openRec = null; break;
    case "fecharFoto": U.foto = null; break;
    case "lbp": case "lbn": {
      const ctx = lbCtx(U.foto);
      const i = ctx.findIndex(x => x.id === U.foto); const n = ctx[i + (act==="lbn"?1:-1)]; if (n) U.foto = n.id; break;
    }
    case "toggleDest": {
      const ds = dest(), f = U.foto;
      if (ds.includes(f)) await setCfg({ destaques:ds.filter(x => x !== f) });
      else { if (ds.length >= DEST_MAX) { toast(`Já tem ${DEST_MAX} destaques. Tire um antes.`); return; } await setCfg({ destaques:ds.concat([f]) }); }
      break;
    }
    case "toggleFav": { const f = S.fotos[U.foto]; f.fav = !f.fav; await put("fotos", f.id, { fav:f.fav }); break; }
    case "salvarFoto": {
      const f = S.fotos[U.foto], box = $(".cf-lbside", root.foto), o = {};
      $$("[data-lb]", box).forEach(i => { if (i.dataset.lb !== "cert") o[i.dataset.lb] = i.value.trim(); });
      /* data: só a que ela põe aparece; apagar tira a dela e mantém a do envio para ordenar */
      if (o.data) o.dataSua = true; else { delete o.data; if (f.dataSua) o.dataSua = false; }
      if ("pasta" in o && o.pasta !== (f.pasta || "")) { const outras = (f.outrasPastas || []).filter(x => x !== o.pasta); if (outras.length !== (f.outrasPastas || []).length) o.outrasPastas = outras; }
      Object.assign(f, o); await put("fotos", f.id, o);
      const cs = $('[data-lb="cert"]', box);
      if (cs && cs.value) { const c = S.certs[cs.value]; c.fotos = (c.fotos||[]).concat([f.id]); await put("certificados", c.id, { fotos:c.fotos }); }
      toast("Foto atualizada"); break;
    }
    case "excluirFoto": {
      if (!confirm("Excluir esta foto da Fototeca?")) return;
      const fid = U.foto; await del("fotos", fid); delete S.fotos[fid];
      if (dest().includes(fid)) await setCfg({ destaques:dest().filter(x => x !== fid) });
      U.foto = null; toast("Foto excluída"); break;
    }
    default: return;
  }
  render();
}

/* ---------- eventos ---------- */
function bind(){
  document.addEventListener("click", ev => {
    const el = ev.target.closest && ev.target.closest("[data-act]");
    if (!el || !el.closest(".cf-root")) return;
    if (el.tagName === "A") return;
    if (el.closest("label") && ev.target.tagName === "INPUT") return;
    ev.preventDefault();
    onAct(el.dataset.act, el, ev).catch(e => { console.error(e); toast("Algo deu errado. Tente de novo."); });
  });
  document.addEventListener("input", ev => {
    const ak = ev.target.dataset && ev.target.dataset.am;
    if (ak && U.am[ak]) { U.am[ak].txt = ev.target.value; return; }
    const an = ev.target.dataset && ev.target.dataset.amn;
    if (an && U.am[an] && U.am[an].m) { U.am[an].m[ev.target.dataset.f] = ev.target.value; return; }
    const k = ev.target.dataset && ev.target.dataset.in; if (!k || !ev.target.closest(".cf-root")) return;
    if (k === "q") { U.q = ev.target.value; const r = $("[data-rail]", root.cert); if (r) r.innerHTML = PX(railHtml()); }
    if (k === "tnome" || k === "tart" || k === "tlink") U.tdraft[k] = ev.target.value;
    if (k === "mtxt") { U.mesDraft = { ym:ev.target.dataset.ym, v:ev.target.value }; const c = $("[data-cnt]", root.foto); if (c) c.textContent = ev.target.value.length; }
    if (k === "mpal") { U.palDraft = { ym:ev.target.dataset.ym, v:ev.target.value }; const lb = ev.target.closest("label"); if (lb) lb.classList.toggle("cf-tem", !!ev.target.value); }
    if (k === "mautor") U.mesAutor = ev.target.value;
    if (k === "fq") { U.fq = ev.target.value; if (U.ftab !== "fav") U.ftab = "todas"; clearTimeout(bind.t); bind.t = setTimeout(render, 250); }
  });
  document.addEventListener("focusout", ev => { const k = ev.target.dataset && ev.target.dataset.in; if ((k === "mtxt" || k === "mpal") && ev.target.closest(".cf-root")) salvarCampoMes(ev.target); });
  document.addEventListener("change", async ev => {
    const t = ev.target, k = t.dataset && t.dataset.in; if (!k || !t.closest(".cf-root")) return;
    if (k === "ano") { U.ano = t.value; render(); }
    if (k === "ord") { U.ord = t.value; render(); }
    if (k === "meta") { const v = Math.max(1, Number(t.value) || 200); await setCfg({ metaHoras:v }); render(); }
    if (k === "upasta") U.up.pasta = t.value;
    if (k === "capaPdf") {
      const file = t.files && t.files[0], c = S.certs[U.cert]; if (!file || !c) return;
      U.capaErr = null; U.capaBusy = c.id; render();
      const cp = /pdf/i.test(file.type) || /\.pdf$/i.test(file.name || "") ? await capaDoPdf(file) : null;
      U.capaBusy = null;
      if (cp) { c.arquivo = Object.assign({}, c.arquivo, cp); await put("certificados", c.id, { arquivo:c.arquivo }); }
      else U.capaErr = { id:c.id, msg:"Não consegui ler esse PDF. Confira se é o arquivo do certificado e tente de novo." };
      render(); return;
    }
    if (k === "arquivo") {
      const file = t.files && t.files[0]; if (!file) return;
      if (!/pdf|png|jpe?g/i.test(file.type + file.name)) { U.up.err = "Use PDF, PNG ou JPEG."; render(); return; }
      U.up.busy = true; U.up.err = ""; render();
      try {
        const blob = /^image\//.test(file.type) ? await shrink(file, 2400) : file;
        if (blob.size > 4*1024*1024) throw Object.assign(new Error("grande"), { code:"too_large" });
        const r = await AS.upload(blob);
        const ehPdf = /pdf/i.test(file.type) || /\.pdf$/i.test(file.name || "");
        U.up.d.arquivo = { id:r.id, tipo:ehPdf ? "pdf" : "img", nome:file.name };
        if (ehPdf) { const cp = await capaDoPdf(file); if (cp) Object.assign(U.up.d.arquivo, cp); }
        else { try { const bm = await createImageBitmap(blob); Object.assign(U.up.d.arquivo, { cw:bm.width, ch:bm.height }); bm.close && bm.close(); } catch (x) {} }
        if (!U.up.d.titulo) U.up.d.titulo = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
      } catch (e) { U.up.err = e && e.code === "too_large" ? "O arquivo passa de 4 MB. Tente uma versão menor." : "Não consegui enviar o arquivo."; }
      U.up.busy = false; render();
    }
    if (k === "fotosNovas") {
      const inPicker = !!t.closest(".cf-modal");
      const ids = await enviarFotos(t.files, U.pasta && (!U.modal || U.modal.target === "pasta") ? U.pasta : "");
      if (inPicker && U.modal) { U.modal.sel = U.modal.sel.concat(ids).slice(0, U.modal.max || 999); render(); }
    }
  });
  document.addEventListener("keydown", ev => {
    if (ev.key === "Enter" && ev.target.dataset && ev.target.dataset.in === "mpal") { ev.preventDefault(); ev.target.blur(); return; }
    if (ev.key === "Enter" && ev.target.dataset && ev.target.dataset.hb) { ev.preventDefault(); ev.stopPropagation(); hbBuscar(); return; }
    const ak = ev.key === "Enter" && ev.target.dataset && ev.target.dataset.am;
    if (ak) { ev.preventDefault(); guardarRascunho(); amBuscar(ak); return; }
    if ((ev.key === "f" || ev.key === "F") && U.foto && !FS.on && pageFromHash() === "fototeca" && !/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName) && !ev.target.isContentEditable && !ev.metaKey && !ev.ctrlKey && !ev.altKey) { ev.preventDefault(); fsAbrir(); return; }
    if (ev.key !== "Escape") return;
    if (ADD.id) { addFechar(); return; }
    if (U.kxZoom) U.kxZoom = false; else if (U.modal) U.modal = null; else if (U.foto) U.foto = null; else if (U.mesAberto) { salvarMesAberto(); U.mesAberto = null; U.mesEdit = null; } else if (U.up) U.up = null; else if (U.cert) { U.cert = null; U.edit = false; } else return;
    render();
  });
  window.addEventListener("hashchange", () => setTimeout(route, 0));
  document.addEventListener("load", ev => { const t = ev.target; if (t && t.tagName === "IMG" && t.dataset && t.dataset.ar) guardarAR(t.dataset.ar, t.naturalWidth, t.naturalHeight); }, true);
}

/* ---------- início ---------- */

/* ---------- Hobbies › Música do momento: mesmo padrão do Apple Music ---------- */
/* Não mexe no código de Hobbies: quando o formulário (#muT, #muA, #muU) aparece, entra uma
   linha "Cole o link do Apple Music" que preenche nome, artista e link. A capa é baixada
   (mzstatic libera CORS), vira foto do site e é gravada como capaId no momento em que
   Hobbies salva a música (por isso Pessoal › Música do momento também mostra a capa). */
const HB = { st:null, capa:null };
function hbBox(){
  const st = HB.st || (HB.st = { m:null, res:null, busy:false, err:"", txt:"" });
  const m = st.m;
  return PX(`<div class="amf">${m ? `<div class="amok">${m.capa?`<img src="${esc(m.capa)}" alt="">`:`<span class="rec"></span>`}<div style="min-width:0"><b>${esc(m.nome)}</b><span>${esc(m.artista||"")}</span><small>${m.fonte==="spotify"?"Spotify":`${I.apple}Apple Music`}${HB.capa&&HB.capa.busy?" · guardando a capa…":""}</small></div><div class="amb"><button type="button" class="btn sm g" data-act="hbCapas">${st.cbusy?"Procurando…":"Outra capa"}</button><button type="button" class="btn sm g" data-act="hbTrocar">Trocar</button></div></div>
      ${st.capas&&st.capas.length?`<div class="amcs">${st.capas.map((c,i) => `<button type="button" data-act="hbCapa" data-i="${i}" class="${c.capa===m.capa?"on":""}" title="${esc(c.nome)} · ${esc(c.artista)}"><img src="${esc(c.capa)}" alt=""></button>`).join("")}</div>`:st.capas?`<div class="amerr">Não achei outras capas. Confira o nome e o artista nos campos abaixo.</div>`:""}
      <div class="amhint">Veio algo errado? Corrija a música e o artista nos campos abaixo.</div>`
    : `<div class="amrow"><input class="inp" data-hb="1" placeholder="Cole o link do Apple Music ou escreva o nome" value="${esc(st.txt||"")}"><button type="button" class="btn sm p" data-act="hbBuscar">${st.busy?"Buscando…":"Buscar"}</button></div>
      ${st.err?`<div class="amerr">${esc(st.err)}</div>`:""}
      ${st.res&&st.res.length?`<div class="amres">${st.res.map((r,i) => `<button type="button" data-act="hbPick" data-i="${i}">${r.capa?`<img src="${esc(r.capa)}" alt="">`:`<span class="rec"></span>`}<span><b>${esc(r.nome)}</b><small>${esc(r.artista)}</small></span></button>`).join("")}</div>`:""}
      <div class="amhint">${I.apple}Preenche nome, artista, link e capa. O Spotify continua valendo no campo de link.</div>`}</div>`);
}
function hbDraw(){ const w = document.getElementById("cf-hbmus"); if (w) w.innerHTML = hbBox(); }
function hbMount(){
  const t = document.getElementById("muT"), u = document.getElementById("muU");
  if (!t || !u || document.getElementById("cf-hbmus")) return;
  const w = document.createElement("div"); w.id = "cf-hbmus"; w.className = "cf-root"; w.style.cssText = "display:block;grid-column:1/-1;width:100%;margin:0 0 10px;background:none";
  const ref = t.closest("label") && t.closest("label").parentNode === t.parentNode.parentNode ? t.closest("label") : t;
  ref.parentNode.insertBefore(w, ref);
  hbDraw();
}
function hbPreencher(m){
  const set = (id, v) => { const n = document.getElementById(id); if (n && v != null) { n.value = v; n.dispatchEvent(new Event("input", { bubbles:true })); } };
  set("muT", m.nome); set("muA", m.artista); set("muU", m.link || "");
  HB.capa = m.capa ? { url:m.capa, titulo:m.nome, busy:true, id:null } : null;
  if (HB.capa) capaParaSite(m.capa).then(id => { if (HB.capa && HB.capa.url === m.capa) { HB.capa.id = id; HB.capa.busy = false; hbDraw(); } }).catch(() => { if (HB.capa) { HB.capa.busy = false; HB.capa.falhou = true; hbDraw(); } });
}
function capaParaSite(src){
  return new Promise((ok, no) => {
    if (!AS || !AS.upload) return no(new Error("sem assets"));
    const im = new Image(); im.crossOrigin = "anonymous";
    im.onload = () => { try { const cv = document.createElement("canvas"); cv.width = cv.height = Math.min(600, im.naturalWidth || 600); cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); cv.toBlob(b => b ? AS.upload(b).then(r => ok(r.id), no) : no(new Error("canvas")), "image/jpeg", .9); } catch (e) { no(e); } };
    im.onerror = () => no(new Error("imagem")); im.src = src;
  });
}
/* quando Hobbies salva a música, a capa vai junto */
function hbHookSalvar(){
  if (typeof window.dbPut !== "function" || window.dbPut.__cf) return;
  const orig = window.dbPut;
  const novo = function(col, id, data, del){
    if (col === "musica" && !del && data && data.titulo && HB.capa && !data.capaId) {
      if (HB.capa.id) data.capaId = HB.capa.id;
      data.capaUrl = HB.capa.url;
      if (!HB.capa.id) { const pend = HB.capa; const t0 = Date.now(); const esperar = () => { if (pend.id) { data.capaId = pend.id; orig("musica", id, data); try { renderMusica(); } catch (e) {} } else if (!pend.falhou && Date.now() - t0 < 15000) setTimeout(esperar, 400); }; setTimeout(esperar, 400); }
      HB.capa = null; HB.st = null;
    }
    return orig.apply(this, arguments);
  };
  novo.__cf = true; window.dbPut = novo;
}
async function hbBuscar(){
  const st = HB.st; if (!st) return;
  const inp = document.querySelector('[data-hb="1"]'); const v = ((inp && inp.value) || "").trim(); st.txt = v;
  if (!v) { st.err = "Cole o link ou escreva o nome da música."; hbDraw(); return; }
  st.busy = true; st.err = ""; st.res = null; hbDraw();
  try {
    if (ehLink(v)) { st.m = await MUS.lookup(v); if (st.m && st.m.nome) hbPreencher(st.m); else { st.m = null; st.err = "Não consegui ler esse link. Tente de novo ou escreva o nome."; } }
    else { st.res = await MUS.buscar(v); if (!st.res.length) st.err = "Não achei. Tente com o nome do artista junto."; }
  } catch (e) { st.err = (e && e.message) || "Não consegui ler esse link agora."; }
  st.busy = false; hbDraw();
}
async function boot(){
  if (!window.claude || !window.claude.use) return;
  DB = await window.claude.use("db");
  try { AS = await window.claude.use("assets"); } catch (e) { AS = null; }
  const watch = (col, key) => DB.collection(col).onSnapshot(s => { const o = {}; s.docs.forEach(d => { const v = d.data(); if (v) o[d.id] = Object.assign({ id:d.id }, v); }); S[key] = o; render(); });
  watch("certificados", "certs"); watch("fotos", "fotos"); watch("ftpastas", "pastas"); watch("ftmeses", "meses");
  DB.doc("cfconfig/geral").onSnapshot(d => { S.cfg = d.exists ? (d.data() || {}) : {}; render(); });
  mount(); bind(); zxFlutuante();
  hbHookSalvar(); setTimeout(hbHookSalvar, 1500);
  new MutationObserver(() => { if (document.getElementById("muT") && !document.getElementById("cf-hbmus")) hbMount(); }).observe(document.body, { childList:true, subtree:true });
  setTimeout(route, 60);
  /* virou o dia: sorteia outra seleção para o Início */
  let dia = today();
  const viraDia = () => { if (today() !== dia) { dia = today(); render(); } };
  setInterval(viraDia, 60000); document.addEventListener("visibilitychange", viraDia);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(boot, 0)); else setTimeout(boot, 0);
})();
