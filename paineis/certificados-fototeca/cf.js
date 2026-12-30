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
  ou:{n:"Outros",s:"Outros",c:"#6E4C9A",bg:"#EEE6FA",fc:"#7B5DA8",k:"Declaração",d:"Monitoria, liga, voluntariado",ic:'<path d="M13.5 3H7a1.5 1.5 0 0 0-1.5 1.5v15A1.5 1.5 0 0 0 7 21h10a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M13.5 3v5h5M9 13h6M9 16.5h4"/>'},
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
const metaH = () => 200;
const dest = () => (cfg().destaques || []).filter(id => S.fotos[id]);
const trilha = () => cfg().trilha || [];
const fotoData = f => f.data || (f.criada ? new Date(f.criada).toISOString().slice(0,10) : "");
const byDate = (a, b) => String(fotoData(b)).localeCompare(String(fotoData(a)));
const certFotos = c => (c.fotos || []).filter(id => S.fotos[id]);
const memCount = c => certFotos(c).length + (c.notas || []).length + (c.musicas || []).length;
const fotosDaPasta = p => fotos().filter(f => f.pasta === p.id).sort((a,b) => String(fotoData(a)).localeCompare(String(fotoData(b))));
const legenda = f => f.legenda || (fotoData(f) ? br(fotoData(f)) : "sem legenda");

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
    <div class="zvtop" data-act="zvNada"><span class="zvn">${n > 1 ? `${ZV.i + 1} de ${n}` : ""}</span><span class="grow"></span>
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
/* fotos de fora da Fototeca: o ícone aparece quando o mouse chega perto */
function zxFlutuante(){
  if (document.getElementById("cf-zxf")) return;
  const b = document.createElement("button"); b.id = "cf-zxf"; b.type = "button"; b.className = "cf-zxf"; b.title = "Ampliar"; b.setAttribute("aria-label", "Ampliar foto"); b.innerHTML = I.expand; b.hidden = true;
  document.body.appendChild(b);
  let alvo = null, t = 0;
  const pode = im => {
    if (!im || im.tagName !== "IMG" || !im.currentSrc && !im.src) return false;
    if (im.closest("#cf-zv, #nav, nav, .cf-cq, .cf-kx, .cf-kzv, .cf-cc, .cf-kvimg, .cf-zxh, .cf-lb, .cf-record, .cf-amf, .cf-amres, .pk, .lb, .lb-film, .ps-phone, [data-nozx]")) return false;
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

/* aviso no pé da tela, com ação opcional (Desfazer) */
function toast(msg, ac){
  document.querySelectorAll(".cf-cqav").forEach(x => x.remove());
  const t = document.createElement("div"); t.className = "cf-cqav"; t.setAttribute("role", "status");
  const m = document.createElement("span"); m.textContent = msg; t.appendChild(m);
  if (ac) { const b = document.createElement("button"); b.type = "button"; b.textContent = ac.t; b.addEventListener("click", () => { t.remove(); ac.f(); }); t.appendChild(b); }
  document.body.appendChild(t);
  setTimeout(() => t.remove(), ac ? 7000 : 3200);
}
/* grava uma mudança no certificado; se a gravação falhar, a tela volta ao que está guardado */
async function gravar(id, novo, msg, desfaz){
  const c = S.certs[id]; if (!c) return false;
  const antes = {}; Object.keys(novo).forEach(k => { antes[k] = c[k] === undefined ? null : c[k]; });
  Object.assign(c, novo); render();
  try { await put("certificados", id, novo); }
  catch (e) { console.error(e); if (S.certs[id]) Object.assign(S.certs[id], antes); render(); toast("Não consegui salvar. Confira a internet e tente de novo."); return false; }
  if (msg) toast(msg, desfaz ? { t:"Desfazer", f:() => gravar(id, antes) } : null);
  return true;
}
const semAcento = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/* ---------- certificado (papel ou imagem) ---------- */
/* certificado sem imagem: folha A4 deitada (842 x 595) desenhada em escala, sem apertar as linhas em nenhum tamanho */
function quebraFolha(t, fonte, larg, max){
  const cx = quebraFolha.cx || (quebraFolha.cx = document.createElement("canvas").getContext("2d")); cx.font = fonte;
  const out = []; let l = "";
  String(t).trim().split(/\s+/).forEach(p => { const n = l ? l + " " + p : p; if (l && cx.measureText(n).width > larg) { out.push(l); l = p; } else l = n; });
  if (l) out.push(l);
  /* linhas equilibradas: nunca uma palavra sozinha na última */
  if (max > 1 && out.length > 1 && out.length <= max) for (let w = larg * .95; w > larg * .5; w *= .95) {
    const o2 = []; let m = ""; String(t).trim().split(/\s+/).forEach(p => { const n = m ? m + " " + p : p; if (m && cx.measureText(n).width > w) { o2.push(m); m = p; } else m = n; }); o2.push(m);
    if (o2.length > out.length) break; out.splice(0, out.length, ...o2);
  }
  /* palavra sozinha maior que a folha: termina em reticências, sem passar da moldura */
  for (let i = 0; i < out.length; i++) if (cx.measureText(out[i]).width > larg * 1.08) { let p = out[i].replace(/…$/, ""); while (p.length > 3 && cx.measureText(p + "…").width > larg) p = p.slice(0, -1); out[i] = p + "…"; }
  if (out.length > max) { out.length = max; out[max-1] = out[max-1].replace(/[\s,.;:]+$/, "") + "…"; }
  return out;
}
function folhaCert(k, t, n, fc){
  const S = 'Inter,sans-serif', tam = String(t).length > 46 ? 46 : 54, li = quebraFolha(t, `700 ${tam}px ${S}`, 600, 3), lh = tam * 1.12;
  const alto = 22 + 46 + li.length * lh + (n ? 104 : 0); let y = Math.round((595 - alto) / 2) + 14;
  const tx = (y, f, cor, s, ex) => `<text x="421" y="${y.toFixed(1)}" text-anchor="middle" style="font:${esc(f)};fill:${cor}${ex || ""}">${esc(s)}</text>`;
  let o = `<svg viewBox="0 0 842 595" role="img" aria-label="${esc(t)}" style="position:absolute;inset:0;width:100%;height:100%;display:block"><g fill="none" style="stroke:${fc}"><rect x="38" y="38" width="766" height="519" stroke-width="3" opacity=".75"/><rect x="50" y="50" width="742" height="495" stroke-width="1.5" opacity=".4"/></g>`;
  o += tx(y, "400 30px Inter,sans-serif", fc, "✦"); y += 46;
  o += tx(y, "700 25px Inter,sans-serif", fc, quebraFolha(String(k).toUpperCase(), "700 29px Inter,sans-serif", 640, 1)[0], ";letter-spacing:.12em"); y += lh + 6;
  li.forEach(s => { o += tx(y, `700 ${tam}px ${S}`, "#26243A", s); y += lh; });
  if (n) { y += 6; o += tx(y, "500 22px Inter,sans-serif", "#5B5670", "conferido a"); y += 44; o += tx(y, `italic 600 40px ${S}`, "#3F3B55", n); }
  return o + "</svg>";
}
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
  return `<div class="frame"><div class="paper" style="--fc:${cat.fc}">${folhaCert(c.tipoDoc || cat.k, c.titulo || "Sem título", NOME, cat.fc)}</div></div>`;
}
/* imagem do certificado na proporção real (foto ou 1ª página do PDF); sem imagem, o desenho */
function pic(c){
  const capa = c.arquivo && (c.arquivo.tipo === "img" ? c.arquivo.id : c.arquivo.capa);
  return capa ? `<img class="kpic" src="${esc(url(capa))}" alt="" decoding="async" loading="lazy">` : paper(c);
}
const tagCat = c => { const k = CAT[c.cat] || CAT.ou; return `<span class="tag" style="--c:${k.c};--bgc:${k.bg}"><i class="d"></i>${k.s}</span>`; };
const tagPuc = c => c.puc ? '<span class="tag puc">PUC-GO</span>' : "";
const horasBr = h => String(h).replace(".", ",");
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
/* página Certificados: alfinete em traço (cheio quando fixado) e título com travessão tipográfico */
const PINO = sv('<path d="M12 16.5V22M8.5 3h7M9.5 3v6.2a2 2 0 0 1-.9 1.7L6.7 12.2A2 2 0 0 0 5.8 13.9v1.6a1 1 0 0 0 1 1h10.4a1 1 0 0 0 1-1v-1.6a2 2 0 0 0-.9-1.7l-1.9-1.3a2 2 0 0 1-.9-1.7V3z"/>');
const titC = c => esc(String(c.titulo || "Sem título").replace(/ [-–—] /g, " – ")), emiC = c => esc(String(c.emissor || "Emissor não informado").replace(/ [-–—] /g, " – "));
const fixT = c => c.fixado ? "Tirar dos destaques" : "Fixar nos destaques";
/* cor de cada categoria: c = aba da pasta, faixa e coluna do ano; f = frente da pasta */
const PCOR = { ev:["#EC6FA4","#FFB0CF"], cu:["#69ABE6","#A8D2F6"], ap:["#EDB52E","#FFD873"], ou:["#A78AE2","#CFBCF5"] };
const catK = c => CAT[c.cat] ? c.cat : "ou";
/* pasta lisa em duas peças; a folha só aparece quando ela está aberta (escolhida) */
const pastaSvg = k => `<svg class="cq-pt" viewBox="0 0 216 166" aria-hidden="true"><path fill="${PCOR[k][0]}" d="M0 16A16 16 0 0 1 16 0h53c6.500 0 11 2.500 14.500 7.500l5.500 7.500c3 4 6.500 5.500 11.500 5.500H200a16 16 0 0 1 16 16V74l-1 3v19H1V77l-1-3z"/><rect class="cq-fl" x="16" y="30" width="184" height="90" rx="7" fill="#FFFCF5"/><path fill="${PCOR[k][1]}" d="M0 56a16 16 0 0 1 16-16h184a16 16 0 0 1 16 16v94a16 16 0 0 1-16 16H16a16 16 0 0 1-16-16z"/></svg>`;
const solE = c => !c.complementar ? ["no", "Não conta para o SOL"] : c.sol === "sim" ? ["ok", "Enviado ao SOL"] : ["pe", "Falta enviar ao SOL"];
/* alfinete da fileira dos fixados: cor lisa em dois tons, sem contorno, na família das pastas */
const ALFINETE = `<svg viewBox="0 0 48 48" aria-hidden="true"><g transform="rotate(32 24 24)" stroke="none"><path fill="#F1EDFB" d="M22.2 29h3.6l-1.35 14.6a.45.45 0 0 1-.9 0z"/><path fill="#E93C8E" d="M18.6 8h10.8l1.9 14H16.7z"/><rect fill="#FF6FB0" x="14.6" y="3.6" width="18.8" height="7" rx="3.5"/><path fill="#FF6FB0" d="M17.4 19.4h13.2c4.3 1.7 7 5.3 7.3 9.4a2 2 0 0 1-2 2.2H12.1a2 2 0 0 1-2-2.2c.3-4.1 3-7.7 7.3-9.4z"/></g></svg>`;
function cc(c, mini){
  const k = catK(c), sol = solE(c);
  return `<article class="${mini ? "cq-fi" : "cq-card"}" data-act="abrir" data-id="${c.id}" tabindex="0" aria-label="Abrir ${esc(c.titulo || "certificado")}">
      <div class="cq-pic">${pic(c)}</div><i class="cq-fa" style="background:${PCOR[k][0]}" title="${CAT[k].s}"></i>
      ${mini ? `<div class="cq-ti"><b>${titC(c)}</b></div><small>${br(c.data) || "Sem data"}</small>`
      : `<div class="cq-bd"><h3>${titC(c)}</h3><button class="cq-pin ${c.fixado?"on":""}" data-act="fixar" data-id="${c.id}" title="${fixT(c)}" aria-label="${fixT(c)}" aria-pressed="${!!c.fixado}">${PINO}</button></div>
      <div class="cq-mt"><span>${br(c.data) || "Sem data"}</span>${c.horas ? `<i></i><span>${horasBr(c.horas)} ${Number(c.horas) === 1 ? "hora" : "horas"}</span>` : ""}</div>
      <div class="cq-sol ${sol[0]}">${sol[0] === "no" ? "" : `<button class="cq-sb" data-act="solCard" data-id="${c.id}" aria-pressed="${sol[0] === "ok"}" title="${sol[0] === "ok" ? "Voltar para Falta enviar" : "Marcar como enviado"}"><i>${sol[0] === "ok" ? I.check : ""}</i>${sol[1]}</button>`}</div>`}</article>`;
}
/* destaque: faixa com a data e a carga horária, cada uma em uma linha; o que não foi preenchido não aparece */
function faixa(c){
  const d = br(c.data), h = Number(c.horas) || 0;
  return `<div class="cq-dd">${d ? `<span>Emitido em <b>${d}</b></span>` : ""}${h ? `<span>Carga horária: <b>${String(h).replace(".", ",")} hora${h === 1 ? "" : "s"}</b></span>` : ""}</div>`;
}
/* quantos aparecem antes de "Ver todos" */
const porVez = () => innerWidth < 761 ? 4 : root.cert && root.cert.clientWidth >= 1240 ? 8 : 6;
function gradeHtml(){
  const l = filtrados(), n = porVez();
  if (!l.length) return `<div class="cq-nada"><b>Nenhum certificado com esses filtros</b><button class="cq-b" data-act="limpar">Limpar filtros</button></div>`;
  return (U.tudo ? l : l.slice(0, n)).map(c => cc(c)).join("")
    + (l.length < 3 && !filtrando() ? `<button class="cq-add" data-act="subir"><span>${I.up}</span>Subir certificado</button>` : "");
}
const maisHtml = () => filtrados().length > porVez() ? `<button class="cq-b" data-act="verTudo" aria-expanded="${!!U.tudo}">${U.tudo ? "Mostrar menos" : "Ver todos"}<span class="cq-sx ${U.tudo ? "on" : ""}">${I.down}</span></button>` : "";
/* céu da página de senha (app/login/ceu.ts), mesmo desenho, com um pouco mais de estrelas (pedido de 30/12/2026); a curva passa na altura yb */
function ceuLogin(W, yb){
  const mob = W < 600, H = yb / (mob ? .44 : .5), dip = mob ? 26 : 56; let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const star = (x, y, z, c) => `<path transform="translate(${x-z/2} ${y-z/2}) scale(${z/24})" d="M12 2c.6 4.8 2.2 6.9 7 7.6v.8c-4.8.7-6.4 2.8-7 7.6h-.8c-.6-4.8-2.2-6.9-7-7.6v-.8c4.8-.7 6.4-2.8 7-7.6Z" fill="${c}"/>`;
  const a = yb - dip / 2, b = yb + dip * 1.5, band = `M0 0H${W}V${a}Q${W/2} ${b} 0 ${a}Z`; let st = "", ar = "";
  for (let i = 0; i < (mob ? 50 : 120); i++) { const x = rnd()*W, y = rnd()*yb*.95, r = rnd() < .85 ? .9+rnd()*.6 : 1.6+rnd()*.6, o = (.18+rnd()*.5).toFixed(2); st += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" opacity="${o}"/>`; }
  /* um pouco mais de estrelas, no mesmo desenho, sem mexer nas de antes */
  seed = 911; for (let i = 0; i < (mob ? 34 : 85); i++) { const x = rnd()*W, y = rnd()*yb*.95, r = rnd() < .8 ? 1+rnd()*.6 : 1.6+rnd()*.6, o = (.32+rnd()*.45).toFixed(2); st += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" opacity="${o}"/>`; }
  for (let k = 0; k < (mob ? 6 : 8); k++) ar += `<circle cx="${W*(mob?.9:.84)}" cy="${mob?-30:-60}" r="${(mob?80:130)+k*(mob?44:64)}" fill="none" stroke="rgba(255,255,255,${k%2?.07:.13})" stroke-width="1.2"${k===3?' stroke-dasharray="2 8"':""}/>`;
  for (let k = 0; k < 5; k++) ar += `<circle cx="${W*(mob?.05:.09)}" cy="${yb}" r="${(mob?60:90)+k*(mob?38:58)}" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="1.1"/>`;
  const ox = W/2, oy = yb*(mob?.62:.55), rx = W*(mob?.62:.4), ry = yb*(mob?.5:.62), pt = (g, r, c) => `<circle cx="${ox+rx*Math.cos(g)}" cy="${oy+ry*Math.sin(g)}" r="${r}" fill="${c}"/>`;
  const br4 = (mob ? [[.2,.3,18,"#F7A8C8"],[.8,.78,13,"#C9CFEA"],[.55,.14,10,"#fff"]] : [[.17,.3,24,"#F7A8C8"],[.87,.74,17,"#C9CFEA"],[.63,.16,12,"#fff"],[.3,.78,11,"#BFA8F0"],[.74,.36,9,"#F7A8C8"]]).map(q => star(W*q[0], yb*q[1], q[2], q[3])).join("");
  const gr = (id, v, st) => `<linearGradient id="cqs-${id}" ${v ? 'x1="0" y1="0" x2="0" y2="1"' : 'x1="0" x2="1"'}>${st}</linearGradient>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${gr("b",1,'<stop offset="0" stop-color="#121A4C"/><stop offset="1" stop-color="#1B2869"/>')}${gr("l",0,'<stop offset="0" stop-color="#E6006F"/><stop offset=".5" stop-color="#C86BD0"/><stop offset="1" stop-color="#7E9BE6"/>')}${gr("o",0,'<stop offset="0" stop-color="#F7A8C8" stop-opacity=".1"/><stop offset=".35" stop-color="#F7A8C8"/><stop offset=".7" stop-color="#C9B6F0"/><stop offset="1" stop-color="#9DB8EE" stop-opacity=".15"/>')}${gr("m",1,'<stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".72" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>')}
    <radialGradient id="cqs-w" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2A3A8C" stop-opacity=".55"/><stop offset="1" stop-color="#2A3A8C" stop-opacity="0"/></radialGradient><pattern id="cqs-d" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="1.15" fill="#EDB3CB"/></pattern><mask id="cqs-p"><rect width="${W}" height="${H}" fill="url(#cqs-m)"/></mask><clipPath id="cqs-c"><path d="${band}"/></clipPath></defs>
    <rect y="${a}" width="${W}" height="${H-a}" fill="url(#cqs-d)" mask="url(#cqs-p)"/><path d="${band}" fill="url(#cqs-b)"/><g clip-path="url(#cqs-c)"><ellipse cx="${W/2}" cy="${yb*.62}" rx="${W*.36}" ry="${yb*.55}" fill="url(#cqs-w)"/>${ar}<g data-st>${st}</g><ellipse cx="${ox}" cy="${oy}" rx="${rx}" ry="${ry}" fill="none" stroke="url(#cqs-o)" stroke-width="1.3" opacity=".75"/><g data-st>${pt(mob?-2.05:-2.5, mob?4:5, "#F29BC0")}${pt(-.55, mob?3:4, "#BFA8F0")}${br4}</g></g><path d="M0 ${a}Q${W/2} ${b} ${W} ${a}" fill="none" stroke="url(#cqs-l)" stroke-width="3"/></svg>`;
}
/* estende o céu até a borda da área de conteúdo e deixa livre o que está escrito */
function porCeu(){
  const cq = $(".cf-cq", root.cert), box = cq && $(".cf-cq-ceu", cq), alvo = cq && $("[data-curva]", cq); if (!box || !cq.clientWidth) return;
  const m = ($("main") || cq).getBoundingClientRect(), q = cq.getBoundingClientRect(), t = alvo ? alvo.getBoundingClientRect() : null;
  const cima = Math.max(0, q.top - m.top), larg = m.width, yb = Math.round(t ? t.top - q.top + cima + Math.min(t.height, 400) * Number(alvo.dataset.curva) : 360 + cima);
  const chave = [Math.round(q.left - m.left), Math.round(cima), Math.round(larg), yb].join(); if (box.dataset.k === chave) return; box.dataset.k = chave;
  const mob = larg < 600, W = mob ? larg : Math.max(larg, 1500);
  box.style.cssText = `left:${m.left - q.left}px;top:${-cima}px;width:${larg}px;height:${Math.round(yb * (mob ? 1.9 : 1.9))}px`; box.innerHTML = ceuLogin(W, yb);
  const g = box.firstChild; g.style.left = (larg - W) / 2 + "px";
  const tx = $$(".cf-cq-img,.cf-cq-qd,.cf-cq-pic,.cf-cq-eb,h1,.cf-cq-et,.cf-cq-in h2,.cf-cq-in p,.cf-cq-dd,.cf-cq-k h2,.cf-cq-b,.cf-cq-rd", cq).map(e => { if (e.matches(".cf-cq-dd,button,a,div")) return e.getBoundingClientRect(); const n = document.createRange(); n.selectNodeContents(e); return n.getBoundingClientRect(); });
  /* mede todas de uma vez e só depois tira: medir e tirar uma a uma travava a página por segundos */
  $$("[data-st]>*", g).map(e => [e, e.getBoundingClientRect()]).forEach(([e, r]) => { if (r.left < m.left + (mob ? 14 : 30) || r.right > m.right - (mob ? 14 : 30) || tx.some(t => r.right > t.left - 7 && r.left < t.right + 7 && r.bottom > t.top - 5 && r.top < t.bottom + 5)) e.remove(); });
}
const olhoCeu = typeof ResizeObserver === "function" ? new ResizeObserver(() => { setasRail(); porCeu(); }) : null;
/* ---------- página: certificados ---------- */
const filtrando = () => U.cat !== "all" || U.puc || U.ano !== "all" || !!U.q.trim() || (U.sol && U.sol !== "all");
function filtrados(){
  let l = certs();
  const q = semAcento(U.q).trim().split(/\s+/).filter(Boolean);
  if (q.length) l = l.filter(c => { const t = semAcento([c.titulo, c.emissor, c.tipoDoc, (CAT[c.cat] || CAT.ou).n, br(c.data)].join(" ")); return q.every(p => t.includes(p)); });
  if (U.sol && U.sol !== "all") l = l.filter(c => U.sol === "no" ? !c.complementar : c.complementar && (c.sol === "sim") === (U.sol === "ok"));
  if (U.cat !== "all") l = l.filter(c => (CAT[c.cat] ? c.cat : "ou") === U.cat);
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
  const topo = `<header class="cq-top"><div><div class="cq-eb">Pessoal › Certificados</div><h1>Meus <em>certificados</em></h1></div>${S.ok ? `
    <div class="cq-av"><button class="cq-b gh" data-act="curriculo" title="Copiar a lista para o currículo">${I.copy}Currículo</button><a class="cq-b gh cq-dr" href="${DRIVE_PASTA}" target="_blank" rel="noopener" title="Abrir a pasta de certificados no Google Drive"><img src="${DRIVE_ICO}" alt="" width="20" height="20">Drive</a><button class="cq-b cl" data-act="subir">${I.up}Subir certificado</button></div>` : ""}</header>`;
  if (!S.ok) return `<div class="cq cq-pg cq-esp" aria-busy="true"><div class="cq-ceu"></div>${topo}<div class="cq-e1"></div><div class="cq-du" data-curva=".3"><i></i><i></i></div></div>`;
  if (U.vit >= pins.length) U.vit = 0;
  const f = pins[U.vit], comp = all.filter(c => c.complementar), meta = metaH();
  const hsum = l => l.reduce((a,c) => a + (Number(c.horas) || 0), 0);
  const tot = hsum(comp), env = hsum(comp.filter(c => c.sol === "sim"));
  const yrsData = [...new Set(all.map(c => yearOf(c.data)).filter(Boolean))].sort();
  /* anel das horas */
  const pct = Math.min(100, Math.round(tot / meta * 100)), R = 68, C = 2 * Math.PI * R, fa = Math.min(1, env / meta), ft = Math.min(1, tot / meta);
  const arc = (cor, f) => f > 0 ? `<circle cx="75.5" cy="75.5" r="${R}" stroke="${cor}" stroke-linecap="${f >= 1 ? "butt" : "round"}" stroke-dasharray="${(f*C).toFixed(2)} ${C.toFixed(2)}"/>` : "";
  const ring = `<div class="cq-ring" role="img" aria-label="${tot} de ${meta} horas"><svg viewBox="0 0 151 151" fill="none"><g transform="rotate(-90 75.5 75.5)" stroke-width="15"><circle cx="75.5" cy="75.5" r="${R}" stroke="#FFF1F6"/>${arc("#EDB52E", ft)}${arc("#D9307C", fa)}</g></svg><div><b>${pct}%</b><span>${tot} hora${tot === 1 ? "" : "s"}</span></div></div>`;
  const linha = (cor, t, v, f) => `<button class="cq-li ${U.sol===f?"on":""}" data-act="solF" data-ir="1" data-v="${f}" aria-pressed="${U.sol===f}" title="Ver estes certificados"><i style="background:${cor}"></i><span>${t}</span><b>${v} h</b></button>`;
  /* uma coluna por categoria, na cor da pasta, com a quantidade em cima */
  const qtd = k => all.filter(c => catK(c) === k).length, qmax = Math.max(2, ...CK.map(qtd));
  const col = k => { const n = qtd(k), on = U.cat === k;
    return `<button class="cq-y ${on?"on":""}" data-act="cat" data-v="g" data-ir="1" data-cat="${on?"all":k}" aria-pressed="${on}" ${n ? "" : "disabled"} aria-label="${CAT[k].s}: ${n} certificado${n === 1 ? "" : "s"}" title="${!n ? "" : on ? "Mostrar todas as categorias" : "Mostrar só " + CAT[k].s}"><em>${n}</em><i style="background:${PCOR[k][0]};height:${Math.round(n / qmax * 108)}px"></i><b>${CAT[k].s}</b></button>`; };
  /* destaque: o fixado escolhido; sem nenhum fixado, o certificado mais recente (nunca vazio) */
  const h = f || [...all].sort((a,b) => String(b.data||"").localeCompare(String(a.data||"")))[0], outros = pins.filter(p => p !== h);
  const seta = (a, t, ic, cl) => `<button class="cq-rd ${cl || ""}" data-act="${a}" title="${t}" aria-label="${t}">${ic}</button>`;
  const hero = !h ? `<section class="cq-he"><div class="cq-img"><span class="cq-oco">${I.up}</span></div><div class="cq-in"><h2>Seu primeiro certificado</h2><p>PDF, PNG ou JPEG de até 4 MB</p><div class="cq-ac"><button class="cq-b cl" data-act="subir">Escolher arquivo</button></div></div></section>`
  : `<section class="cq-he"><button class="cq-img" data-act="abrir" data-id="${h.id}" title="Abrir certificado">${pic(h)}</button>
      <div class="cq-in"><div class="cq-et">${pins.length > 1 ? seta("vitp", "Fixado anterior", I.l) : ""}<span>${f ? PINO + "Destaque" : "Mais recente"}</span>${pins.length > 1 ? seta("vitn", "Próximo fixado", I.r) : ""}</div>
        <h2>${titC(h)}</h2>${h.emissor ? `<p>${emiC(h)}</p>` : ""}
        ${faixa(h)}
        <div class="cq-ac"><button class="cq-b cl" data-act="abrir" data-id="${h.id}">Abrir certificado</button><button class="cq-b gh ${h.fixado?"on":""}" data-act="fixar" data-id="${h.id}" title="${fixT(h)}" aria-pressed="${!!h.fixado}">${PINO}${h.fixado ? "Fixado" : "Fixar"}</button></div></div></section>`;
  const nf = filtrados().length, opc = (v, l) => l.map(([k, t]) => `<option value="${k}" ${String(v) === String(k) ? "selected" : ""}>${t}</option>`).join("");
  /* o nome e a setinha ficam juntos no centro; a lista de verdade cobre a peça inteira, invisível */
  const sel = (k, v, rot, l) => `<div class="cq-se1 ${String(v) === l[0][0] || k === "ord" ? "" : "on"}"><span aria-hidden="true">${(l.find(x => String(x[0]) === String(v)) || l[0])[1]}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg><select data-in="${k}" aria-label="${rot}">${opc(v, l)}</select></div>`;
  return `<div class="cq cq-pg"><div class="cq-ceu" aria-hidden="true"></div>${topo}${hero}
  ${outros.length ? `<section class="cq-k cq-fxs"><header class="cq-sc"><h2 class="cq-alf" aria-label="Fixados" title="Fixados">${ALFINETE}</h2>${outros.length > 2 ? `<span class="cq-ar">${seta("rl", "Anteriores", I.l)}${seta("rr", "Próximos", I.r)}</span>` : ""}</header><div class="cq-rw" data-q="${Math.min(outros.length, 6)}"><div class="cq-rail" data-rail data-curva=".31">${outros.map(p => cc(p, true)).join("")}</div>${outros.length > 2 ? seta("rl", "Anteriores", I.l, "cq-bl") + seta("rr", "Próximos", I.r, "cq-br") : ""}</div></section>` : ""}
  <div class="cq-du" ${outros.length ? "" : 'data-curva=".34"'}>
    <section class="cq-qd r"><h2>Horas Complementares</h2><div class="cq-hc">${ring}<div class="cq-ls"><div class="cq-li"><i style="background:#141B4D"></i><span>Meta</span><b>${meta} h</b></div>${linha("#D9307C", "Enviadas", env, "ok")}${linha("#EDB52E", "A enviar", tot - env, "pe")}</div></div></section>
    <section class="cq-qd l"><h2>Certificados por Categoria</h2><div class="cq-an">${CK.map(col).join("")}</div></section></div>
  ${all.length ? `<section><h2>Categorias</h2><div class="cq-ps4">${CK.map(k => { const n = all.filter(c => catK(c) === k).length, on = U.cat === k; return `<button class="cq-pa ${on?"on":""}" data-act="cat" data-v="p" data-ir="1" data-cat="${on?"all":k}" aria-pressed="${on}" title="${on ? "Mostrar todas as categorias" : `${CAT[k].n}: ${n}`}">${pastaSvg(k)}<span class="cq-pn"><b>${CAT[k].s}</b></span></button>`; }).join("")}</div></section>
  <section class="cq-col" data-n="${nf}"><header class="cq-sc"><h2>${U.cat === "all" ? "Todos os Certificados" : CAT[U.cat].s}</h2><button class="cq-lp" data-act="limpar" ${filtrando() ? "" : "hidden"}>${I.x}Limpar filtros</button></header>
    <div class="cq-se"><label class="cq-q">${I.search}<input data-in="q" placeholder="Buscar" aria-label="Buscar certificado ou emissor" value="${esc(U.q)}"></label>${sel("fsol", U.sol || "all", "Envio ao SOL", [["all","SOL: todos"],["pe","Falta enviar"],["ok","Enviados"],["no","Não contam"]])}${sel("ano", U.ano, "Ano", [["all","Todos os anos"]].concat([...yrsData].reverse().map(y => [String(y), y])))}${sel("ord", U.ord, "Ordem", [["rec","Mais recentes"],["ant","Mais antigos"],["az","De A a Z"]])}<button class="cq-sw ${U.puc?"on":""}" data-act="puc" role="switch" aria-checked="${!!U.puc}" title="Mostrar certificados da PUC-GO">PUC-GO<i></i></button></div>
    <div class="cq-gr" data-grade>${gradeHtml()}</div><div class="cq-mais" data-mais>${maisHtml()}</div>
  </section>` : ""}</div>`;
}
/* expansor do certificado (abre no centro da tela) */
function drawer(){
  const c = S.certs[U.cert]; if (!c) return "";
  const k = CAT[c.cat] || CAT.ou;
  if (U.edit && U.ed) return janela(U.ed);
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
    const rounds = `<div class="kxr"><button class="kround ${c.fixado?"on":""}" data-act="fixar" data-id="${c.id}" title="${fixT(c)}" aria-label="${fixT(c)}" aria-pressed="${!!c.fixado}">${PINO}</button><button class="kround" data-act="editar" title="Editar">${I.edit}</button><button class="kround" data-act="fecharCert" title="Fechar" aria-label="Fechar">${I.x}</button></div>`;
  const vz = vizinhos().length > 1, girar = `<div class="kxn">${vz ? `<button class="kround" data-act="kxIr" data-d="-1" title="Certificado anterior" aria-label="Certificado anterior">${I.l}</button><button class="kround" data-act="kxIr" data-d="1" title="Próximo certificado" aria-label="Próximo certificado">${I.r}</button>` : ""}${capa ? `<button class="kround" data-act="kxZoom" title="Ampliar" aria-label="Ampliar">${I.zoomin}</button>` : ""}</div>`;
  return `<div class="dim" data-act="fecharCert"></div><aside class="kx" style="--fc:${k.fc};--bgc:${k.bg};--ar:${c.arquivo && c.arquivo.cw && c.arquivo.ch ? (c.arquivo.cw / c.arquivo.ch).toFixed(4) : "1.4142"}" role="dialog" aria-modal="true" tabindex="-1" aria-label="${esc(c.titulo)}">
    <div class="kxv ${c.arquivo && c.arquivo.cw && c.arquivo.cw < c.arquivo.ch ? "kxpt" : ""}">
      <div class="kxvt"><div class="eb">Pessoal › Certificados <span class="sp">✦</span></div>${girar}${rounds}</div>
      <div class="kxpic">${viewer}</div>
      ${botoes ? `<div class="kxa">${botoes}</div>` : ""}
    </div>
    <div class="kxi">
      <div class="kxit"><div class="tags">${tagCat(c)}${tagPuc(c)}</div>${rounds}</div>
        <div class="kxb">
          ${verMem ? `<div class="kxhd"><div class="kxk">${esc(c.tipoDoc || k.k)}</div><h2 class="kxh2s">${titC(c)}</h2></div>${addForm}${memorias}` : `
          <div class="kxhd"><div class="kxk">${esc(c.tipoDoc || k.k)}</div>
          <h2>${titC(c)}</h2>
          <p class="emi">${emiC(c)}</p></div>
          <dl class="kxf"><div><dt>Emitido em</dt><dd>${br(c.data) || "—"}</dd></div><div><dt>Carga horária</dt><dd>${c.horas ? horasBr(c.horas) + (Number(c.horas) === 1 ? " hora" : " horas") : "—"}</dd></div><div><dt>Arquivo</dt><dd>${c.arquivo ? ftype(c) : "—"}</dd></div></dl>
          <div class="kxc ${c.complementar?"on":""}"><button class="kchk" data-act="comp" role="checkbox" aria-checked="${c.complementar?"true":"false"}"><span class="bx">${c.complementar?I.check:""}</span><span><b>Horas complementares</b><small>Conta como atividade complementar</small></span></button>
            ${c.complementar ? `<div class="ksol"><span>Já enviou para o SOL?</span><div class="seg"><button class="${c.sol==="sim"?"on":""}" data-act="sol" data-v="sim">Sim</button><button class="${c.sol!=="sim"?"on":""}" data-act="sol" data-v="nao">Não</button></div></div>` : ""}</div>
`}
        </div>
        <div class="kxadd">${menuMem || `${temMem ? `<button class="klink" data-act="kxMem">${verMem ? I.l + "Voltar às informações" : I.note + `Ver memórias (${nMem})`}</button><span class="grow"></span>` : ""}<button class="klink" data-act="memMenu">${I.plus}Adicionar memória</button>`}</div>
      </div>
    </div></aside>${U.kxZoom && capa ? `<div class="kzv" data-act="kxZoomX"><img src="${esc(url(capa))}" alt=""><button class="round" data-act="kxZoomX" title="Fechar" aria-label="Fechar">${I.x}</button></div>` : ""}`;
}
/* certificados vizinhos do que está aberto: os da lista filtrada ou, fora dela, todos */
function vizinhos(){
  const l = filtrados(); if (l.some(c => c.id === U.cert)) return l;
  return certs().sort((a,b) => String(b.data||"").localeCompare(String(a.data||"")));
}
/* ---------- janela única de subir (3 passos) e editar: o rascunho fica em u.d e sobrevive a qualquer redesenho ---------- */
const tamArq = n => !n ? "" : n < 1048576 ? Math.max(1, Math.round(n / 1024)) + " KB" : (n / 1048576).toFixed(1).replace(".", ",") + " MB";
function campo(u, f, rot, tipo, ex, largo){
  const er = u.erros && u.erros[f];
  return `<label class="cq-fd ${largo ? "lg" : ""} ${er ? "ruim" : ""}"><span>${rot}</span><input data-f="${f}" type="${tipo}" ${tipo === "number" ? 'min="0" step="any" inputmode="decimal"' : ""} value="${esc(u.d[f] || "")}" ${ex ? `placeholder="${ex}"` : ""} autocomplete="off" ${er ? 'aria-invalid="true"' : ""}>${er ? `<em>${er}</em>` : ""}</label>`;
}
const chave = (act, on, t) => `<button class="cq-lv" data-act="${act}" role="switch" aria-checked="${!!on}"><span>${t}</span><i class="${on ? "on" : ""}"></i></button>`;
function formDados(u){
  return `<div class="cq-fg">${campo(u, "titulo", "Nome do certificado", "text", "Ex.: Semana Jurídica", 1)}${campo(u, "emissor", "Quem emitiu", "text", "Ex.: PUC Goiás", 1)}${campo(u, "data", "Data de emissão", "date")}${campo(u, "horas", "Carga horária, em horas", "number", "Ex.: 10")}${campo(u, "tipoDoc", "Tipo escrito no papel", "text", "Ex.: Certificado de participação", 1)}</div>`;
}
function formClasse(u){
  const d = u.d;
  return `<div class="cq-fd lg"><span>Categoria</span><div class="cq-op" role="radiogroup" aria-label="Categoria">${CK.map(k => `<button class="${d.cat === k ? "on" : ""}" data-act="fcat" data-cat="${k}" role="radio" aria-checked="${d.cat === k}" style="--c:${CAT[k].c}" title="${CAT[k].d}">${pastaSvg(k)}${CAT[k].s}</button>`).join("")}</div></div>
    <div class="cq-lvs">${chave("fcomp", d.complementar, "Conta como horas complementares")}
      ${d.complementar ? `<div class="cq-lv sub"><span>Já enviou para o SOL?</span><div class="cq-sg" role="radiogroup" aria-label="Já enviou para o SOL?">${[["sim","Sim"],["nao","Não"]].map(([v,t]) => `<button class="${(d.sol === "sim" ? "sim" : "nao") === v ? "on" : ""}" data-act="fsol" data-v="${v}" role="radio" aria-checked="${(d.sol === "sim" ? "sim" : "nao") === v}">${t}</button>`).join("")}</div></div>` : ""}
      ${chave("fpuc", d.puc, "Emitido pela PUC-GO")}${chave("ffix", d.fixado, "Fixar nos destaques")}
      ${!u.id && pastas().length ? `<label class="cq-lv"><span>Pasta da Fototeca</span><select class="cq-sl" data-in="upasta"><option value="">Nenhuma</option>${pastas().map(p => `<option value="${p.id}" ${u.pasta === p.id ? "selected" : ""}>${esc(p.nome)}</option>`).join("")}</select></label>` : ""}</div>`;
}
function formArquivo(u){
  const a = u.d.arquivo, ent = '<input type="file" accept="application/pdf,image/png,image/jpeg" data-in="arquivo" hidden>';
  const er = u.err ? `<div class="cq-er" role="alert">${esc(u.err)}</div>` : "";
  if (u.busy) return `<div class="cq-dz ocup" role="status"><b class="cq-gira"></b><strong>Preparando o certificado…</strong></div>`;
  if (a) return `<div class="cq-aq"><span class="cq-aqi">${ftype(u.d)}</span><div><b>${esc(a.nome || "certificado")}</b>${a.tam ? `<small>${tamArq(a.tam)}</small>` : ""}</div><label class="cq-b" tabindex="0">Trocar${ent}</label></div>${er}`;
  return `<label class="cq-dz" tabindex="0">${I.up}<strong>Escolher<span class="cq-so"> ou soltar</span> o arquivo<span class="cq-so"> aqui</span></strong><small>PDF, PNG ou JPEG de até 4 MB</small>${ent}</label>${er}`;
}
function janela(u){
  const d = u.d, ed = !!u.id, P = ["Arquivo", "Dados", "Classificação"];
  const cab = ed ? `<h2>Editar certificado</h2>`
    : `<h2>Subir certificado</h2><ol class="cq-ps">${P.map((t, i) => `<li class="${u.step === i+1 ? "on" : u.step > i+1 ? "ok" : ""}" ${u.step === i+1 ? 'aria-current="step"' : ""}><i>${u.step > i+1 ? I.check : i+1}</i><span>${t}</span></li>`).join("")}</ol>`;
  const corpo = ed ? `<section><h3>Dados</h3>${formDados(u)}</section><section><h3>Classificação</h3>${formClasse(u)}</section><section><h3>Arquivo</h3>${formArquivo(u)}</section>`
    : u.step === 1 ? formArquivo(u) : u.step === 2 ? formDados(u) : formClasse(u);
  const aviso = u.dup ? `<div class="cq-er dup" role="alert">Já existe um certificado com este nome e esta data.</div>` : "";
  const pe = u.sair ? `<b>${ed ? "Descartar as mudanças?" : "Descartar este certificado?"}</b><span></span><button class="cq-b" data-act="jnFica">Continuar aqui</button><button class="cq-b pg" data-act="jnSai">Descartar</button>`
    : u.apagar ? `<b>Excluir este certificado?</b><span></span><button class="cq-b" data-act="jnFica">Não excluir</button><button class="cq-b pg" data-act="excluirSim">Excluir</button>`
    : ed ? `<button class="cq-b ex" data-act="excluirCert">${I.trash}Excluir</button><span></span><button class="cq-b" data-act="jnFechar">Cancelar</button><button class="cq-b n" data-act="salvarEdit" ${u.busy || u.salvando ? "disabled" : ""}>${u.salvando ? "Salvando…" : "Salvar"}</button>`
    : `<button class="cq-b" data-act="${u.step > 1 ? "upVoltar" : "jnFechar"}">${u.step > 1 ? "Voltar" : "Cancelar"}</button><span></span>${u.step < 3 ? `<button class="cq-b n" data-act="upSeguir" ${u.step === 1 && (!d.arquivo || u.busy) ? "disabled" : ""}>${u.dup ? "Continuar mesmo assim" : "Continuar"}</button>` : `<button class="cq-b n" data-act="upSalvar" ${u.salvando ? "disabled" : ""}>${u.salvando ? "Salvando…" : "Salvar certificado"}</button>`}`;
  const vz = !d.arquivo && !d.titulo;
  const linhaPv = [br(d.data), Number(d.horas) ? horasBr(d.horas) + " h" : ""].filter(Boolean).join(" · ");
  return `<div class="dim" data-act="jnFechar"></div><div class="modal cq-md"><div class="cq cq-jn ${ed ? "ed" : "p" + u.step}" role="dialog" aria-modal="true" aria-label="${ed ? "Editar" : "Subir"} certificado" tabindex="-1">
    <header class="cq-jh">${cab}<button class="cq-rd" data-act="jnFechar" title="Fechar" aria-label="Fechar">${I.x}</button></header>
    <aside class="cq-pv"><div class="cq-pvi">${vz ? `<span class="cq-oco">${I.award}</span>` : pic(d)}</div><b data-pv="titulo">${titC({ titulo:d.titulo || "Seu certificado" })}</b><span data-pv="emissor">${d.emissor ? emiC(d) : ""}</span><span data-pv="linha">${linhaPv}</span></aside>
    <div class="cq-jc" data-form>${aviso}${corpo}</div>
    <footer class="cq-jf">${pe}</footer></div></div>`;
}
/* digitação: guarda no rascunho e atualiza a prévia, sem redesenhar a janela */
function digitou(t){
  const u = U.up || U.ed; if (!u) return;
  u.d[t.dataset.f] = t.value; u.sujo = true; if (u.dup) { u.dup = false; render(); }
  if (u.erros && u.erros[t.dataset.f]) { delete u.erros[t.dataset.f]; const l = t.closest("label"); l.classList.remove("cf-ruim"); const e = l.querySelector("em"); if (e) e.remove(); }
  const pv = (k, v) => { const n = $(`[data-pv="${k}"]`, root.cert); if (n) n.textContent = v; };
  pv("titulo", (u.d.titulo || "Seu certificado").replace(/ [-–—] /g, "\u00a0– ")); pv("emissor", (u.d.emissor || "").replace(/ [-–—] /g, " – "));
  pv("linha", [br(u.d.data), Number(u.d.horas) ? horasBr(u.d.horas) + " h" : ""].filter(Boolean).join(" · "));
}
function conferir(u){
  const e = {}, a = yearOf(u.d.data);
  if (!String(u.d.titulo || "").trim()) e.titulo = "Dê um nome ao certificado";
  if (u.d.data && (a < 1950 || a > new Date().getFullYear() + 1)) e.data = "Confira o ano";
  if (Number(u.d.horas) < 0 || Number(u.d.horas) > 9999) e.horas = "Confira as horas";
  u.erros = e; return !Object.keys(e).length;
}
const limpo = d => ({ titulo:String(d.titulo||"").trim(), emissor:String(d.emissor||"").trim(), data:d.data||"", horas:Number(d.horas)||0, tipoDoc:String(d.tipoDoc||"").trim(), cat:CAT[d.cat] ? d.cat : "ou", puc:!!d.puc, fixado:!!d.fixado, complementar:!!d.complementar, sol:d.complementar ? (d.sol === "sim" ? "sim" : "nao") : (d.sol || "") });
/* fechar com algo preenchido pede confirmação, para nada se perder */
function sairJanela(){
  const u = U.up || U.ed; if (!u) return;
  if (u.sair || u.apagar) { u.sair = u.apagar = false; return; }
  if (u.salvando) return;
  if (u.sujo || u.busy) { u.sair = true; return; }
  if (U.up) U.up = null; else { U.edit = false; U.ed = null; }
}
async function receberArquivo(file){
  const u = U.up || U.ed; if (!u || u.busy) return;
  if (!(/pdf|png|jpe?g/i.test(file.type) || /\.(pdf|png|jpe?g)$/i.test(file.name || ""))) { u.err = "Use um arquivo PDF, PNG ou JPEG."; render(); return; }
  if (!AS) { u.err = "O envio de arquivos não abriu. Recarregue a página e tente de novo."; render(); return; }
  const ed0 = !!u.id || !!u.d.arquivo;
  u.busy = true; u.err = ""; render();
  try {
    const ehPdf = /pdf/i.test(file.type) || /\.pdf$/i.test(file.name || "");
    const blob = ehPdf ? file : await shrink(file, 2400);
    if (blob.size > 4*1024*1024) throw Object.assign(new Error("grande"), { code:"too_large" });
    /* a imagem vem antes: PDF que não abre é avisado aqui, sem guardar nada pela metade */
    const cp = ehPdf ? await capaDoPdf(file) : null;
    if (ehPdf && !cp) throw Object.assign(new Error("capa"), { aviso:capaErro });
    const r = await AS.upload(blob);
    const a = { id:r.id, tipo:ehPdf ? "pdf" : "img", nome:file.name, tam:blob.size, capa:null, cw:null, ch:null };
    if (cp) Object.assign(a, cp);
    else { try { const bm = await createImageBitmap(blob); a.cw = bm.width; a.ch = bm.height; bm.close && bm.close(); } catch (x) {} }
    if (!ed0 && u.step === 1) { u.step = 2; U.formZero = true; }
    u.d.arquivo = a; u.sujo = true; u.trocou = true;
    if (!u.d.titulo) u.d.titulo = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
  } catch (e) { u.err = e && e.aviso ? e.aviso : e && e.code === "too_large" ? "O arquivo passa de 4 MB. Escolha uma versão menor." : "Não consegui enviar o arquivo. Tente de novo."; }
  u.busy = false; render();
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
  const ds = fs.map(fotoData).filter(Boolean).sort();
  const per = ds.length ? (ds[0].slice(0,7) === ds[ds.length-1].slice(0,7) ? `${MES3[monthOf(ds[0])-1]} ${yearOf(ds[0])}` : `${MES3[monthOf(ds[0])-1]} a ${MES3[monthOf(ds[ds.length-1])-1]} ${yearOf(ds[ds.length-1])}`) : "vazia";
  return `<div class="folder" data-act="abrirPasta" data-id="${p.id}" style="--fb:${cl[0]};--ff:${cl[1]}"><span class="tabf"></span><span class="back"></span>
  <div class="peek">${fs.slice(0,3).map(f => `<img src="${esc(url(f.assetId))}" alt="" loading="lazy">`).join("")}</div>
  <div class="front"><b>${esc(p.nome)}</b><small>${fs.length} foto${fs.length===1?"":"s"} · ${per}</small>${p.musica && p.musica.nome ? `<span class="ms">${I.mus}${esc(p.musica.nome)}${p.musica.artista?" · "+esc(p.musica.artista):""}</span>` : '<span class="ms" style="color:var(--muted);font-weight:500">+ música da pasta</span>'}
  <div class="ic3">${p.recordacao?`<span title="tem recordação">${I.note}</span>`:""}${p.certId&&S.certs[p.certId]?`<span title="ligada a certificado">${I.award}</span>`:""}<button class="pinb ${p.fixada?"on":""}" data-act="fixarPasta" data-id="${p.id}" title="${p.fixada?"Desafixar":"Fixar"}">${I.pin}</button></div></div></div>`;
}
function grid(list, cls, ctx, coracao){
  if (!list.length) return `<div class="empty"><b>Nenhuma foto aqui ainda.</b></div>`;
  zl(ctx || "grade", list);
  return `<div class="${cls||"mgal"}">${list.map(f => `<button class="zxh" data-act="foto" data-id="${f.id}"><img src="${esc(url(f.assetId))}" alt="" loading="lazy">${coracao && f.fav ? `<i class="hw" title="Favorita">${I.heart}</i>` : ""}${zxBtn(f.id, ctx || "grade")}</button>`).join("")}</div>`;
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
  return `<div class="scrollbox">${grid(l, "", U.ftab === "fav" ? "fav" : "todas", U.ftab !== "fav")}</div><div class="cfoot"><span>${l.length} foto${l.length===1?"":"s"}${q?" encontradas":""}${U.ftab !== "fav" && !q ? ` · ${l.filter(f => f.fav).length} com ${I.heart.replace("<svg",'<svg style="width:11px;height:11px;color:var(--mag);vertical-align:-1px"')}` : ""}</span><span>Toque na foto para ver detalhes · ${I.expand.replace("<svg",'<svg style="width:11px;height:11px;vertical-align:-1px"')} amplia</span></div>`;
}
function fotoPage(){
  if (U.pasta && S.pastas[U.pasta]) return pastaPage(S.pastas[U.pasta]);
  const tabs = [["meses","Memórias favoritas do mês"],["pastas","Pastas"],["tempo","Linha do tempo"],["todas","Todas as fotos"],["fav","♥ Favoritas"]];
  return `<header class="fh"><div class="eb">Fototeca <span class="sp">✦</span></div><h1>Minha <em>fototeca</em></h1><p class="lede">As recordações ficam guardadas atrás do <b>+</b> de cada foto.</p></header>
  <div class="fbar"><label class="search">${I.search}<input data-in="fq" placeholder="Buscar foto ou recordação" value="${esc(U.fq)}"></label>
    <button class="btn" data-act="posts">${I.note}Planejar posts</button><button class="btn" data-act="novaPasta">${I.fold}Nova pasta</button><label class="btn p">${I.plus}Adicionar fotos<input type="file" accept="image/*" multiple data-in="fotosNovas" hidden></label></div>
  <div class="top2">${bento()}${vitrola()}</div>
  <section class="card"><div class="tb"><div class="ctabs">${tabs.map(([k,t]) => `<button class="${U.ftab===k||(U.fq&&k==="todas"&&U.ftab!=="fav")?"on":""}" data-act="ftab" data-t="${k}">${t}</button>`).join("")}</div><span class="grow"></span>${U.ftab==="pastas"||U.ftab==="meses"?`<button class="round" data-act="fl">${I.l}</button><button class="round dk" data-act="fr">${I.r}</button>`:U.ftab==="tempo"?`<span class="acts"><button class="round" data-act="ano2" data-d="-1">${I.l}</button><b style="font-size:18px">${U.ano2||""}</b><button class="round dk" data-act="ano2" data-d="1">${I.r}</button></span>`:""}</div>
  ${tabBody()}</section>`;
}
function pastaPage(p){
  const fs = fotosDaPasta(p), cert = p.certId && S.certs[p.certId];
  const ds = fs.map(fotoData).filter(Boolean).sort();
  const lim = U.mostrar ? fs : fs.slice(0,10);
  zl("pasta", fs);
  let tiles = "";
  lim.forEach(f => {
    const ehDest = dest().includes(f.id);
    tiles += `<button class="ph zxh" data-act="foto" data-id="${f.id}"><img src="${esc(url(f.assetId))}" alt="" loading="lazy">${zxBtn(f.id, "pasta")}${ehDest?`<span class="hl5">${I.heart}Destaque</span>`:""}${f.recordacao?`<span class="memo ${U.openRec===f.id?"open":""}" data-act="rec" data-id="${f.id}">${U.openRec===f.id?I.minus:I.plus}</span>`:""}</button>`;
    if (U.openRec === f.id && f.recordacao) tiles += `<div class="phrec"><small>Recordação${fotoData(f)?" · "+br(fotoData(f)).slice(0,5):""} <button class="memo open" data-act="rec" data-id="${f.id}">${I.minus}</button></small><p>${esc(f.recordacao)}</p></div>`;
  });
  return `<div class="head"><div><div class="eb">Fototeca › Pastas <span class="sp">✦</span></div></div><div class="acts"><button class="btn" data-act="voltarPastas">${I.l}Voltar às pastas</button><button class="btn ${p.fixada?"r":""}" data-act="fixarPasta" data-id="${p.id}">${I.pin}${p.fixada?"Fixada":"Fixar"}</button><button class="btn" data-act="editarPasta">Editar pasta</button><button class="btn p" data-act="addNaPasta">${I.plus}Adicionar fotos</button></div></div>
  <section class="card phead">${fs.length?`<div class="collage">${fs.slice(0,3).map(f => `<img src="${esc(url(f.assetId))}" alt="">`).join("")}</div>`:`<div class="collage"><div class="add" style="grid-row:span 2">Pasta vazia</div></div>`}
    <div style="display:flex;flex-direction:column;gap:10px;min-width:0"><h1 style="margin:0">${esc(p.nome)}</h1><span class="muted">${fs.length} foto${fs.length===1?"":"s"}${ds.length?" · "+br(ds[0])+(ds.length>1&&ds[0]!==ds[ds.length-1]?" a "+br(ds[ds.length-1]):""):""}</span>
      ${p.recordacao?`<div class="recor"><small><span>Recordação da pasta</span></small>${esc(p.recordacao)}</div>`:`<button class="add" style="padding:14px" data-act="editarPasta">+ Escrever a recordação da pasta</button>`}</div>
    <div style="display:flex;flex-direction:column;gap:10px">${p.musica&&p.musica.nome?musRow(p.musica):`<button class="add" style="padding:14px" data-act="editarPasta">+ Música da pasta</button>`}
      ${cert?`<button class="link" style="border:0;text-align:left" data-act="abrirCertDaPasta" data-id="${cert.id}"><div class="frame" style="width:56px">${paper(cert).replace(/^<div class="frame[^"]*">/,"").replace(/<\/div>$/,"")}</div><div><small class="muted" style="font-weight:600">Ligada ao certificado</small><br><b>${esc(cert.titulo)}</b></div></button>`:""}</div></section>
  <section class="card"><div class="tb"><b>Fotos da pasta</b><span class="grow"></span><span class="muted" style="font-size:13px">${fs.length>10&&!U.mostrar?`Mostrando 10 de ${fs.length}`:""}</span></div>
    ${fs.length?`<div class="${U.mostrar?"scrollbox":""}"><div class="pgrid">${tiles}</div></div>`:`<div class="empty"><b>Ainda não há fotos aqui.</b>Use “Adicionar fotos”.</div>`}
    ${fs.length>10?`<div class="cfoot" style="justify-content:center"><button class="btn" data-act="mostrar">${U.mostrar?"Mostrar menos":`Ver mais ${fs.length-10} fotos`}</button></div>`:""}</section>`;
}
function lightbox(){
  const f = U.foto && S.fotos[U.foto]; if (!f) return "";
  const ctx = U.pasta && S.pastas[U.pasta] ? fotosDaPasta(S.pastas[U.pasta]) : fotos().sort(byDate);
  const i = ctx.findIndex(x => x.id === f.id);
  const ds = dest(), noDest = ds.includes(f.id);
  const ligados = certs().filter(c => (c.fotos||[]).includes(f.id));
  const near = ctx.slice(Math.max(0,i-4), i+5);
  return `<div class="lb"><div class="lbimg">${i>0?`<button class="round" style="left:24px" data-act="lbp">${I.l}</button>`:""}<img src="${esc(url(f.assetId))}" alt="">${i<ctx.length-1?`<button class="round" style="right:24px" data-act="lbn">${I.r}</button>`:""}
    <div class="strip">${near.map(x => `<button data-act="foto" data-id="${x.id}"><img class="${x.id===f.id?"on":""}" src="${esc(url(x.assetId))}" alt=""></button>`).join("")}</div></div>
    <aside class="lbside"><div class="ch"><div><div class="eb">${U.pasta&&S.pastas[U.pasta]?esc(S.pastas[U.pasta].nome)+" · ":""}foto ${i+1} de ${ctx.length}</div><h2>${fotoData(f)?`${Number(fotoData(f).slice(8,10))} de ${MES[monthOf(fotoData(f))-1]} de <em>${yearOf(fotoData(f))}</em>`:"Sem data"}</h2></div><button class="round" data-act="fecharFoto">${I.x}</button></div>
      <label class="field"><span>Legenda</span><input class="inp" data-lb="legenda" value="${esc(f.legenda||"")}" placeholder="Uma legenda curta"></label>
      <label class="field"><span>Recordação (fica escondida atrás do +)</span><textarea class="inp" data-lb="recordacao" placeholder="O que você quer lembrar desta foto?">${esc(f.recordacao||"")}</textarea></label>
      <button class="lrow" data-act="toggleDest" style="text-align:left"><span>${I.heart.replace("<svg",'<svg style="width:14px;height:14px;color:var(--mag);vertical-align:-2px"')} ${noDest?"Está nos destaques":"Colocar nos destaques"}</span><b style="color:var(--vinho)">${noDest?(ds.indexOf(f.id)+1)+" de "+DEST_MAX:ds.length+" de "+DEST_MAX}</b></button>
      <button class="lrow" data-act="toggleFav" style="text-align:left"><span>${f.fav?"♥ Favorita":"♡ Marcar como favorita"}</span></button>
      <label class="lrow"><span>Pasta</span><select class="sel" data-lb="pasta"><option value="">Sem pasta</option>${pastas().map(p => `<option value="${p.id}" ${f.pasta===p.id?"selected":""}>${esc(p.nome)}</option>`).join("")}</select></label>
      <label class="lrow"><span>Data da foto</span><input class="inp" type="date" data-lb="data" value="${esc(fotoData(f))}" style="width:auto;padding:4px 8px"></label>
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
  sc.querySelectorAll(".cf-cq-ti b, .cf-cq-bd h3, .cf-cq-in h2, .cf-kx h2, .cf-cq-pv b").forEach(el => { if (/ [-–—] /.test(el.textContent)) el.textContent = el.textContent.replace(/ ([-–—]) /g, "\u00a0$1 "); });
  sc.querySelectorAll(".cf-cq-ti b, .cf-cq-bd h3, .cf-cq-in h2, .cf-cq-in p").forEach(el => {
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
/* endereço de um controle, para o foco voltar a ele depois de redesenhar */
function chaveFoco(el){
  const d = el.dataset || {}; if (d.f) return `[data-f="${d.f}"]`; if (d.in) return `[data-in="${d.in}"]`; if (!d.act) return null;
  return `[data-act="${d.act}"]` + ["id","ano","v","i","d"].filter(k => d[k]).map(k => `[data-${k}="${CSS.escape(d[k])}"]`).join("") + (d.act === "cat" || d.act === "fcat" ? `[data-cat="${d.cat}"]` : "");
}
/* setas da coleção: apagam quando não há mais para onde ir */
function setasRail(){
  const r = $("[data-rail]", root.cert); if (!r) return;
  const sobra = r.scrollWidth > r.clientWidth + 4, ini = r.scrollLeft < 4, fim = r.scrollLeft + r.clientWidth > r.scrollWidth - 4, f = $(".cf-cq-pic", r);
  $$('[data-act="rl"]', root.cert).forEach(b => b.disabled = !sobra || ini);
  $$('[data-act="rr"]', root.cert).forEach(b => b.disabled = !sobra || fim);
  const ar = $(".cf-cq-fxs .cf-cq-ar", root.cert); if (ar) ar.hidden = !sobra;
  if (f) r.parentNode.style.setProperty("--meio", (parseFloat(getComputedStyle(r).paddingTop) + f.offsetHeight / 2) + "px");
}
function draw(){
  if (!root.cert) return;
  const h = pageFromHash();
  // guarda o que estava sendo digitado
  const act = document.activeElement, key = act && act.dataset && act.dataset.in, pos = key && act.selectionStart;
  if (h === "certificados") {
    const sc = $("[data-rail]", root.cert); const sl = sc ? sc.scrollLeft : 0;
    const foco = act && root.cert.contains(act) ? chaveFoco(act) : null, cur = act && act.selectionStart, tinha = !!$('[role="dialog"]', root.cert);
    const rol = [".cf-cq-jc", ".cf-kxb"].map(q => { const n = $(q, root.cert); return [q, n ? n.scrollTop : 0]; });
    const pk = $(".cf-pick", root.cert), pkt = pk ? pk.scrollTop : 0;
    root.cert.innerHTML = PX(certPage() + (U.cert ? drawer() : "") + (U.up ? janela(U.up) : "") + picker());
    if (U.cert) { const c = S.certs[U.cert], im = root.cert.querySelector(".cf-kximg img");
      if (c && c.arquivo && !(c.arquivo.cw && c.arquivo.ch) && im) {
        const fix = () => { if (!im.naturalWidth) return; c.arquivo.cw = im.naturalWidth; c.arquivo.ch = im.naturalHeight;
          const kx = root.cert.querySelector(".cf-kx"); if (kx) kx.style.setProperty("--ar", (c.arquivo.cw / c.arquivo.ch).toFixed(4));
          Promise.resolve(put("certificados", c.id, { arquivo: Object.assign({}, c.arquivo) })).catch(() => {}); };
        if (im.complete) fix(); else im.addEventListener("load", fix, { once:true }); } }
    if (U.cert && U.addMem) { const t = root.cert.querySelector(".cf-kxb textarea"); if (t && document.activeElement !== t) t.focus(); }
    const pk2 = $(".cf-pick", root.cert); if (pk2 && pkt && !U.rolarZero) pk2.scrollTop = pkt; U.rolarZero = false;
    const sc2 = $("[data-rail]", root.cert); if (sc2) { sc2.scrollLeft = U.railZero ? 0 : sl; sc2.addEventListener("scroll", setasRail, { passive:true }); } U.railZero = false;
    if (!U.formZero) rol.forEach(([q, v]) => { const n = $(q, root.cert); if (n && v) n.scrollTop = v; }); U.formZero = false;
    caber(root.cert); setasRail(); porCeu(); if (olhoCeu) { olhoCeu.disconnect(); const cq = $(".cf-cq", root.cert); if (cq) olhoCeu.observe(cq); }
    const jan = $$('[role="dialog"]', root.cert).pop(), alvo = foco && (jan || root.cert).querySelector(foco);
    if (jan && !tinha) U.volta = foco;
    if (jan && jan.contains(document.activeElement)) { /* já está no lugar */ }
    else if (alvo) { alvo.focus({ preventScroll:true }); if (cur != null) try { alvo.setSelectionRange(cur, cur); } catch (e) {} }
    else if (jan) jan.focus({ preventScroll:true });
    else if (tinha && U.volta) { const v = root.cert.querySelector(U.volta); if (v) v.focus({ preventScroll:true }); U.volta = null; }
    if (U.irCol) { U.irCol = false; const col = $(".cf-cq-col", root.cert); if (col) col.scrollIntoView({ behavior:matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block:"start" }); }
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
/* canvas -> JPEG na hora: o toBlob do Chrome espera a página ficar ociosa e chegava a levar 7 segundos */
function jpegDe(cv, q){
  const d = cv.toDataURL("image/jpeg", q); if (d.indexOf("data:image/jpeg") !== 0) return null;
  const t = atob(d.slice(d.indexOf(",") + 1)), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i);
  return new Blob([u], { type:"image/jpeg" });
}
function shrink(file, max=2000){
  return new Promise(res => {
    if (!/^image\//.test(file.type) || file.size < 900*1024) return res(file);
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement("canvas"); cv.width = Math.round(img.width*k); cv.height = Math.round(img.height*k);
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u);
      res(jpegDe(cv, 0.86) || file);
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
  } catch (e) { toast("Não consegui salvar no Drive", { t:"Abrir a pasta", f:() => window.open(DRIVE_PASTA, "_blank", "noopener") }); }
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
    if (/Password|InvalidPDF/.test(e && e.name)) throw e;
    if (lib.GlobalWorkerOptions.workerPort === null && window.pdfjsWorker) throw e;
    /* plano B: sem worker separado (o pdf.js roda na própria página) */
    lib.GlobalWorkerOptions.workerPort = null;
    if (!window.pdfjsWorker) await new Promise((ok, no) => { const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js"; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    return await lib.getDocument({ data:dados.slice(), isEvalSupported:false }).promise;
  }
}
let capaErro = "";
async function capaDoPdf(file){
  capaErro = "";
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
    do { b = jpegDe(cv, q); q -= 0.12; } while (b && b.size > 3.5*1024*1024 && q > 0.4);
    if (!b) return null;
    const r = await AS.upload(b);
    return { capa:r.id, cw:cv.width, ch:cv.height };
  } catch (e) {
    console.warn("capa do PDF", e); const n = (e && e.name) || "";
    capaErro = /Password/.test(n) ? "Este PDF tem senha. Salve uma cópia sem senha e escolha de novo." : /InvalidPDF|MissingPDF|FormatError|UnknownError/.test(n) ? "Este PDF não abriu. Baixe o certificado de novo e escolha o arquivo novo." : "Não consegui preparar a imagem do certificado. Confira a internet e tente de novo.";
    return null;
  }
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
    case "kxIr": { const v = vizinhos(), i = v.findIndex(c => c.id === U.cert); U.cert = v[(i + Number(el.dataset.d) + v.length) % v.length].id; U.edit = false; U.addMem = null; U.memMenu = false; U.kxMem = false; U.formZero = true; break; }
    case "fecharCert": U.cert = null; U.edit = false; U.addMem = null; U.memMenu = false; U.kxZoom = false; U.kxMem = false; break;
    case "kxMem": U.kxMem = !U.kxMem; U.addMem = null; U.memMenu = false; break;
    case "memMenu": U.memMenu = !U.memMenu; U.addMem = null; break;
    case "kxZoom": U.kxZoom = true; break;
    case "kxZoomX": U.kxZoom = false; break;
    case "comp": await gravar(U.cert, { complementar:!S.certs[U.cert].complementar }); return;
    case "sol": await gravar(U.cert, { sol:el.dataset.v }); return;
    case "solCard": { ev.stopPropagation(); const c = S.certs[id]; if (!c) return; const ok = c.sol !== "sim"; await gravar(id, { sol:ok ? "sim" : "nao" }, ok ? "Marcado como enviado ao SOL" : "Voltou para Falta enviar", true); return; }
    case "solF": U.sol = U.sol === el.dataset.v ? "all" : el.dataset.v; U.irCol = U.sol !== "all"; U.railZero = true; break;
    case "driveUp": { await salvarNoDrive(S.certs[U.cert]); break; }
    case "fixar": { ev.stopPropagation(); const c = S.certs[id]; if (!c) return; await gravar(id, { fixado:!c.fixado }, c.fixado ? "Saiu dos destaques" : "Fixado nos destaques", true); return; }
    case "vit": U.vit = Number(el.dataset.i); break;
    case "vitp": case "vitn": { const n = certs().filter(c => c.fixado).length; U.vit = (U.vit + (act==="vitn"?1:-1) + n) % n; break; }
    case "verTudo": U.tudo = !U.tudo; if (!U.tudo) U.irCol = true; break;
    case "cat": U.cat = el.dataset.cat; U.irCol = !!el.dataset.ir && U.cat !== "all"; U.railZero = true; break;
    case "puc": U.puc = !U.puc; U.railZero = true; break;
    case "rl": case "rr": { const r = $("[data-rail]", root.cert); if (r) r.scrollBy({ left:(act==="rr"?1:-1)*(r.clientWidth+20), behavior:"smooth" }); return; }
    case "limpar": U.cat = "all"; U.puc = false; U.ano = "all"; U.sol = "all"; U.q = ""; U.tudo = false; U.railZero = true; break;
    case "curriculo": {
      const l = certs().sort((a,b) => String(b.data||"").localeCompare(String(a.data||"")));
      if (!l.length) { toast("Ainda não há certificados para listar"); return; }
      const txt = CK.map(k => { const g = l.filter(c => (CAT[c.cat] ? c.cat : "ou") === k); return g.length ? CAT[k].n.toUpperCase() + "\n" + g.map(c => `• ${c.titulo} · ${c.emissor||""}${c.data?" ("+br(c.data)+")":""}${c.horas?" · "+c.horas+"h":""}`).join("\n") : ""; }).filter(Boolean).join("\n\n");
      try { await navigator.clipboard.writeText(txt); toast("Lista copiada. É só colar no currículo."); }
      catch (e) { const t = document.createElement("textarea"); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); toast("Lista copiada."); } catch (x) { toast("Não consegui copiar."); } t.remove(); }
      return;
    }
    case "subir": U.up = { step:1, d:{ cat:"ev", puc:false, fixado:false, complementar:false, sol:"nao" } }; break;
    case "jnFechar": sairJanela(); break;
    case "jnFica": { const u = U.up || U.ed; if (u) u.sair = u.apagar = false; break; }
    case "jnSai": { const u = U.up || U.ed; if (u) { u.sujo = u.busy = u.sair = false; sairJanela(); } break; }
    case "upVoltar": U.up.step--; U.up.dup = false; U.formZero = true; break;
    case "upSeguir": {
      const u = U.up; if (!u || u.busy) return;
      if (u.step === 2) {
        if (!conferir(u)) { render(); return; }
        if (!u.dup && certs().some(c => semAcento(c.titulo).trim() === semAcento(u.d.titulo).trim() && (c.data || "") === (u.d.data || ""))) { u.dup = true; U.formZero = true; break; }
        if (/puc|pontif[ií]cia universidade cat[oó]lica de goi/i.test(u.d.emissor || "") && !u.pucVisto) u.d.puc = true;
      }
      u.dup = false; u.step++; U.formZero = true; break;
    }
    case "fcat": case "fpuc": case "ffix": case "fcomp": case "fsol": {
      const u = U.up || U.ed; if (!u) return; u.sujo = true;
      if (act === "fcat") u.d.cat = el.dataset.cat; else if (act === "fsol") u.d.sol = el.dataset.v;
      else if (act === "fpuc") { u.d.puc = !u.d.puc; u.pucVisto = true; } else if (act === "ffix") u.d.fixado = !u.d.fixado; else u.d.complementar = !u.d.complementar;
      break;
    }
    case "upSalvar": {
      const u = U.up; if (!u || u.salvando) return;
      if (!conferir(u)) { u.step = 2; break; }
      u.salvando = true; render();
      const nid = u.nid || (u.nid = uid());
      const doc = Object.assign(limpo(u.d), { arquivo:u.d.arquivo || null, fotos:[], notas:[], musicas:[], criado:Date.now() });
      if (u.pasta) doc.fotos = fotos().filter(f => f.pasta === u.pasta).map(f => f.id);
      try { await put("certificados", nid, doc, false); if (u.pasta) await put("ftpastas", u.pasta, { certId:nid }); }
      catch (e) { console.error(e); u.salvando = false; render(); toast("Não consegui salvar. Nada se perdeu: tente de novo."); return; }
      S.certs[nid] = Object.assign({ id:nid }, doc);
      U.up = null; U.cert = nid; U.edit = false; U.kxMem = false; U.addMem = null; U.memMenu = false; break;
    }
    case "editar": { const c = S.certs[U.cert]; if (!c) return; U.edit = true; U.formZero = true; U.ed = { id:c.id, d:Object.assign({}, c, { arquivo:c.arquivo ? Object.assign({}, c.arquivo) : null }) }; break; }
    case "salvarEdit": {
      const u = U.ed; if (!u || u.busy || u.salvando) return;
      if (!conferir(u)) { U.formZero = true; render(); return; }
      const o = limpo(u.d); if (u.trocou) { o.arquivo = u.d.arquivo; o.driveId = ""; }
      u.salvando = true; render();
      const ok = await gravar(u.id, o); u.salvando = false;
      if (ok) { U.edit = false; U.ed = null; toast("Certificado atualizado"); } break;
    }
    case "excluirCert": if (U.ed) U.ed.apagar = true; break;
    case "excluirSim": {
      const cid = U.cert, c = S.certs[cid]; if (!c) return; const doc = Object.assign({}, c); delete doc.id;
      try { await del("certificados", cid); } catch (e) { console.error(e); toast("Não consegui excluir. Tente de novo."); return; }
      delete S.certs[cid]; U.cert = null; U.edit = false; U.ed = null;
      toast("Certificado excluído", { t:"Desfazer", f:async () => { try { await put("certificados", cid, doc, false); S.certs[cid] = Object.assign({ id:cid }, doc); render(); } catch (e) { toast("Não consegui trazer de volta"); } } }); break;
    }
    case "addMem": U.addMem = el.dataset.t; U.memMenu = false; delete U.am.cert; break;
    case "cancelMem": U.addMem = null; break;
    case "salvarNota": {
      const t = ($('[data-in="memtxt"]', root.cert) || {}).value || ""; if (!t.trim()) return;
      if (await gravar(U.cert, { notas:(S.certs[U.cert].notas || []).concat([{ tipo:U.addMem, texto:t.trim(), data:today() }]) })) { U.addMem = null; U.kxMem = true; } break;
    }
    case "salvarMus": {
      const m = U.am.cert && U.am.cert.m; if (!m) { toast("Cole o link do Apple Music e toque em Buscar"); return; }
      const c = S.certs[U.cert]; c.musicas = (c.musicas || []).concat([m]);
      await put("certificados", c.id, { musicas:c.musicas }); U.addMem = null; delete U.am.cert; break;
    }
    case "tirarNota": await gravar(U.cert, { notas:(S.certs[U.cert].notas||[]).filter((_,i) => i !== Number(el.dataset.i)) }, "Memória apagada", true); return;
    case "tirarMus": { const c = S.certs[U.cert]; c.musicas = (c.musicas||[]).filter((_,i) => i !== Number(el.dataset.i)); await put("certificados", c.id, { musicas:c.musicas }); break; }
    case "tirarFoto": await gravar(U.cert, { fotos:(S.certs[U.cert].fotos||[]).filter(x => x !== id) }, "Foto tirada do certificado", true); return;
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
      else if (m.target === "pasta") { for (const fid of m.sel) { S.fotos[fid].pasta = U.pasta; await put("fotos", fid, { pasta:U.pasta }); } toast("Fotos colocadas na pasta"); }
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
      U.modal = null; U.pasta = pid; delete U.am.pasta; toast("Pasta guardada"); break;
    }
    case "excluirPasta": { if (!confirm("Excluir esta pasta? As fotos continuam na Fototeca.")) return; const pid = U.modal.p.id; for (const f of fotos().filter(f => f.pasta === pid)) { f.pasta = ""; await put("fotos", f.id, { pasta:"" }); } await del("ftpastas", pid); delete S.pastas[pid]; U.modal = null; U.pasta = null; break; }
    case "abrirPasta": U.pasta = id; U.mostrar = false; U.openRec = null; break;
    case "voltarPastas": U.pasta = null; U.ftab = "pastas"; break;
    case "fixarPasta": { ev.stopPropagation(); const p = S.pastas[id]; p.fixada = !p.fixada; await put("ftpastas", id, { fixada:p.fixada }); break; }
    case "addNaPasta": openPicker({ title:"Adicionar fotos à pasta", only:f => f.pasta !== U.pasta, target:"pasta", hint:"Marque as fotos ou envie novas", upload:true }); return;
    case "abrirCertDaPasta": U.foto = null; U.cert = id; location.hash = "#certificados"; return;
    case "homeFoto": U.foto = id; U.pasta = null; if (pageFromHash() !== "fototeca") { location.hash = "#fototeca"; return; } break;
    case "foto": U.foto = id; break;
    case "fecharFoto": U.foto = null; break;
    case "lbp": case "lbn": {
      const ctx = U.pasta && S.pastas[U.pasta] ? fotosDaPasta(S.pastas[U.pasta]) : fotos().sort(byDate);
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
    if (ev.target.dataset && ev.target.dataset.f && ev.target.closest("[data-form]")) { digitou(ev.target); return; }
    const k = ev.target.dataset && ev.target.dataset.in; if (!k || !ev.target.closest(".cf-root")) return;
    if (k === "q") { U.q = ev.target.value; const r = $("[data-grade]", root.cert); if (r) { r.innerHTML = PX(gradeHtml()); $("[data-mais]", root.cert).innerHTML = PX(maisHtml()); r.parentNode.dataset.n = filtrados().length; caber(root.cert); } const lp = $(".cf-cq-lp", root.cert); if (lp) lp.hidden = !filtrando(); }
    if (k === "tnome" || k === "tart" || k === "tlink") U.tdraft[k] = ev.target.value;
    if (k === "mtxt") { U.mesDraft = { ym:ev.target.dataset.ym, v:ev.target.value }; const c = $("[data-cnt]", root.foto); if (c) c.textContent = ev.target.value.length; }
    if (k === "mpal") { U.palDraft = { ym:ev.target.dataset.ym, v:ev.target.value }; const lb = ev.target.closest("label"); if (lb) lb.classList.toggle("cf-tem", !!ev.target.value); }
    if (k === "mautor") U.mesAutor = ev.target.value;
    if (k === "fq") { U.fq = ev.target.value; if (U.ftab !== "fav") U.ftab = "todas"; clearTimeout(bind.t); bind.t = setTimeout(render, 250); }
  });
  document.addEventListener("focusout", ev => { const k = ev.target.dataset && ev.target.dataset.in; if ((k === "mtxt" || k === "mpal") && ev.target.closest(".cf-root")) salvarCampoMes(ev.target); });
  document.addEventListener("change", async ev => {
    const t = ev.target, k = t.dataset && t.dataset.in; if (!k || !t.closest(".cf-root")) return;
    if (k === "ano") { U.ano = t.value; U.railZero = true; render(); }
    if (k === "fsol") { U.sol = t.value; U.railZero = true; render(); }
    if (k === "ord") { U.ord = t.value; U.railZero = true; render(); }
    if (k === "upasta" && U.up) { U.up.pasta = t.value; U.up.sujo = true; }
    if (k === "capaPdf") {
      const file = t.files && t.files[0], c = S.certs[U.cert]; if (!file || !c) return;
      U.capaErr = null; U.capaBusy = c.id; render();
      const cp = /pdf/i.test(file.type) || /\.pdf$/i.test(file.name || "") ? await capaDoPdf(file) : null;
      U.capaBusy = null;
      if (cp) { c.arquivo = Object.assign({}, c.arquivo, cp); await put("certificados", c.id, { arquivo:c.arquivo }); }
      else U.capaErr = { id:c.id, msg:capaErro || "Não consegui ler esse PDF. Confira se é o arquivo do certificado e tente de novo." };
      render(); return;
    }
    if (k === "arquivo") { const f = t.files && t.files[0]; if (f) await receberArquivo(f); return; }
    if (k === "fotosNovas") {
      const inPicker = !!t.closest(".cf-modal");
      const ids = await enviarFotos(t.files, U.pasta && (!U.modal || U.modal.target === "pasta") ? U.pasta : "");
      if (inPicker && U.modal) { U.modal.sel = U.modal.sel.concat(ids).slice(0, U.modal.max || 999); render(); }
    }
  });
  /* soltar o arquivo em cima da janela de envio */
  ["dragover","dragleave","drop"].forEach(n => document.addEventListener(n, ev => {
    const z = ev.target.closest && ev.target.closest(".cf-cq-jn"); if (!z || !root.cert || !root.cert.contains(z)) return;
    ev.preventDefault(); const d = $(".cf-cq-dz", z); if (d) d.classList.toggle("cf-on", n === "dragover");
    if (n === "drop") { const f = ev.dataTransfer && ev.dataTransfer.files[0]; if (f) receberArquivo(f); }
  }));
  document.addEventListener("keydown", ev => {
    const jan = root.cert && $$('[role="dialog"]', root.cert).pop(), el = ev.target;
    if (el.matches && el.matches(".cf-cq-card,.cf-cq-fi") && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); el.click(); return; }
    if (jan && ev.key === "Tab") {
      const l = $$('button:not([disabled]),a[href],input:not([hidden]),select,textarea', jan).filter(x => x.offsetParent || x.getClientRects().length); if (!l.length) return;
      const pri = l[0], ult = l[l.length - 1], a = document.activeElement;
      if (!jan.contains(a) || (ev.shiftKey && (a === pri || a === jan))) { ev.preventDefault(); (ev.shiftKey ? ult : pri).focus(); }
      else if (!ev.shiftKey && a === ult) { ev.preventDefault(); pri.focus(); }
      return;
    }
    if (U.cert && !U.edit && !U.up && !U.modal && !U.kxZoom && /^Arrow(Left|Right)$/.test(ev.key) && !/INPUT|TEXTAREA|SELECT/.test(el.tagName) && vizinhos().length > 1) {
      const b = $(`[data-act="kxIr"][data-d="${ev.key === "ArrowLeft" ? -1 : 1}"]`, root.cert); if (b) { ev.preventDefault(); b.click(); } return; }
    if (ev.key === "Enter" && el.dataset && el.dataset.f && el.closest("[data-form]")) { ev.preventDefault(); const b = $(".cf-cq-jf .cf-n", root.cert); if (b && !b.disabled) b.click(); return; }
    if (ev.key === "Enter" && ev.target.dataset && ev.target.dataset.in === "mpal") { ev.preventDefault(); ev.target.blur(); return; }
    if (ev.key === "Enter" && ev.target.dataset && ev.target.dataset.hb) { ev.preventDefault(); ev.stopPropagation(); hbBuscar(); return; }
    const ak = ev.key === "Enter" && ev.target.dataset && ev.target.dataset.am;
    if (ak) { ev.preventDefault(); guardarRascunho(); amBuscar(ak); return; }
    if (ev.key !== "Escape") return;
    if (U.kxZoom) U.kxZoom = false; else if (U.modal) U.modal = null; else if (U.foto) U.foto = null; else if (U.mesAberto) { salvarMesAberto(); U.mesAberto = null; U.mesEdit = null; } else if (U.up || (U.edit && U.ed)) sairJanela(); else if (U.cert) { U.cert = null; U.edit = false; } else return;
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
  const watch = (col, key) => DB.collection(col).onSnapshot(s => { const o = {}; s.docs.forEach(d => { const v = d.data(); if (v) o[d.id] = Object.assign({ id:d.id }, v); }); S[key] = o; if (key === "certs") S.ok = true; render(); });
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
