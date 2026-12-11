/* Caixa de mensagens nova do Painel (bloco EMAILS).
   Gmail no site é só leitura: fixar, coração, etiquetas, comentários, "não lido" e prazos ficam no db "emails/estado".
   Lembrete/tarefa a partir do e-mail cria evento no Google Agenda e grava o tipo em "inicio/tipos" (mesmo formato do Início). */
(function () {
"use strict";
if (window.__mlEmails) return; window.__mlEmails = 1;
const ART_TZ = "America/Sao_Paulo";
const P = {
  cartaab: '<path d="M3 10l9-6 9 6v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M3 10l9 6 9-6"/>',
  carta: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  capelo: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
  lupa: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  coracao: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  estrela: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
  mais: '<path d="M12 5v14M5 12h14"/>', esq: '<path d="M15 6l-6 6 6 6"/>', chev: '<path d="M6 9l6 6 6-6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  sino: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  pino: '<path d="M9 4h6l-1 6 3 3H7l3-3z"/><path d="M12 13v7"/>',
  etiq: '<path d="M3 12V4h8l9 9-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
  balao: '<path d="M4 5h16v11H9l-5 4z"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  tarefa: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',
  bandeira: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  pts: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
  att: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  rasc: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', env: '<path d="M21 3 10 14"/><path d="m21 3-7 18-4-7-7-4z"/>',
  spam: '<path d="M12 3 3 19h18z"/><path d="M12 10v4M12 17v.5"/>',
  trofeu: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20h6"/>',
  mala: '<rect x="4" y="7" width="16" height="13" rx="2"/><path d="M9 7V4h6v3M4 12h16"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'
};
const I = (n, c) => '<svg class="ml-i ' + (c || "") + '" viewBox="0 0 24 24">' + (P[n] || "") + "</svg>";
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const un = r => (r && r.payload && typeof r.payload === "object") ? r.payload : r;
const pad = n => String(n).padStart(2, "0");
const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const hojeIso = () => iso(new Date());
const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const MESX = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const SEM = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/* ---------- consultas (as mesmas do Painel antigo, com os filtros novos) ---------- */
const NO_DEBT = '-(dívida OR divida OR débito OR inadimplência OR inadimplente OR negativação OR Serasa OR "em atraso" OR "fatura vencida" OR "pendência financeira" OR "acordo de pagamento" OR renegociação OR cobrança OR boleto OR protesto OR debt OR overdue OR "past due")';
const NO_SHOP = '-(oferta OR desconto OR promoção OR cupom OR "frete grátis" OR "black friday" OR liquidação OR "% off") -from:academia-mail.com -from:skyaccess.com';
const UE_Q = '{from:edu from:ac.uk from:ac.in from:ac.jp from:ac.kr from:ac.nz from:edu.au from:edu.sg from:edu.hk from:ethz.ch from:epfl.ch from:unipv.it from:unibuddy.com from:imatschool.com from:questbridge.org from:jkcf.org from:gocwru.org from:aspireleaders.org from:studentaid.gov from:edx.org from:coursera.org from:meritto.com from:getsmarter.com from:santanderopenacademy.com from:studentsforliberty.org "Knight-Hennessy" "Harvard Summer School" "Harvard Law School" "Tetr" (from:zoom.us Coursera)} -from:edu.br -from:academia-mail.com';
const BOAS_Q = '{label:"University & Education/Boas notícias" subject:(congratulations OR congrats OR shortlisted OR accepted OR admitted OR "been selected" OR "are selected" OR awarded OR "earned a badge" OR "you\'re enrolled" OR "you are enrolled" OR certificate OR "offer of admission" OR "welcome to the program" OR parabéns OR aprovada OR aprovado OR selecionada OR selecionado OR classificada OR certificado OR homologação OR "você foi")} -subject:("welcome to week" OR "prepare-se para o módulo") -in:sent -in:spam -category:promotions -category:social -from:academia-mail.com newer_than:2y';
const OPORT_Q = '{label:"University & Education/Oportunidades" (' + UE_Q + ' subject:(invited OR invitation OR "you\'re invited" OR apply OR application OR webinar OR "information session" OR scholarship OR fellowship OR "call for" OR deadline OR program OR summer OR internship OR "open house" OR inscrições OR edital OR bolsa OR vaga OR chamada))} -subject:(congrats OR congratulations OR "welcome to week" OR "que pena") -in:sent -in:spam -category:promotions newer_than:1y';

/* ---------- o que é ruído (vale para a Em evidência e para o contador do Início) ---------- */
const DEBT_RE = /cobran[cç]a|fatura|boleto|pend[eê]ncia|d[ée]bito|d[ií]vida|inadimpl|negativa[cç]|serasa|em atraso|vencid[ao]|renegocia|acordo de pagamento|pagamento|payment|invoice|overdue|past due|parcela|mensalidade|pix (recebido|enviado|agendado)|cart[aã]o de cr[ée]dito|extrato|reembolso|nota fiscal|seu pedido|pedido (n|#|confirmado|enviado|entregue)|your order|order #|receipt|recibo|compra (aprovada|confirmada|realizada)|farm[aá]cia|drogaria|assinatura (renovada|cancelada)|renova[cç][aã]o autom/i;
const SHOP_RE = /oferta|desconto|promo[cç][aã]o|\bpromo\b|cupom|frete gr[aá]tis|black friday|liquida[cç][aã]o|% ?off|\bsale\b|imperd[ií]vel|[uú]ltimas unidades|aproveite|newsletter|unsubscribe|descadastr/i;
const SHOP_FROM = /(^|[@.])(mkt|marketing|newsletter|news|promo|ofertas|campaign|mailing|email\.|e\.|em\.|info\.)/i;
// Remetentes de cobrança/negociação de dívida, monitoramento de crédito e ruído conhecido.
const FIN_FROM = /acordocerto|acerto\.com|recupera|serasa|muvir|quitaja|limpanome|boavista|spc\b/i;
const RUIDO_RE = /daily digest|posted new notes|resumo di[aá]rio de notifica|nenhum evento programado|upgrade now|approaching your limits|sugest[aã]o de vagas|envie sua candidatura|vagas para voc[eê]|job alert/i;
const RUIDO_FROM = /sugestaovagas|cambly|substack\.com|medium\.com|calendar-notification/i;
const LI_OK = /convid|convite|invit|entrevista|interview|mensagem|message|evento|event|recrutador|recruiter|aceit|accepted your/i;
function textoDe(t) {
  const ms = (t && t.messages) || [];
  const m = ms[ms.length - 1] || {};
  return { m, labels: new Set(ms.flatMap(x => x.labelIds || [])), txt: (m.subject || "") + " " + (m.snippet || ""), from: String(ms[0] && ms[0].sender || m.sender || "").toLowerCase() };
}
function relevante(t) {
  const { labels, txt, from } = textoDe(t);
  if (labels.has("SPAM") || labels.has("TRASH") || labels.has("CATEGORY_PROMOTIONS")) return false;
  if (labels.has("SENT") && !labels.has("INBOX")) return false;
  if (DEBT_RE.test(txt) || SHOP_RE.test(txt)) return false;
  if (FIN_FROM.test(from) || RUIDO_FROM.test(from) || RUIDO_RE.test(txt)) return false;
  if (/linkedin\.com$/.test(from.split("@")[1] || "")) return LI_OK.test(txt) && !/publicou|posted|reagiu|reacted|comentou|commented|visualiz|viewed|vagas|jobs|notifica/i.test(txt);
  if (labels.has("CATEGORY_SOCIAL")) return LI_OK.test(txt);
  if (SHOP_FROM.test(from) && !/edu|gov|jus|pucgoias/.test(from)) return false;
  return true;
}
window.__emailsRelevante = relevante;
const boaNoticia = t => { const { txt, from } = textoDe(t); return !DEBT_RE.test(txt) && !SHOP_RE.test(txt) && !FIN_FROM.test(from); };
const semDebt = t => { const { txt, from } = textoDe(t); return !DEBT_RE.test(txt) && !FIN_FROM.test(from); };

const PASTAS = {
  evid: { n: "Em evidência", ic: "cartaab", q: "in:inbox newer_than:30d -category:promotions", page: 40, filtro: relevante, poll: 120e3,
    regra: "Tudo o que chega pode estar aqui, menos o que é ruído. As 3 fixadas ficam sempre no topo." },
  prazos: { n: "Prazos", ic: "cal", deriv: true,
    regra: "E-mails da Em evidência que pedem algo até uma data. No canto fica a data final; faltando 5 dias ou menos, ela fica vermelha. Aqui, abrir não tira a pendência: ela só sai quando você conclui ou quando a data passa." },
  cor: { n: "Do coração", ic: "coracao", local: true, regra: "Os e-mails que você marcou com o coração. É só seu: não muda nada no Gmail (a estrela do Gmail continua em “Com estrela”)." },
  starred: { g: "Gmail", n: "Com estrela", ic: "estrela", q: "is:starred " + NO_DEBT, page: 25, filtro: semDebt, regra: "Mensagens com estrela no Gmail." },
  drafts: { g: "Gmail", n: "Rascunhos", ic: "rasc", drafts: true, regra: "Rascunhos salvos no Gmail. Para continuar escrevendo, abra no Gmail." },
  sent: { g: "Gmail", n: "Enviados", ic: "env", q: "in:sent", page: 25, sent: true, regra: "Mensagens que você enviou." },
  spam: { g: "Gmail", n: "Spam", ic: "spam", q: "in:spam " + NO_DEBT, page: 25, regra: "O que o Gmail separou como spam (some sozinho depois de 30 dias)." },
  ue: { g: "Organizadas", n: "University & Education", ic: "capelo", q: UE_Q, page: 30, filtro: semDebt, poll: 300e3,
    regra: "Universidades estrangeiras e oportunidades acadêmicas e profissionais de entidades internacionais, de qualquer data." },
  boas: { g: "Organizadas", sub: 1, n: "Boas notícias", ic: "trofeu", q: BOAS_Q, page: 30, filtro: boaNoticia, poll: 300e3,
    regra: "Só conquistas de estudo e de trabalho: aprovações, seleções, bolsas, matrículas, certificados e resultados. Pagamentos, compras, farmácia e cobranças não entram aqui, mesmo quando dizem “aprovado”." },
  oport: { g: "Organizadas", sub: 1, n: "Oportunidades", ic: "mala", q: OPORT_Q + " " + NO_DEBT, page: 30, filtro: semDebt, poll: 300e3,
    regra: "Convites, inscrições, programas, bolsas, editais e webinars de universidades e entidades internacionais." }
};

/* ---------- etiquetas ---------- */
const PAL = [
  { c: "#D58AB8", bg: "#F5E1EE", fg: "#8E2A66" }, { c: "#7FA0D8", bg: "#E2ECF9", fg: "#2E4A8A" }, { c: "#A78BD4", bg: "#E7DEF5", fg: "#5B3F8C" },
  { c: "#8F97E6", bg: "#E4E6FB", fg: "#3F48A0" }, { c: "#7FB0CF", bg: "#E3EEF5", fg: "#2F5B78" }, { c: "#9AA3C2", bg: "#E9ECF4", fg: "#3E4A6B" }];
const corDe = c => PAL.find(p => p.c === c) || PAL[5];
const ETQ_PADRAO = [{ id: "fac", n: "Faculdade", c: "#7FA0D8" }, { id: "est", n: "Estágio", c: "#A78BD4" }, { id: "int", n: "Intercâmbio", c: "#8F97E6" }, { id: "doc", n: "Documentos", c: "#7FB0CF" }, { id: "pes", n: "Pessoal", c: "#D58AB8" }];
const tagHtml = e => { const p = corDe(e.c); return '<span class="ml-tag" style="background:' + p.bg + ";color:" + p.fg + '">' + esc(e.n) + "</span>"; };

/* ---------- estado ---------- */
let DB = null, REF = null, salvarT = 0;
const E = { abertos: {}, naoLidos: {}, fix: [], cor: {}, tags: {}, etiquetas: ETQ_PADRAO.slice(), comentarios: {}, prazos: {}, meta: {} };
const ST = { pasta: "evid", etq: null, aberto: null, listas: {}, prox: {}, carr: {}, erro: {}, sync: {}, busca: "", buscaOn: false, pop: null, com: false, full: {}, cals: null, toast: null, abrirCom: {}, extra: {} };
let BOX = null;

function salvar() {
  clearTimeout(salvarT);
  salvarT = setTimeout(() => {
    const v = JSON.parse(JSON.stringify(E)); v.atualizado = Date.now();
    if (REF) REF.set(v).catch(e => { console.error("emails: salvar", e); toast("Não consegui salvar agora. Tente de novo."); });
    else try { localStorage.setItem("ml:estado", JSON.stringify(v)); } catch (e) {}
  }, 350);
}
async function mcp() { try { return await window.claude.use("mcp"); } catch (e) { return null; } }

/* ---------- itens ---------- */
function nomeDe(m, sent) {
  const nomes = m.addressDisplayNames || [];
  const alvo = sent ? (m.toRecipients || [])[0] : m.sender;
  const n = nomes.find(x => x && x.emailAddress && alvo && x.emailAddress.toLowerCase() === String(alvo).toLowerCase());
  if (n && n.displayName) return n.displayName.replace(/^"|"$/g, "");
  return String(alvo || "—").split("@")[0];
}
const decode = s => { const t = document.createElement("textarea"); t.innerHTML = String(s || ""); return t.value; };
function item(t, f) {
  const ms = t.messages || []; const m = ms[ms.length - 1] || {}; const m0 = ms[0] || m;
  const labels = new Set(ms.flatMap(x => x.labelIds || []));
  return { id: t.id, subject: decode(m.subject || m0.subject) || "(sem assunto)", snippet: decode(m.snippet), from: (f && f.sent ? "Para: " : "") + nomeDe(f && f.sent ? m : m0, f && f.sent),
    sender: m0.sender || "", date: m.date, unread: labels.has("UNREAD"), starred: labels.has("STARRED"), count: t.messageCount || ms.length,
    url: t.viewUrl || "https://mail.google.com/mail/u/0/#all/" + t.id, raw: t };
}
function itemRasc(d) {
  return { id: d.messageId || d.id, threadId: d.threadId, draft: true, subject: decode(d.subject) || "(sem assunto)", snippet: decode(d.snippet || ""), from: "Para: " + ((d.toRecipients || [])[0] || "(sem destinatário)"),
    date: d.date, unread: false, url: d.viewUrl || "https://mail.google.com/mail/#drafts" };
}
const pendente = it => !!(it && ((it.unread && !E.abertos[it.id]) || E.naoLidos[it.id]));
function guardaMeta(it) { if (!it || it.draft) return; E.meta[it.id] = { s: it.subject, sn: (it.snippet || "").slice(0, 160), de: it.from, dt: it.date, u: it.url, se: it.sender }; }
function itemDaMeta(id) { const m = E.meta[id]; if (!m) return null; return { id, subject: m.s, snippet: m.sn, from: m.de, date: m.dt, url: m.u, sender: m.se, unread: false, meta: 1 }; }
function acharItem(id) {
  for (const k in ST.listas) { const x = (ST.listas[k] || []).find(i => i.id === id); if (x) return x; }
  return itemDaMeta(id);
}
function dataCurta(s) {
  const d = new Date(s); if (isNaN(d)) return "";
  const h = new Date(); if (iso(d) === iso(h)) return pad(d.getHours()) + ":" + pad(d.getMinutes());
  const o = new Date(h); o.setDate(o.getDate() - 1); if (iso(d) === iso(o)) return "ontem";
  if (d.getFullYear() === h.getFullYear()) return d.getDate() + " " + MES[d.getMonth()];
  return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear();
}
function dataLonga(s) { const d = new Date(s); if (isNaN(d)) return ""; return SEM[d.getDay()] + ", " + d.getDate() + " de " + MESX[d.getMonth()] + " de " + d.getFullYear() + ", " + pad(d.getHours()) + ":" + pad(d.getMinutes()); }

/* ---------- prazos: acha a data final no texto ---------- */
const PRAZO_RE = /prazo|at[ée] (o dia |dia )?\d|at[ée] \d|deadline|due|until|by (jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d)|encerra|vence|venc|inscri[cç][oõ]es|submit|envi[ae]r? at[ée]|entreg[ae]r? at[ée]|data limite|last day|closes|closing|expira|expires|convoca|compare[cç]a|comparecer|entrevista|interview|matr[ií]cula|rematr[ií]cula|devolu[cç][aã]o/i;
const MESES = { jan: 0, janeiro: 0, january: 0, fev: 1, fevereiro: 1, feb: 1, february: 1, mar: 2, "março": 2, marco: 2, march: 2, abr: 3, abril: 3, apr: 3, april: 3, mai: 4, maio: 4, may: 4, jun: 5, junho: 5, june: 5, jul: 6, julho: 6, july: 6, ago: 7, agosto: 7, aug: 7, august: 7, set: 8, setembro: 8, sep: 8, sept: 8, september: 8, out: 9, outubro: 9, oct: 9, october: 9, nov: 10, novembro: 10, november: 10, dez: 11, dezembro: 11, dec: 11, december: 11 };
function acharPrazo(texto, base) {
  const t = String(texto || ""); if (!PRAZO_RE.test(t)) return null;
  const b = new Date(base || Date.now()); if (isNaN(b)) return null;
  const ach = [], perto = [];
  // Data logo depois de "até / by / deadline / prazo…" vale mais que qualquer outra data do texto.
  const KW = /(?<![a-zà-ú])(prazo|deadline|due|until|by|at[ée]|encerra|vence|data limite|last day|closes|expira|inscri[cç][oõ]es)(?![a-zà-ú])/gi;
  const kws = []; let k; while ((k = KW.exec(t))) kws.push(k.index + k[0].length);
  let pos = 0, len = 0;
  const mk = (d, m, y) => {
    if (!(m >= 0 && m < 12 && d >= 1 && d <= 31)) return;
    let ano = y ? (y < 100 ? 2000 + y : y) : b.getFullYear();
    let dt = new Date(ano, m, d);
    if (!y && dt < new Date(b.getFullYear(), b.getMonth(), b.getDate() - 20)) dt = new Date(ano + 1, m, d);
    if (dt.getMonth() !== m) return;
    const lim = new Date(b); lim.setFullYear(lim.getFullYear() + 1);
    if (dt >= new Date(b.getFullYear(), b.getMonth(), b.getDate() - 1) && dt <= lim) ach.push({ dt, pos, fim: pos + len });
  };
  let r;
  const re1 = /\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/g; while ((r = re1.exec(t))) (pos = r.index, len = r[0].length, mk(+r[1], +r[2] - 1, r[3] ? +r[3] : 0));
  const re2 = /\b(\d{1,2})(?:º)? de ([a-zç]+)(?: de (\d{4}))?/gi; while ((r = re2.exec(t))) { pos = r.index; len = r[0].length; const m = MESES[norm(r[2])]; if (m != null) mk(+r[1], m, r[3] ? +r[3] : 0); }
  const re3 = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.? (\d{1,2})(?:st|nd|rd|th)?(?:,? (\d{4}))?/gi; while ((r = re3.exec(t))) { pos = r.index; len = r[0].length; const m = MESES[norm(r[1])]; if (m != null) mk(+r[2], m, r[3] ? +r[3] : 0); }
  const re4 = /\b(\d{1,2})(?:st|nd|rd|th)? (january|february|march|april|may|june|july|august|september|october|november|december)(?:,? (\d{4}))?/gi; while ((r = re4.exec(t))) (pos = r.index, len = r[0].length, mk(+r[1], MESES[norm(r[2])], r[3] ? +r[3] : 0));
  if (!ach.length) return null;
  ach.sort((a, c) => a.pos - c.pos);
  // Para cada palavra de prazo, a primeira data logo depois dela; se vier um intervalo ("10/12 a 22/12"), vale a data final.
  kws.forEach(e => {
    let i = ach.findIndex(x => x.pos >= e && x.pos - e <= 25); if (i < 0) return;
    while (ach[i + 1] && ach[i + 1].pos - ach[i].fim <= 6 && /^\s*(a|até|ate|to|through|-|–|—)\s*$/i.test(t.slice(ach[i].fim, ach[i + 1].pos))) i++;
    perto.push(ach[i].dt);
  });
  const usa = perto.length ? perto : ach.map(x => x.dt);
  usa.sort((a, c) => c - a);
  return iso(usa[0]);
}
function marcarPrazoAuto(it, texto) {
  if (!it || it.draft) return;
  const cur = E.prazos[it.id];
  if (cur && (cur.mao || cur.feito || cur.nao)) return;
  const d = acharPrazo(texto || (it.subject + " " + it.snippet), it.date);
  if (d && (!cur || cur.data !== d)) { E.prazos[it.id] = { data: d, auto: 1 }; guardaMeta(it); salvar(); }
}
const diasAte = d => Math.round((new Date(d + "T12:00:00") - new Date(hojeIso() + "T12:00:00")) / 864e5);
const prazoCurto = d => d.slice(8, 10) + "/" + d.slice(5, 7);
function prazosAbertos() { return Object.keys(E.prazos).filter(id => { const p = E.prazos[id]; return p && p.data && !p.feito && !p.nao && diasAte(p.data) >= 0; }); }

/* ---------- Gmail ---------- */
async function carregar(k, mais) {
  const f = PASTAS[k]; if (!f || f.deriv || f.local) return;
  if (ST.carr[k]) return; ST.carr[k] = 1; ST.erro[k] = ""; if (!mais) render();
  try {
    const m = await mcp(); if (!m) throw new Error("sem conexão");
    let novos;
    if (f.drafts) {
      const r = un(await m.callTool("Gmail", "list_drafts", { pageSize: f.page || 25, pageToken: mais ? ST.prox[k] : undefined }));
      novos = ((r && r.drafts) || []).map(itemRasc); ST.prox[k] = r && r.nextPageToken;
    } else {
      const r = un(await m.callTool("Gmail", "search_threads", { query: f.q, pageSize: f.page || 25, pageToken: mais ? ST.prox[k] : undefined }));
      const th = (r && r.threads) || [];
      novos = th.filter(t => !f.filtro || f.filtro(t)).map(t => item(t, f)); ST.prox[k] = r && r.nextPageToken;
    }
    ST.listas[k] = mais ? (ST.listas[k] || []).concat(novos.filter(n => !(ST.listas[k] || []).some(o => o.id === n.id))) : novos;
    ST.sync[k] = new Date();
    if (k === "evid") { novos.forEach(it => { marcarPrazoAuto(it); if (E.fix.includes(it.id) || E.cor[it.id] || (E.tags[it.id] || []).length) guardaMeta(it); }); badge(); }
  } catch (e) {
    console.error("emails: " + k, e);
    ST.erro[k] = /rate|limite|calma/i.test(String(e && (e.code || e.message))) ? "O Gmail pediu um tempinho. Tento de novo sozinho em instantes." : "Não consegui falar com o Gmail agora.";
    if (/rate/i.test(String(e && (e.code || e.message)))) setTimeout(() => carregar(k), 20e3);
  }
  ST.carr[k] = 0; render();
}
async function abrirConversa(id) {
  ST.aberto = id; ST.com = !!ST.abrirCom[id]; ST.pop = null;
  const it = acharItem(id);
  if (it && !it.draft) { E.abertos[id] = Date.now(); delete E.naoLidos[id]; guardaMeta(it); salvar(); badge(); }
  render();
  const bx = BOX && BOX.querySelector(".ml-leit"); if (bx) bx.scrollTop = 0;
  if (ST.full[id] || (it && it.draft)) return;
  try {
    const m = await mcp(); if (!m) throw new Error("sem conexão");
    let r;
    for (let tent = 0; ; tent++) {
      try { r = un(await m.callTool("Gmail", "get_thread", { threadId: id, messageFormat: "FULL_CONTENT" })); break; }
      catch (e) { if (tent < 2) { await new Promise(ok => setTimeout(ok, 6e3 * (tent + 1))); if (ST.aberto !== id) return; continue; } throw e; }
    }
    ST.full[id] = r || { messages: [] };
    const ms = (r && r.messages) || []; const ult = ms[ms.length - 1];
    if (it && ult) marcarPrazoAuto(it, (ult.subject || "") + "\n" + String(ult.plaintextBody || "").slice(0, 6000));
  } catch (e) { console.error("emails: abrir", e); ST.full[id] = { erro: 1, messages: [] }; }
  if (ST.aberto === id) render();
}

/* ---------- corpo bonito a partir do texto ---------- */
function linkar(s) {
  // s já escapado. "texto <url>" vira um botão com o texto; url solta vira botão com o domínio.
  s = s.replace(/([^\n&<>]{2,60}?)\s*&lt;(https?:\/\/[^\s&]+(?:&amp;[^\s&]+)*)&gt;/g, (a, txt, u) => { const m = txt.match(/^(?:(?:amp|gt|lt|quot|#\d+);\s*)+/); const pre = m ? "&" + m[0] : ""; txt = (m ? txt.slice(m[0].length) : txt).trim(); return (m ? pre.slice(1) : "") + (txt.length > 1 ? chip(u, txt) : " " + chip(u)); });
  s = s.replace(/&lt;(https?:\/\/[^\s]+?)&gt;/g, (a, u) => chip(u));
  s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, (a, p, u) => p + chip(u));
  s = s.replace(/(^|[\s(])([\w.+-]+@[\w-]+\.[\w.-]+)/g, (a, p, e) => p + '<a class="ml-lk" href="mailto:' + e + '" target="_blank" rel="noopener">' + e + "</a>");
  return s;
}
function chip(u, txt) {
  const real = u.replace(/&amp;/g, "&");
  let dom = ""; try { dom = new URL(real).hostname.replace(/^www\./, ""); } catch (e) { dom = "link"; }
  const rot = txt && txt.length > 1 && !/^https?:/.test(txt) ? txt.replace(/[:\-–]$/, "").trim() + " · " + dom : dom;
  return '<a class="ml-lk" href="' + esc(real) + '" target="_blank" rel="noopener">' + I("link") + esc(decode(rot)) + "</a>";
}
function corpoHtml(txt) {
  let t = String(txt || "").replace(/\r\n?/g, "\n").replace(/ /g, " ").replace(/\[image:[^\]]*\]/gi, "").replace(/[ \t]+\n/g, "\n");
  let citado = "";
  const ci = t.search(/\n(On .{5,200}wrote:|Em .{5,200}escreveu:|-{2,}\s*Original Message|-{2,}\s*Mensagem original|De: .+\n(Enviad|Data|Sent))/);
  if (ci > 40) { citado = t.slice(ci).trim(); t = t.slice(0, ci); }
  t = t.split("\n").filter(l => !/^\s*>/.test(l)).join("\n");
  let ass = "";
  const ai = t.search(/\n-- ?\n/); if (ai > 40) { ass = t.slice(ai).replace(/^\n-- ?\n/, ""); t = t.slice(0, ai); }
  if (!/\n/.test(t.trim()) && t.length > 400) t = t.replace(/([.!?])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ])/g, "$1\n\n");
  const blocos = t.split(/\n\s*\n+/).map(b => b.trim()).filter(Boolean);
  let h = "";
  blocos.forEach((b, i) => {
    const ls = b.split("\n").map(l => l.replace(/\s{3,}/g, " ").trim()).filter(Boolean);
    if (ls.length && ls.every(l => /^([-•*·▪●]|\d+[.)])\s+/.test(l))) {
      h += "<ul>" + ls.map(l => "<li>" + linkar(esc(l.replace(/^([-•*·▪●]|\d+[.)])\s+/, ""))) + "</li>").join("") + "</ul>";
    } else {
      // Linhas quebradas no meio da frase (e-mails com quebra fixa) voltam a ser uma só.
      const jun = [];
      ls.forEach(l => { const ant = jun[jun.length - 1]; if (ant && !/[.!?:;]["”)*]?$/.test(ant) && /^[a-zà-ú0-9(“"]/.test(l)) jun[jun.length - 1] = ant + " " + l; else jun.push(l); });
      const html = jun.map(l => linkar(esc(l))).join("<br>");
      h += "<p" + (i === 0 && ls.length === 1 && b.length < 60 && /,$|:$|^(ol[aá]|oi|prezad|caro|cara|dear|hi|hello|bom dia|boa tarde|boa noite)/i.test(b) ? ' class="ml-saud"' : "") + ">" + html + "</p>";
    }
  });
  if (!h) h = '<p style="color:#6A6F86">Este e-mail não tem texto (pode ser só imagem). Abra no Gmail para ver.</p>';
  if (ass) h += '<p class="ml-ass">' + ass.split("\n").map(l => linkar(esc(l.trim()))).filter(Boolean).join("<br>") + "</p>";
  if (citado) h += '<button class="ml-cit" data-ml="citado">' + I("pts") + 'Mostrar mensagem anterior</button><div class="ml-citt" hidden>' + linkar(esc(citado.slice(0, 8000))) + "</div>";
  return h;
}

/* ---------- desenho ---------- */
function contagem(k) {
  if (k === "evid") return (ST.listas.evid || []).filter(pendente).length;
  if (k === "prazos") return prazosAbertos().filter(id => diasAte(E.prazos[id].data) <= 5).length;
  if (k === "boas") return (ST.listas.boas || []).filter(pendente).length;
  return 0;
}
function pastasHtml() {
  let h = "", g = "";
  for (const k in PASTAS) {
    const f = PASTAS[k];
    if (f.g && f.g !== g) { g = f.g; h += '<div class="ml-grp">' + g + "</div>"; }
    const c = contagem(k);
    h += '<button data-ml="pasta" data-k="' + k + '" class="' + (f.sub ? "ml-sub " : "") + (ST.pasta === k && !ST.etq ? "ml-on" : "") + '">' + I(f.ic) + "<span>" + f.n + "</span>" + (c ? '<span class="ml-n">' + c + "</span>" : "") + "</button>";
  }
  h += '<div class="ml-grp">Minhas etiquetas</div><div class="ml-etqs">' + E.etiquetas.map(e => { const p = corDe(e.c); return '<button data-ml="etq" data-id="' + e.id + '" class="' + (ST.etq === e.id ? "ml-on" : "") + '" style="background:' + p.bg + ";color:" + p.fg + '"><i style="background:' + e.c + '"></i>' + esc(e.n) + "</button>"; }).join("") +
    '<button class="ml-nv" data-ml="nova-etq">+ Nova</button></div>';
  return h;
}
function linha(it, o) {
  o = o || {};
  const ic = [];
  const nc = (E.comentarios[it.id] || []).length;
  if (nc) ic.push('<span class="ml-ico" title="' + nc + ' comentário(s)">' + I("balao") + nc + "</span>");
  if (E.cor[it.id]) ic.push('<span class="ml-ico" title="Do coração">' + I("coracao", "ml-cheio") + "</span>");
  const tg = (E.tags[it.id] || []).map(id => E.etiquetas.find(e => e.id === id)).filter(Boolean).slice(0, 2).map(tagHtml).join("");
  let dir;
  if (o.prazo) { const p = E.prazos[it.id]; const d = diasAte(p.data); dir = '<span class="ml-prazo' + (p.feito || d < 0 ? " ml-ok" : d <= 5 ? " ml-urg" : "") + '" title="' + (p.feito ? "Concluído" : d < 0 ? "Prazo encerrado" : d === 0 ? "É hoje" : "Faltam " + d + " dia(s)") + '">' + prazoCurto(p.data) + "</span>"; }
  else dir = '<span class="ml-dt">' + esc(dataCurta(it.date)) + "</span>";
  const novo = o.prazo ? false : pendente(it);
  const feito = o.prazo && (E.prazos[it.id].feito || diasAte(E.prazos[it.id].data) < 0);
  return '<button class="ml-row' + (novo ? " ml-novo" : "") + (E.fix.includes(it.id) ? " ml-fix" : "") + (feito ? " ml-feito" : "") + '" data-ml="abrir" data-id="' + esc(it.draft ? it.threadId || it.id : it.id) + '"' + (it.draft ? ' data-url="' + esc(it.url) + '"' : "") + ">" +
    '<span class="ml-dot' + (novo ? "" : " ml-no") + '"></span><span class="ml-de">' + esc(it.from) + '</span><span class="ml-meio"><span class="ml-as">' + esc(it.subject) + "</span>" + (it.snippet ? '<span class="ml-sn">— ' + esc(it.snippet) + "</span>" : "") + "</span>" +
    '<span class="ml-tgs">' + tg + '</span><span class="ml-ics">' + ic.join("") + '</span><span class="ml-fim">' + dir + "</span></button>";
}
function filtraBusca(l) {
  const q = norm(ST.busca).trim(); if (!q) return l;
  return l.filter(it => norm(it.from + " " + it.subject + " " + it.snippet).includes(q));
}
function listaHtml() {
  const k = ST.pasta, f = PASTAS[k];
  let tit = f.n, regra = f.regra, corpo = "", extra = "";
  if (ST.etq) {
    const e = E.etiquetas.find(x => x.id === ST.etq) || { n: "Etiqueta" };
    tit = e.n; regra = "E-mails com esta etiqueta. A etiqueta é só do Painel; no Gmail nada muda.";
    const ids = Object.keys(E.tags).filter(id => (E.tags[id] || []).includes(ST.etq));
    const l = filtraBusca(ids.map(acharItem).filter(Boolean).sort((a, b) => new Date(b.date) - new Date(a.date)));
    corpo = l.length ? l.map(it => linha(it)).join("") : '<div class="ml-vazio">Nenhum e-mail com esta etiqueta ainda.<br>Abra um e-mail e toque em <b>Etiquetas</b>.</div>' +
      '<div style="text-align:center"><button class="ml-btn" data-ml="apagar-etq">Apagar esta etiqueta</button></div>';
  } else if (k === "evid") {
    extra = '<div class="ml-filtros"><span class="ml-fora">Promoções</span><span class="ml-fora">Publicidade</span><span class="ml-fora">Cobranças e pendências</span><span class="ml-fora">Publicações aleatórias do LinkedIn</span><span>Convites do LinkedIn ficam</span></div>';
    const todos = filtraBusca(ST.listas.evid || []);
    const fx = E.fix.map(id => todos.find(i => i.id === id) || (ST.busca ? null : itemDaMeta(id))).filter(Boolean);
    const rs = todos.filter(i => !E.fix.includes(i.id));
    if (fx.length) corpo += '<div class="ml-sep">' + I("pino") + "Fixados · " + fx.length + " de 3</div>" + fx.map(it => linha(it)).join("") + '<div class="ml-sep">Recentes</div>';
    corpo += rs.map(it => linha(it)).join("");
  } else if (k === "prazos") {
    const ids = Object.keys(E.prazos).filter(id => E.prazos[id] && E.prazos[id].data && !E.prazos[id].nao);
    const its = ids.map(id => acharItem(id)).filter(Boolean);
    const ab = filtraBusca(its.filter(it => !E.prazos[it.id].feito && diasAte(E.prazos[it.id].data) >= 0)).sort((a, b) => E.prazos[a.id].data.localeCompare(E.prazos[b.id].data));
    const fe = filtraBusca(its.filter(it => E.prazos[it.id].feito || diasAte(E.prazos[it.id].data) < 0)).sort((a, b) => E.prazos[b.id].data.localeCompare(E.prazos[a.id].data)).slice(0, ST.extra.prazos ? 50 : 5);
    corpo = ab.map(it => linha(it, { prazo: 1 })).join("") || '<div class="ml-vazio">Nenhum prazo em aberto. Quando um e-mail da Em evidência pedir algo até uma data, ele aparece aqui sozinho.<br>Você também pode marcar um prazo à mão no menu ⋯ do e-mail.</div>';
    if (fe.length) corpo += '<div class="ml-sep">' + I("check") + "Concluídos e encerrados</div>" + fe.map(it => linha(it, { prazo: 1 })).join("");
  } else if (k === "cor") {
    const l = filtraBusca(Object.keys(E.cor).map(acharItem).filter(Boolean).sort((a, b) => (E.cor[b.id] || 0) - (E.cor[a.id] || 0)));
    corpo = l.map(it => linha(it)).join("") || '<div class="ml-vazio">Nada no coração ainda. Abra um e-mail e toque no coração.</div>';
  } else {
    const l = filtraBusca(ST.listas[k] || []);
    corpo = l.map(it => linha(it)).join("");
    if (!l.length && !ST.carr[k] && ST.listas[k]) corpo = '<div class="ml-vazio">Nada por aqui.</div>';
  }
  if (!ST.etq && !f.deriv && !f.local) {
    if (ST.carr[k] && !(ST.listas[k] || []).length) corpo = '<div class="ml-vazio">Buscando no Gmail…</div>';
    if (ST.erro[k]) corpo = '<div class="ml-vazio">' + esc(ST.erro[k]) + "</div>" + corpo;
  }
  if (k === "evid" && !ST.etq && (ST.listas.evid || []).length === 0 && !ST.carr.evid && !ST.erro.evid && ST.listas.evid) corpo = '<div class="ml-vazio">Nada pedindo a sua atenção agora.</div>';
  const sync = ST.sync[ST.etq ? "evid" : k];
  const pe = (!ST.etq && (f.deriv || f.local)) ? (k === "prazos" ? '<button data-ml="mais-prazos">' + (ST.extra.prazos ? "Ver menos" : "Ver anteriores") + "</button>" : "") :
    (!ST.etq && ST.prox[k] ? '<button data-ml="mais">' + (ST.carr[k] ? "Carregando…" : "Ver anteriores") + "</button>" : "");
  return '<div class="ml-head"><div class="ml-l1"><h2>' + esc(tit) + '</h2><div class="ml-acts"><button class="ml-ib" data-ml="busca" title="Buscar" aria-label="Buscar">' + I("lupa") + '</button><button class="ml-ib" data-ml="atualizar" title="Atualizar" aria-label="Atualizar">' + I("att") + "</button></div></div>" +
    (ST.buscaOn ? '<div class="ml-busca"><input data-ml-in="busca" placeholder="Buscar nesta lista (remetente, assunto ou trecho)" value="' + esc(ST.busca) + '"></div>' : "") +
    '<p class="ml-regra">' + esc(regra) + "</p>" + extra + '</div><div class="ml-lista">' + corpo + '</div><div class="ml-foot"><span>' +
    (sync ? "Sincronizado às " + pad(sync.getHours()) + ":" + pad(sync.getMinutes()) + " · atualiza sozinho" : "Guardado no Painel") + "</span>" + pe + "</div>";
}
function abertoHtml() {
  const id = ST.aberto; const it = acharItem(id) || { id, subject: "", from: "", url: "https://mail.google.com/mail/u/0/#all/" + id };
  const full = ST.full[id]; const ms = (full && full.messages) || [];
  const ult = ms[ms.length - 1];
  const fixo = E.fix.includes(id), cor = !!E.cor[id];
  const coms = E.comentarios[id] || [];
  const tags = (E.tags[id] || []).map(t => E.etiquetas.find(e => e.id === t)).filter(Boolean);
  const pz = E.prazos[id] && !E.prazos[id].nao ? E.prazos[id] : null;
  const de = ult ? nomeDe(ult) : it.from; const mail = ult ? ult.sender : it.sender;
  const ini = String(de || "?").replace(/[^A-Za-zÀ-ú ]/g, "").trim().split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase() || "?";
  let faixa = "";
  if (pz) {
    const d = diasAte(pz.data);
    const txt = pz.feito ? "concluído. Ele fica riscado em Prazos." : d < 0 ? "a data já passou." : d === 0 ? "é hoje." : "falta" + (d > 1 ? "m " : " ") + d + " dia" + (d > 1 ? "s" : "") + ". Ele está na aba Prazos e só sai de lá quando você concluir.";
    faixa = '<div class="ml-faixa' + (pz.feito ? " ml-feita" : d <= 5 && d >= 0 ? " ml-urg" : "") + '">' + I("cal") + "<span><b>Prazo: " + prazoCurto(pz.data) + "</b> · " + txt + "</span>" +
      (pz.feito ? '<button class="ml-btn" data-ml="desconcluir">Desfazer</button>' : '<button class="ml-btn" data-ml="concluir">' + I("check") + "Concluir</button>") + "</div>";
  }
  let corpo;
  if (it.draft) corpo = '<div class="ml-corpo"><p>Rascunho salvo no Gmail.</p><a class="ml-btn ml-pri" href="' + esc(it.url) + '" target="_blank" rel="noopener">' + I("ext") + "Continuar no Gmail</a></div>";
  else if (!full) corpo = '<div class="ml-carr">Abrindo o e-mail…</div>';
  else if (full.erro) corpo = '<div class="ml-corpo"><p>Não consegui buscar este e-mail agora. <button class="ml-lk" data-ml="retentar">Tentar de novo</button></p><a class="ml-btn" href="' + esc(it.url) + '" target="_blank" rel="noopener">' + I("ext") + "Abrir no Gmail</a></div>";
  else {
    const ant = ms.slice(0, -1);
    corpo = (ant.length ? '<div class="ml-outras">' + ant.map((m, i) => '<button class="ml-om" data-ml="msg" data-i="' + i + '"><span class="ml-av">' + esc((nomeDe(m)[0] || "?").toUpperCase()) + "</span><b>" + esc(nomeDe(m)) + "</b><span>" + esc(decode(m.snippet)) + '</span><small style="color:#6A6F86">' + esc(dataCurta(m.date)) + "</small></button>" +
      '<div class="ml-corpo" data-msg="' + i + '" hidden>' + corpoHtml(m.plaintextBody) + "</div>").join("") + "</div>" : "") +
      '<div class="ml-corpo">' + corpoHtml(ult && ult.plaintextBody) + "</div>";
  }
  const pcom = ST.com ? '<div class="ml-pcom"><div class="ml-hd">' + I("balao") + '<h5>Meus comentários</h5><button class="ml-ib" data-ml="fechar-com" aria-label="Fechar">' + I("x") + '</button></div><p class="ml-dica">Só você vê. Toque num comentário para abrir inteiro.</p>' +
    '<div class="ml-cl">' + (coms.length ? coms.map((c, i) => '<div class="ml-c' + (ST.abrirCom[id + ":" + i] ? "" : " ml-fech") + '" data-ml="com-abrir" data-i="' + i + '"><div class="ml-t">' + esc(dataCurta(c.em)) + '<button class="ml-x" data-ml="com-apagar" data-i="' + i + '">apagar</button></div><p>' + esc(c.t) + "</p></div>").join("") : '<p class="ml-dica" style="margin:0">Nenhum comentário ainda.</p>') + "</div>" +
    '<textarea data-ml-in="com" placeholder="Escreva um comentário…"></textarea><button class="ml-btn ml-pri" data-ml="com-add">' + I("mais") + "Adicionar comentário</button></div>" : "";
  return '<div class="ml-aberto"><div class="ml-barra">' +
    '<button class="ml-tb" data-ml="voltar">' + I("esq") + "<span>Voltar</span></button><span class=\"ml-div\"></span>" +
    '<button class="ml-tb' + (fixo ? " ml-on" : "") + '" data-ml="fixar" title="' + (fixo ? "Desafixar" : "Fixar no topo (até 3)") + '">' + I("pino") + "<span>" + (fixo ? "Fixado" : "Fixar") + "</span></button>" +
    '<button class="ml-tb' + (cor ? " ml-on" : "") + '" data-ml="coracao" title="Do coração">' + I("coracao") + "<span>Coração</span></button>" +
    '<button class="ml-tb" data-ml="etiquetas">' + I("etiq") + "<span>Etiquetas</span></button>" +
    '<button class="ml-tb" data-ml="lembrete">' + I("sino") + "<span>Lembrete</span></button>" +
    '<button class="ml-tb" data-ml="comentar">' + I("balao") + "<span>Comentar</span></button>" +
    '<button class="ml-tb" data-ml="naolido">' + I("carta") + "<span>Não lido</span></button>" +
    '<span class="ml-esp"></span><a class="ml-tb" href="' + esc(it.url) + '" target="_blank" rel="noopener">' + I("ext") + "<span>Abrir no Gmail</span></a>" +
    '<button class="ml-tb" data-ml="menu" aria-label="Mais opções">' + I("pts") + "</button></div>" +
    '<div class="ml-leit' + (ST.com ? " ml-comabre" : "") + '">' + (coms.length ? '<button class="ml-coment" data-ml="comentar" title="' + coms.length + ' comentário(s) seu(s)">' + I("balao") + coms.length + "</button>" : "") +
    '<div class="ml-cab"><div class="ml-av">' + esc(ini) + '</div><div class="ml-q"><h3>' + esc(it.subject || (ult && decode(ult.subject)) || "") + "</h3>" +
    '<div class="ml-who"><b>' + esc(de) + "</b> " + (mail ? "<small>&lt;" + esc(mail) + "&gt;</small>" : "") + "</div>" +
    '<div class="ml-who"><small>' + esc(dataLonga((ult && ult.date) || it.date)) + (ms.length > 1 ? " · " + ms.length + " mensagens" : "") + "</small></div>" +
    (tags.length ? '<div class="ml-tags">' + tags.map(tagHtml).join("") + "</div>" : "") + "</div></div>" + faixa +
    '<div class="ml-carea"><div>' + corpo + "</div>" + pcom + "</div></div>" + popHtml() + "</div>";
}
function popHtml() {
  if (ST.pop === "etq") {
    const on = E.tags[ST.aberto] || [];
    return '<div class="ml-pop ml-ptag" style="left:' + (ST.popX || 300) + 'px;top:54px"><h5>Etiquetas</h5><div class="ml-tl">' +
      E.etiquetas.map(e => '<button data-ml="tag-tog" data-id="' + e.id + '"><span class="ml-ck' + (on.includes(e.id) ? " ml-on" : "") + '">' + (on.includes(e.id) ? I("check") : "") + '</span><i class="ml-bol" style="background:' + e.c + '"></i>' + esc(e.n) + "</button>").join("") +
      '</div><div class="ml-nova"><input data-ml-in="nova-etq" placeholder="Nova etiqueta…" maxlength="24"><div class="ml-cores">' +
      PAL.map((p, i) => '<button data-ml="cor-etq" data-i="' + i + '" class="' + ((ST.corEtq || 0) === i ? "ml-on" : "") + '" style="background:' + p.c + '" aria-label="cor"></button>').join("") + '<button class="ml-btn ml-pri" data-ml="criar-etq">Criar</button></div></div></div>';
  }
  if (ST.pop === "menu") {
    const fixo = E.fix.includes(ST.aberto), cor = !!E.cor[ST.aberto], pz = E.prazos[ST.aberto];
    return '<div class="ml-pop ml-menu" style="right:16px;top:54px">' +
      '<button data-ml="naolido">' + I("carta") + "Marcar como não lido</button>" +
      '<button data-ml="fixar">' + I("pino") + (fixo ? "Desafixar do topo" : "Fixar no topo") + "</button>" +
      '<button data-ml="coracao">' + I("coracao") + (cor ? "Tirar do coração" : "Pôr no coração") + "</button>" +
      '<button data-ml="comentar">' + I("balao") + "Adicionar comentário</button><hr>" +
      '<button data-ml="lembrete" data-tipo="lembrete">' + I("sino") + "Criar lembrete</button>" +
      '<button data-ml="lembrete" data-tipo="tarefa">' + I("tarefa") + "Criar tarefa</button>" +
      '<button data-ml="prazo-mao">' + I("cal") + (pz && !pz.nao ? "Mudar a data do prazo" : "Marcar prazo à mão") + "</button>" +
      (pz && !pz.nao ? '<button data-ml="prazo-tirar">' + I("x") + "Não é prazo</button>" : "") + "</div>";
  }
  if (ST.pop === "prazo") {
    const pz = E.prazos[ST.aberto];
    return '<div class="ml-veu" data-ml="fechar-pop"></div><div class="ml-pop ml-modal"><p class="ml-eb">Prazo deste e-mail</p><h5>Qual é a data final?</h5><p class="ml-msg">Quando for “de tal a tal”, use a data final.</p>' +
      '<div class="ml-campo"><label>Data final</label><input type="date" data-ml-in="prazo" value="' + esc(pz && pz.data || hojeIso()) + '"></div>' +
      '<div class="ml-pe"><button class="ml-btn" data-ml="fechar-pop">Cancelar</button><button class="ml-btn ml-pri" data-ml="prazo-salvar">' + I("check") + "Salvar</button></div></div>";
  }
  if (ST.pop === "lembrete") {
    const F = ST.form;
    const it = acharItem(ST.aberto) || {};
    const cals = ST.cals;
    const ops = cals ? cals.map(c => '<option value="' + esc(c.id) + '"' + (c.id === F.cal ? " selected" : "") + ">" + esc(c.n) + "</option>").join("") : "<option>Carregando agendas…</option>";
    const T = [["lembrete", "sino", "Lembrete"], ["tarefa", "tarefa", "Tarefa"], ["prazo", "bandeira", "Prazo"], ["evento", "cal", "Evento"]];
    return '<div class="ml-veu" data-ml="fechar-pop"></div><div class="ml-pop ml-modal"><p class="ml-eb">A partir deste e-mail</p><h5>Novo item na agenda</h5>' +
      '<div class="ml-orig">' + I("carta") + "<span>" + esc(it.subject || "") + " · o link do e-mail vai junto</span></div>" +
      '<div class="ml-tipos">' + T.map(t => '<button data-ml="tipo" data-t="' + t[0] + '" class="' + (F.tipo === t[0] ? "ml-on" : "") + '">' + I(t[1]) + t[2] + "</button>").join("") + "</div>" +
      '<div class="ml-campo"><label>Título</label><input data-ml-in="f-tit" value="' + esc(F.tit) + '"></div>' +
      '<div class="ml-lado"><div class="ml-campo"><label>Data</label><input type="date" data-ml-in="f-data" value="' + esc(F.data) + '"></div><div class="ml-campo"><label>Horário' + (F.tipo === "tarefa" || F.tipo === "prazo" ? " (opcional)" : "") + '</label><input type="time" data-ml-in="f-hora" value="' + esc(F.hora) + '"></div></div>' +
      '<div class="ml-campo"><label>Agenda</label><select data-ml-in="f-cal">' + ops + "</select></div>" +
      '<p class="ml-chk">' + I("check") + "Entra nos lembretes do Início e na agenda geral, igual a um item criado lá.</p>" +
      (F.msg ? '<p class="ml-msg' + (F.erro ? " ml-erro" : "") + '">' + esc(F.msg) + "</p>" : "") +
      '<div class="ml-pe"><button class="ml-btn" data-ml="fechar-pop">Cancelar</button><button class="ml-btn ml-pri" data-ml="salvar-lembrete"' + (F.env ? " disabled" : "") + ">" + I("check") + (F.env ? "Salvando…" : "Salvar") + "</button></div></div>";
  }
  return "";
}
function render() {
  if (!BOX) return;
  const ae = document.activeElement; const foco = ae && BOX.contains(ae) && ae.dataset && ae.dataset.mlIn; const pos = foco ? [ae.selectionStart, ae.selectionEnd] : null;
  const lst = BOX.querySelector(".ml-lista"), lsc = lst ? lst.scrollTop : 0;
  const lei = BOX.querySelector(".ml-leit"), lec = lei ? lei.scrollTop : 0;
  const pst = BOX.querySelector(".ml-pastas"), psc = pst ? pst.scrollTop : 0;
  BOX.innerHTML = '<nav class="ml-pastas" aria-label="Pastas">' + pastasHtml() + '</nav><div class="ml-main">' + (ST.aberto ? abertoHtml() : listaHtml()) + "</div>" +
    (ST.toast ? '<div class="ml-toast">' + esc(ST.toast.t) + (ST.toast.desf ? '<button data-ml="desfazer">Desfazer</button>' : "") + "</div>" : "");
  const l2 = BOX.querySelector(".ml-lista"); if (l2) l2.scrollTop = lsc;
  const e2 = BOX.querySelector(".ml-leit"); if (e2) e2.scrollTop = lec;
  const p2 = BOX.querySelector(".ml-pastas"); if (p2) p2.scrollTop = psc;
  if (foco) { const n = BOX.querySelector('[data-ml-in="' + foco + '"]'); if (n) { n.focus(); try { n.setSelectionRange(pos[0], pos[1]); } catch (e) {} } }
}
function toast(t, desf) { ST.toast = { t, desf }; render(); clearTimeout(toast.t); toast.t = setTimeout(() => { ST.toast = null; render(); }, desf ? 6000 : 3500); }
function badge() {
  const n = (ST.listas.evid || []).filter(pendente).length;
  const a = document.querySelector('a[href="#emails"], [data-view="emails"]');
  const b = a && a.querySelector(".badge, .count, .num, em, span[class*=badge]");
  if (!b) return;
  const txt = n > 9 ? "9+" : String(n);
  if (b.textContent !== txt) b.textContent = txt;
  b.hidden = !n; b.style.display = n ? "" : "none"; b.dataset.mlN = n;
  // O código antigo do Painel também escreve neste número: mantém o nosso (o mesmo critério do Início).
  if (!b.__mlObs) { b.__mlObs = new MutationObserver(() => { const t = b.dataset.mlN > 9 ? "9+" : String(b.dataset.mlN || ""); if (t && b.textContent !== t) b.textContent = t; }); b.__mlObs.observe(b, { childList: true, characterData: true, subtree: true }); }
}

/* ---------- ações ---------- */
async function agendas() {
  if (ST.cals) return ST.cals;
  try {
    const m = await mcp(); const r = un(await m.callTool("Google Calendar", "list_calendars", {}));
    const cs = ((r && (r.calendars || r.items)) || []).filter(c => /owner|writer/.test(c.accessRole || "owner"));
    ST.cals = cs.map(c => ({ id: c.id, n: c.summaryOverride || c.summary || c.id, p: !!c.primary }));
  } catch (e) { console.error("emails: agendas", e); ST.cals = [{ id: "primary", n: "Agenda principal" }]; }
  return ST.cals;
}
function abrirLembrete(tipo) {
  const it = acharItem(ST.aberto) || {};
  const pz = E.prazos[ST.aberto];
  const ult = ST.ultCal || "";
  ST.form = { tipo: tipo || "lembrete", tit: it.subject || "", data: pz && pz.data && !pz.nao ? pz.data : hojeIso(), hora: tipo === "tarefa" || tipo === "prazo" ? "" : "09:00", cal: ult, msg: "", erro: 0 };
  ST.pop = "lembrete"; render();
  agendas().then(cs => {
    if (!ST.form.cal) { const pref = cs.find(c => /faculdade/i.test(c.n)) || cs.find(c => c.p) || cs[0]; ST.form.cal = pref && pref.id; }
    if (ST.pop === "lembrete") render();
  });
}
async function salvarLembrete() {
  const F = ST.form; if (!F || F.env) return;
  if (!F.tit.trim() || !F.data) { F.msg = "Preencha o título e a data."; F.erro = 1; render(); return; }
  if (!F.cal) { F.msg = "Escolha a agenda."; F.erro = 1; render(); return; }
  const it = acharItem(ST.aberto) || {};
  F.env = 1; F.msg = ""; render();
  try {
    const m = await mcp(); if (!m) throw new Error("Sem conexão com o Google.");
    const desc = "A partir do e-mail: " + (it.subject || "") + "\n" + (it.url || "");
    let args;
    if (F.hora) {
      const [h, mi] = F.hora.split(":").map(Number); const fim = new Date(2000, 0, 1, h, mi + (F.tipo === "evento" ? 60 : 30));
      const fimD = fim.getDate() > 1 ? (() => { const d = new Date(F.data + "T12:00:00"); d.setDate(d.getDate() + 1); return iso(d); })() : F.data;
      args = { calendarId: F.cal, summary: F.tit.trim(), description: desc, startTime: F.data + "T" + F.hora + ":00", endTime: fimD + "T" + pad(fim.getHours()) + ":" + pad(fim.getMinutes()) + ":00", timeZone: ART_TZ };
    } else { const d = new Date(F.data + "T12:00:00"); d.setDate(d.getDate() + 1); args = { calendarId: F.cal, summary: F.tit.trim(), description: desc, startTime: F.data, endTime: iso(d), allDay: true }; }
    const r = un(await m.callTool("Google Calendar", "create_event", args));
    const evId = r && (r.id || (r.payload && r.payload.id));
    if (evId && DB) {
      try { const s = await DB.doc("inicio/tipos").get(); const mapa = (s.exists && s.data() && s.data().mapa) || {}; mapa[F.cal + "|" + evId] = F.tipo; await DB.doc("inicio/tipos").set({ mapa }, { merge: true }); } catch (e) { console.error("emails: tipos", e); }
    }
    if (F.tipo === "prazo") { E.prazos[ST.aberto] = { data: F.data, mao: 1 }; guardaMeta(it); salvar(); }
    ST.ultCal = F.cal; ST.pop = null; ST.form = null;
    toast({ lembrete: "Lembrete", tarefa: "Tarefa", prazo: "Prazo", evento: "Evento" }[F.tipo] + " criado na agenda.");
  } catch (e) { console.error("emails: criar", e); F.env = 0; F.msg = "Não deu certo: " + ((e && e.message) || "o Google não respondeu") + "."; F.erro = 1; render(); }
}
let DESF = null;
function acao(a, el) {
  const id = ST.aberto;
  switch (a) {
    case "pasta": ST.pasta = el.dataset.k; ST.etq = null; ST.aberto = null; ST.pop = null; ST.busca = ""; ST.buscaOn = false; try { localStorage.setItem("painel:mail-pasta", ST.pasta); } catch (e) {} render(); if (!ST.listas[ST.pasta]) carregar(ST.pasta); if (ST.pasta === "prazos" && !ST.listas.evid) carregar("evid"); break;
    case "etq": ST.etq = ST.etq === el.dataset.id ? null : el.dataset.id; ST.aberto = null; ST.pop = null; render(); break;
    case "nova-etq": if (!ST.aberto) { toast("Abra um e-mail e toque em Etiquetas para criar."); } else { ST.pop = "etq"; posPop("etiquetas"); render(); } break;
    case "apagar-etq": { const e = E.etiquetas.find(x => x.id === ST.etq); if (!e) break; DESF = JSON.parse(JSON.stringify({ etiquetas: E.etiquetas, tags: E.tags })); E.etiquetas = E.etiquetas.filter(x => x.id !== ST.etq); for (const k in E.tags) E.tags[k] = (E.tags[k] || []).filter(t => t !== ST.etq); ST.etq = null; salvar(); toast("Etiqueta apagada.", 1); break; }
    case "desfazer": if (DESF) { Object.assign(E, DESF); DESF = null; salvar(); } ST.toast = null; render(); break;
    case "busca": ST.buscaOn = !ST.buscaOn; if (!ST.buscaOn) ST.busca = ""; render(); { const n = BOX.querySelector('[data-ml-in="busca"]'); if (n) n.focus(); } break;
    case "atualizar": ST.listas[ST.pasta] = ST.listas[ST.pasta]; carregar(ST.pasta === "prazos" || ST.pasta === "cor" || ST.etq ? "evid" : ST.pasta); break;
    case "mais": carregar(ST.pasta, true); break;
    case "mais-prazos": ST.extra.prazos = !ST.extra.prazos; render(); break;
    case "abrir": if (el.dataset.url) { window.open(el.dataset.url, "_blank", "noopener"); break; } abrirConversa(el.dataset.id); break;
    case "voltar": ST.aberto = null; ST.pop = null; ST.com = false; render(); break;
    case "fixar": if (E.fix.includes(id)) E.fix = E.fix.filter(x => x !== id); else { if (E.fix.length >= 3) { toast("Já tem 3 fixados. Desafixe um para fixar este."); ST.pop = null; break; } E.fix.push(id); guardaMeta(acharItem(id)); } ST.pop = null; salvar(); render(); break;
    case "coracao": if (E.cor[id]) delete E.cor[id]; else { E.cor[id] = Date.now(); guardaMeta(acharItem(id)); } ST.pop = null; salvar(); render(); break;
    case "naolido": E.naoLidos[id] = Date.now(); delete E.abertos[id]; salvar(); ST.aberto = null; ST.pop = null; ST.com = false; badge(); toast("Marcado como não lido no Painel."); break;
    case "etiquetas": ST.pop = ST.pop === "etq" ? null : "etq"; posPop("etiquetas"); render(); break;
    case "tag-tog": { const t = el.dataset.id; const l = E.tags[id] || []; E.tags[id] = l.includes(t) ? l.filter(x => x !== t) : l.concat(t); if (!E.tags[id].length) delete E.tags[id]; guardaMeta(acharItem(id)); salvar(); render(); break; }
    case "cor-etq": ST.corEtq = +el.dataset.i; render(); break;
    case "criar-etq": { const n = BOX.querySelector('[data-ml-in="nova-etq"]'); const v = n && n.value.trim(); if (!v) break; const e = { id: "e" + Date.now().toString(36), n: v, c: PAL[ST.corEtq || 0].c }; E.etiquetas.push(e); if (id) { E.tags[id] = (E.tags[id] || []).concat(e.id); guardaMeta(acharItem(id)); } salvar(); render(); break; }
    case "lembrete": abrirLembrete(el.dataset.tipo); break;
    case "tipo": ST.form.tipo = el.dataset.t; if ((ST.form.tipo === "tarefa" || ST.form.tipo === "prazo")) ST.form.hora = ST.form.hora === "09:00" ? "" : ST.form.hora; else if (!ST.form.hora) ST.form.hora = "09:00"; render(); break;
    case "salvar-lembrete": salvarLembrete(); break;
    case "fechar-pop": ST.pop = null; ST.form = null; render(); break;
    case "menu": ST.pop = ST.pop === "menu" ? null : "menu"; render(); break;
    case "comentar": ST.com = !ST.com; ST.abrirCom[id] = ST.com; ST.pop = null; render(); if (ST.com) { const t = BOX.querySelector('[data-ml-in="com"]'); if (t && !(E.comentarios[id] || []).length) t.focus(); } break;
    case "fechar-com": ST.com = false; ST.abrirCom[id] = false; render(); break;
    case "com-add": { const t = BOX.querySelector('[data-ml-in="com"]'); const v = t && t.value.trim(); if (!v) break; (E.comentarios[id] = E.comentarios[id] || []).push({ t: v, em: new Date().toISOString() }); guardaMeta(acharItem(id)); salvar(); render(); break; }
    case "com-abrir": { const k = id + ":" + el.dataset.i; ST.abrirCom[k] = !ST.abrirCom[k]; render(); break; }
    case "com-apagar": { const i = +el.dataset.i; DESF = JSON.parse(JSON.stringify({ comentarios: E.comentarios })); (E.comentarios[id] || []).splice(i, 1); if (!E.comentarios[id].length) delete E.comentarios[id]; salvar(); toast("Comentário apagado.", 1); break; }
    case "concluir": if (E.prazos[id]) { E.prazos[id].feito = Date.now(); salvar(); badge(); render(); } break;
    case "desconcluir": if (E.prazos[id]) { delete E.prazos[id].feito; salvar(); render(); } break;
    case "prazo-mao": ST.pop = "prazo"; render(); break;
    case "prazo-salvar": { const n = BOX.querySelector('[data-ml-in="prazo"]'); if (n && n.value) { E.prazos[id] = { data: n.value, mao: 1 }; guardaMeta(acharItem(id)); salvar(); } ST.pop = null; render(); break; }
    case "prazo-tirar": if (E.prazos[id]) { E.prazos[id] = { data: E.prazos[id].data, nao: 1 }; salvar(); } ST.pop = null; render(); break;
    case "retentar": { const id = ST.aberto; delete ST.full[id]; abrirConversa(id); break; }
    case "citado": { const d = el.nextElementSibling; if (d) { d.hidden = !d.hidden; el.lastChild.textContent = d.hidden ? "Mostrar mensagem anterior" : "Esconder mensagem anterior"; } break; }
    case "msg": { const d = BOX.querySelector('[data-msg="' + el.dataset.i + '"]'); if (d) d.hidden = !d.hidden; break; }
  }
}
function posPop(qual) {
  const b = BOX && BOX.querySelector('[data-ml="' + qual + '"]'); const m = BOX && BOX.querySelector(".ml-aberto");
  if (b && m) { const rb = b.getBoundingClientRect(), rm = m.getBoundingClientRect(); ST.popX = Math.max(8, Math.min(rb.left - rm.left, rm.width - 310)); }
}

/* ---------- montagem ---------- */
function montar() {
  const v = document.getElementById("view-emails"); if (!v) return false;
  const velha = v.querySelector("section.card.mailbox"); if (!velha) return false;
  if (document.getElementById("ml-box")) return true;
  velha.classList.add("ml-velha");
  BOX = document.createElement("section"); BOX.id = "ml-box"; BOX.setAttribute("aria-label", "Caixa de e-mails");
  velha.after(BOX);
  const av = document.createElement("div"); av.id = "ml-aviso";
  av.innerHTML = '<svg viewBox="0 0 24 24">' + P.info + "</svg><span>Fixar, coração, etiquetas, comentários e “não lido” ficam guardados só no Painel. O Gmail continua igual, porque o site só tem permissão de leitura nele.</span>";
  BOX.after(av);
  BOX.addEventListener("click", ev => {
    const el = ev.target.closest("[data-ml]"); if (!el || !BOX.contains(el)) { if (ST.pop && (ST.pop === "etq" || ST.pop === "menu") && !ev.target.closest(".ml-pop")) { ST.pop = null; render(); } return; }
    if (el.tagName === "A") return;
    ev.preventDefault();
    if ((ST.pop === "etq" || ST.pop === "menu") && !el.closest(".ml-pop") && !["etiquetas", "menu"].includes(el.dataset.ml)) ST.pop = null;
    acao(el.dataset.ml, el);
  });
  BOX.addEventListener("input", ev => {
    const k = ev.target.dataset && ev.target.dataset.mlIn; if (!k) return;
    if (k === "busca") { ST.busca = ev.target.value; render(); }
    else if (ST.form && k.indexOf("f-") === 0) { const f = { "f-tit": "tit", "f-data": "data", "f-hora": "hora", "f-cal": "cal" }[k]; ST.form[f] = ev.target.value; }
  });
  BOX.addEventListener("change", ev => { const k = ev.target.dataset && ev.target.dataset.mlIn; if (ST.form && k === "f-cal") ST.form.cal = ev.target.value; });
  BOX.addEventListener("keydown", ev => {
    const k = ev.target.dataset && ev.target.dataset.mlIn;
    if (ev.key === "Escape") { if (ST.pop) { ST.pop = null; ST.form = null; render(); } else if (ST.aberto) acao("voltar"); }
    if (ev.key === "Enter" && k === "nova-etq") { ev.preventDefault(); acao("criar-etq"); }
    if (ev.key === "Enter" && (ev.metaKey || ev.ctrlKey) && k === "com") { ev.preventDefault(); acao("com-add"); }
  });
  try { const p = localStorage.getItem("painel:mail-pasta"); if (p && PASTAS[p]) ST.pasta = p; } catch (e) {}
  render();
  return true;
}
function visivel() { const v = document.getElementById("view-emails"); return v && !v.hidden && v.offsetParent !== null; }
async function iniciar() {
  if (!montar()) { setTimeout(iniciar, 400); return; }
  try {
    DB = await window.claude.use("db"); REF = DB.doc("emails/estado");
    const s = await REF.get(); if (s.exists) Object.assign(E, s.data() || {});
  } catch (e) {
    console.error("emails: db", e);
    try { Object.assign(E, JSON.parse(localStorage.getItem("ml:estado") || "{}")); } catch (x) {}
  }
  ["abertos", "naoLidos", "cor", "tags", "comentarios", "prazos", "meta"].forEach(k => { if (!E[k] || typeof E[k] !== "object" || Array.isArray(E[k])) E[k] = {}; });
  if (!Array.isArray(E.fix)) E.fix = []; if (!Array.isArray(E.etiquetas) || !E.etiquetas.length) E.etiquetas = ETQ_PADRAO.slice();
  render();
  carregar("evid");
  if (ST.pasta !== "evid" && ST.pasta !== "prazos" && ST.pasta !== "cor") carregar(ST.pasta);
  setInterval(() => {
    if (document.hidden) return;
    carregar("evid");
    const f = PASTAS[ST.pasta];
    if (visivel() && f && f.q && ST.pasta !== "evid" && !ST.aberto) carregar(ST.pasta);
  }, 150e3);
  setInterval(badge, 5e3);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(iniciar, 60)); else setTimeout(iniciar, 60);
})();
