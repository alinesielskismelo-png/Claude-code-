/* Área do Estágio (v2) — jornada, foco, tarefas do dia, pautas do Projudi, calendário e anotações.
   Dados: localStorage "estagio:v1" (no Workspace o localStorage é salvo no servidor). Nada de som: avisos pelo navegador. */
(function () {
  'use strict';
  var KEY = 'estagio:v1';
  var root = document.getElementById('eg');
  if (!root) return;
  /* dentro do Painel: a página é a seção #view-estagio; fora dele, é a página inteira */
  var PAGINA = root.closest('#view-estagio');
  var TITULO_BASE = PAGINA ? (document.title || 'Painel da Aline') : 'Estágio';
  var $ = function (id) { return document.getElementById(id); };
  var NOW = function () { return window.__EG_NOW ? window.__EG_NOW() : Date.now(); };
  var EXTRA = 12 * 60000;

  var TABS = [
    { id: 'rasc', nome: 'Rascunho AIJ', linhas: 5 },
    { id: 'corr', nome: 'Correção AIJ', linhas: 5 },
    { id: 'retr', nome: 'Retratação', linhas: 4 }
  ];
  var ST = { '': { nome: 'Sem status', c: 's0' }, nao: { nome: 'Não iniciada', c: 's1' }, and: { nome: 'Em andamento', c: 's2' }, ok: { nome: 'Concluída', c: 's3' } };
  var NCORES = ['c1', 'c2', 'c3', 'c0'];
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var SEM = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

  /* ---------------- utilidades ---------------- */
  function uid() { return Math.random().toString(36).slice(2, 10) + (NOW() % 1e6).toString(36); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dkey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function hoje() { return dkey(new Date(NOW())); }
  function fromKey(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function hm(ts) { var d = new Date(ts); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function hms(ms) { ms = Math.max(0, ms); var s = Math.floor(ms / 1000); return Math.floor(s / 3600) + ':' + pad(Math.floor((s % 3600) / 60)) + ':' + pad(s % 60); }
  function hmsUp(ms) { ms = Math.max(0, ms); var s = Math.ceil(ms / 1000); return Math.floor(s / 3600) + ':' + pad(Math.floor((s % 3600) / 60)) + ':' + pad(s % 60); }
  function curto(ms) { var s = Math.ceil(Math.max(0, ms) / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return h ? h + ':' + pad(m) + ':' + pad(x) : pad(m) + ':' + pad(x); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function ic(id) { return '<svg class="ic"><use href="#i-' + id + '"/></svg>'; }
  function dataExtenso(d) { return d.getDate() + ' de ' + MESES[d.getMonth()] + ' de ' + d.getFullYear(); }
  function nomeProprio(s) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    if (!s) return s;
    if (/^minist[eé]rio p[uú]blico$/i.test(s)) return 'Ministério Público';
    if (s !== s.toUpperCase()) return s;
    return s.toLowerCase()
      .replace(/(^|[\s\/\-'(])([a-zà-ü])/g, function (m, a, b) { return a + b.toUpperCase(); })
      .replace(/ (Da|De|Do|Das|Dos|E|Di|Du|Del)(?= )/g, function (m, w) { return ' ' + w.toLowerCase(); });
  }

  /* ---------------- estado ---------------- */
  function linhaVazia() { return { id: uid(), data: '', hora: '', proc: '', aut: '', reu: '', mag: '', sit: '', acao: '', st: '', info: false, degr: '', pdf: false, obs: '' }; }
  function pautaVazia(t) { var rows = []; for (var i = 0; i < t.linhas; i++) rows.push(linhaVazia()); return { rows: rows, hist: [] }; }
  function jornadaVazia(dur) { return { start: null, extra: false, fimManual: null, durMin: dur || 300, av5: false, av12: false, egesp: false }; }
  function padrao() {
    var p = {}; TABS.forEach(function (t) { p[t.id] = pautaVazia(t); });
    return {
      v: 2,
      jornada: jornadaVazia(),
      foco: { modo: 'cont', h: 0, m: 25, lbl: '', end: null, left: null, total: 0, cStart: null, cAcc: 0 },
      tarefas: { dia: hoje(), itens: [] },
      tab: 'rasc', pautas: p, agenda: [], notas: [], ncor: 'c1'
    };
  }
  var S;
  try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { S = null; }
  if (!S || typeof S !== 'object') S = padrao();
  (function migrar() {
    var d = padrao();
    if (S.v !== 2) { // v1 -> v2: jornada nova, foco novo; pautas/tarefas/agenda/notas ficam
      S.jornada = d.jornada; S.foco = d.foco; delete S.timer; delete S.horas; S.v = 2;
    }
    Object.keys(d).forEach(function (k) { if (S[k] == null) S[k] = d[k]; });
    TABS.forEach(function (t) {
      if (!S.pautas[t.id]) S.pautas[t.id] = pautaVazia(t);
      var p = S.pautas[t.id]; if (!p.hist) p.hist = [];
      var fix = function (r) { if (r.degr === true) r.degr = 'sim'; else if (r.degr !== 'sim' && r.degr !== 'nao') r.degr = ''; };
      p.rows.forEach(fix); p.hist.forEach(function (h) { h.rows.forEach(fix); });
    });
    if (!TABS.some(function (t) { return t.id === S.tab; })) S.tab = 'rasc';
  })();
  var saveT = null;
  function save(now) {
    clearTimeout(saveT);
    var go = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Não consegui salvar agora. Tente de novo em instantes.'); } };
    if (now) go(); else saveT = setTimeout(go, 250);
  }
  window.addEventListener('pagehide', function () { save(true); });

  /* ---------------- toast com desfazer ---------------- */
  var toastT = null, toastUndo = null;
  function toast(msg, undo) {
    $('egToastTx').textContent = msg;
    toastUndo = undo || null;
    $('egToastBtn').style.display = undo ? '' : 'none';
    $('egToast').classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { $('egToast').classList.remove('on'); toastUndo = null; }, undo ? 7000 : 4200);
  }
  $('egToastBtn').addEventListener('click', function () {
    var u = toastUndo; toastUndo = null; $('egToast').classList.remove('on');
    if (u) { u(); save(); }
  });

  /* ---------------- avisos do navegador ---------------- */
  var notif = { state: 'default', api: null };
  function nativeNotify() { notif.api = null; notif.state = ('Notification' in window) ? Notification.permission : 'unsupported'; renderBell(); }
  function initNotify() {
    if (window.claude && typeof window.claude.use === 'function') {
      window.claude.use('notify').then(function (api) { notif.api = api; return api.state(); })
        .then(function (s) { notif.state = s; renderBell(); }, nativeNotify);
    } else nativeNotify();
  }
  function askNotify() {
    var done = function (s) { notif.state = s; renderBell(); if (s === 'granted') toast('Avisos ativados: fim da jornada e do foco aparecem como notificação.'); else if (s === 'denied') toast('O navegador bloqueou os avisos. Libere em Notificações, no cadeado da barra de endereço.'); };
    if (notif.api) notif.api.ask().then(done, function () { nativeNotify(); });
    else if ('Notification' in window) { try { Notification.requestPermission().then(done); } catch (e) { done(Notification.permission); } }
  }
  function avisar(titulo, corpo, urgente, tag) {
    if (notif.state !== 'granted') return;
    if (notif.api) { notif.api.send(titulo, corpo, { tag: tag || '', urgent: !!urgente }).catch(function () {}); return; }
    try { var n = new Notification(titulo, { body: corpo, tag: tag || undefined, requireInteraction: !!urgente }); n.onclick = function () { window.focus(); n.close(); }; } catch (e) {}
  }
  function renderBell() {
    var b = $('egBell'), s = notif.state;
    b.hidden = s === 'unsupported';
    b.className = 'eg-bell' + (s === 'granted' ? ' on' : s === 'denied' ? ' off' : '');
    b.querySelector('span').textContent = s === 'granted' ? 'Avisos ativos' : s === 'denied' ? 'Avisos bloqueados' : 'Ativar avisos';
    b.title = s === 'granted' ? 'Você recebe notificação no fim da jornada e do foco' : s === 'denied' ? 'Libere as notificações deste site no cadeado da barra de endereço' : 'Permitir que o site avise no fim da jornada e do foco';
  }

  /* ---------------- rolagem: nunca pular para o topo ---------------- */
  function keep(el, fn) { var t = el ? el.scrollTop : 0, y = window.scrollY; fn(); if (el) el.scrollTop = t; if (Math.abs(window.scrollY - y) > 2) window.scrollTo(window.scrollX, y); }
  function focusNoScroll(el) { if (el) try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }

  /* ================= JORNADA ================= */
  function J() { return S.jornada; }
  function jBase() { return J().start + J().durMin * 60000; }
  function jLimite() { return jBase() + (J().extra ? EXTRA : 0); }
  function jEstado(now) {
    var j = J(); if (!j.start) return 'idle'; if (j.fimManual) return 'fim';
    if (now < jBase()) return 'run';
    if (j.extra && now < jBase() + EXTRA) return 'extra';
    return 'fim';
  }
  var confirmEnd = false, confirmT = null, jBtnKey = '';
  function renderJornada(force) {
    var now = NOW(), j = J(), st = jEstado(now), D = j.durMin * 60000;
    var ring = $('egRing'), big = $('egBig'), frac = 0;
    ring.classList.toggle('extra', st === 'extra');
    big.classList.toggle('txt', st === 'fim');
    if (st === 'idle') { big.textContent = hms(D); $('egBigLbl').textContent = 'para começar'; }
    else if (st === 'run') { big.textContent = hmsUp(jBase() - now); $('egBigLbl').textContent = 'faltam'; frac = (now - j.start) / D; }
    else if (st === 'extra') { big.textContent = hmsUp(jBase() + EXTRA - now); $('egBigLbl').textContent = 'tolerância'; frac = (now - jBase()) / EXTRA; }
    else { big.textContent = 'Concluída'; $('egBigLbl').textContent = 'jornada de hoje'; frac = 1; }
    $('egRingBar').style.strokeDashoffset = String(552.92 * (1 - Math.min(1, Math.max(0, frac))));
    $('egFStart').textContent = j.start ? hm(j.start) : '—';
    $('egFEndL').textContent = st === 'fim' && j.fimManual ? 'Encerrei' : 'Saída';
    $('egFEnd').textContent = j.start ? hm(j.fimManual || jBase()) : '—';
    $('egJDur').textContent = (j.durMin / 60) + 'h';
    var tol = $('egTol'); tol.classList.toggle('on', !!j.extra); tol.setAttribute('aria-pressed', !!j.extra);
    $('egTolSub').textContent = j.extra ? (j.start ? 'limite do ponto às ' + hm(jBase() + EXTRA) : 'ligado') : 'de tolerância';
    tol.disabled = st === 'fim' && !!j.fimManual;
    $('egEgesp').classList.toggle('alerta', (st === 'extra' || st === 'fim') && !j.egesp && !j.fimManual);
    var key = st + '|' + confirmEnd;
    if (force || key !== jBtnKey) {
      jBtnKey = key;
      var b = '';
      if (st === 'idle') b = '<button type="button" class="eg-btn mag" data-act="j-go">' + ic('play') + 'Começar agora</button><button type="button" class="eg-btn" data-act="j-start-open">' + ic('clock') + 'Comecei às…</button>';
      else if (st === 'run' || st === 'extra') b = '<button type="button" class="eg-btn" data-act="j-start-open">' + ic('edit') + 'Ajustar início</button>' + (confirmEnd ? '<button type="button" class="eg-btn warn" data-act="j-end-ok">' + ic('stop') + 'Confirmar</button>' : '<button type="button" class="eg-btn" data-act="j-end">' + ic('stop') + 'Encerrar</button>');
      else b = '<button type="button" class="eg-btn" data-act="j-reset">' + ic('undo') + 'Nova jornada</button>';
      $('egJBtns').innerHTML = b;
    }
  }
  function tickJornada() {
    var now = NOW(), j = J(), st = jEstado(now);
    if (!j.start || j.fimManual) return;
    var recente = function (t) { return now - t < 10 * 60000; };
    if (!j.av5 && now >= jBase()) {
      j.av5 = true; save();
      if (recente(jBase())) {
        if (j.extra) { avisar('Jornada de ' + (j.durMin / 60) + 'h concluída', 'Seus 12 minutos extras começaram. Novo aviso às ' + hm(jBase() + EXTRA) + '.', false, 'jornada'); toast('Jornada concluída. Os 12 min extras começaram.'); }
        else { avisar('Finalizou sua jornada.', 'Bata seu ponto no EGESP.', false, 'jornada'); toast('Finalizou sua jornada. Bata seu ponto no EGESP.'); }
      }
      renderJornada(true);
    }
    if (j.extra && !j.av12 && now >= jBase() + EXTRA) {
      j.av12 = true; save();
      if (recente(jBase() + EXTRA)) { avisar('BATA SEU PONTO NO EGESP AGORA', 'Os 12 minutos extras acabaram.', true, 'jornada-limite'); toast('BATA SEU PONTO NO EGESP AGORA.'); }
      renderJornada(true);
    }
    if (st === 'run' && j.av5 && now < jBase()) { j.av5 = false; j.av12 = false; save(); }
  }

  /* ================= FOCO ================= */
  function F() { return S.foco; }
  function fEstado() {
    var f = F();
    if (f.modo === 'cont') { if (f.left != null) return 'pausa'; return f.end ? 'run' : 'idle'; }
    if (f.cStart) return 'run'; return f.cAcc > 0 ? 'pausa' : 'idle';
  }
  function fValor(now) {
    var f = F();
    if (f.modo === 'cont') { if (f.left != null) return f.left; if (f.end) return Math.max(0, f.end - now); return (f.h * 60 + f.m) * 60000; }
    return f.cAcc + (f.cStart ? now - f.cStart : 0);
  }
  var fBtnKey = '';
  function renderFoco(force) {
    var f = F(), st = fEstado(), now = NOW(), v = fValor(now), cont = f.modo === 'cont';
    var dig = $('egDig');
    dig.className = 'eg-dig' + (st === 'run' ? ' run' : '');
    dig.innerHTML = (cont ? hmsUp(v) : hms(v)) + ' <small>' + (st === 'idle' ? (cont ? 'pronto' : 'zerado') : st === 'run' ? (cont ? 'contando' : 'cronometrando') : 'em pausa') + '</small>';
    $('egFBarW').hidden = !cont;
    $('egFBar').style.width = cont && st !== 'idle' && f.total ? Math.min(100, 100 * (1 - v / f.total)) + '%' : '0';
    var key = st + '|' + f.modo;
    if (force || key !== fBtnKey) {
      fBtnKey = key;
      Array.prototype.forEach.call($('egModes').children, function (b) { b.classList.toggle('on', b.getAttribute('data-mode') === f.modo); b.disabled = st !== 'idle'; });
      $('egFSet').hidden = st !== 'idle';
      $('egFTime').hidden = !cont;
      $('egFLbl').textContent = st !== 'idle' && f.lbl ? 'Focando em: ' + f.lbl : '';
      if (document.activeElement !== $('egFH')) $('egFH').value = f.h;
      if (document.activeElement !== $('egFM')) $('egFM').value = pad(f.m);
      if (document.activeElement !== $('egFL')) $('egFL').value = f.lbl || '';
      var b = st === 'idle' ? '<button type="button" class="eg-btn mag" data-act="f-go">' + ic('play') + 'Começar</button>'
        : (st === 'run' ? '<button type="button" class="eg-btn" data-act="f-pause">' + ic('pause') + 'Pausar</button>' : '<button type="button" class="eg-btn mag" data-act="f-resume">' + ic('play') + 'Retomar</button>')
          + '<button type="button" class="eg-btn" data-act="f-stop">' + ic('stop') + 'Encerrar</button>';
      $('egFBtns').innerHTML = b;
      $('egFList').innerHTML = S.tarefas.itens.filter(function (i) { return !i.done; }).map(function (i) { return '<option value="' + esc(i.t) + '">'; }).join('');
    }
  }
  function tickFoco() {
    var f = F(); if (f.modo !== 'cont' || fEstado() !== 'run') return;
    if (f.end - NOW() <= 0) {
      var lbl = f.lbl; f.end = null; save();
      avisar('Seu timer de foco finalizou. Parabéns!', lbl ? lbl : '', false, 'foco');
      toast('Seu timer de foco finalizou. Parabéns!');
      renderFoco(true);
    }
  }

  /* ================= TÍTULO DA ABA ================= */
  var lastTitle = '';
  function titulo() {
    var now = NOW(), st = jEstado(now), fs = fEstado(), p = [];
    if (fs !== 'idle') p.push((fs === 'pausa' ? '⏸ ' : '🎯 ') + curto(fValor(now)));
    if (st === 'run') p.push('⏳ ' + (fs !== 'idle' ? curto(jBase() - now) : hmsUp(jBase() - now)));
    if (st === 'extra') p.push('⚠ ' + curto(jBase() + EXTRA - now) + ' BATER PONTO');
    var tt;
    if (p.length) tt = p.join(' · ') + (st === 'extra' ? '' : (fs !== 'idle' && st !== 'run' ? ' · Foco' : ' · Jornada'));
    else if (st === 'fim' && J().start && dkey(new Date(J().start)) === hoje()) tt = '✓ Jornada concluída';
    else tt = TITULO_BASE;
    if (tt !== lastTitle) { lastTitle = tt; document.title = tt; }
  }

  /* ================= TAREFAS DO DIA ================= */
  function virouDia() { if (S.tarefas.dia !== hoje()) { S.tarefas = { dia: hoje(), itens: [] }; save(); return true; } return false; }
  function renderTarefas() {
    var it = S.tarefas.itens, ul = $('egTkList');
    var feitas = it.filter(function (i) { return i.done; }).length, tot = it.length;
    $('egTDate').textContent = dataExtenso(new Date(NOW()));
    $('egPNum').textContent = feitas + '/' + tot;
    var segs = $('egSegs'), n = Math.min(tot, 20), h = '';
    if (!tot) h = '<i></i>';
    else if (tot <= 20) for (var i = 0; i < tot; i++) h += '<i class="' + (i < feitas ? 'ok' : '') + '"></i>';
    else h = '<i class="ok" style="flex:' + feitas + '"></i><i style="flex:' + (tot - feitas) + '"></i>';
    segs.innerHTML = h;
    segs.classList.toggle('vazio', !tot); $('egProg').classList.toggle('vazio', !tot);
    var dn = $('egDone'), ok = tot > 0 && feitas === tot;
    if (ok !== dn.classList.contains('ok')) dn.classList.toggle('ok', ok);
    dn.title = ok ? 'Tudo concluído' : 'Ainda faltam ' + (tot - feitas);
    keep(ul, function () {
      ul.innerHTML = tot ? it.map(function (t) {
        return '<li class="eg-titem' + (t.done ? ' done' : '') + '" data-id="' + t.id + '">'
          + '<button type="button" class="eg-chk" data-act="tk-toggle" aria-pressed="' + !!t.done + '" title="' + (t.done ? 'Desmarcar' : 'Marcar como feita') + '">' + ic('check') + '</button>'
          + '<span class="tx">' + esc(t.t) + '</span>'
          + '<button type="button" class="eg-ib del" data-act="tk-del" title="Apagar">' + ic('x') + '</button></li>';
      }).join('') : '<li class="eg-empty">Nenhuma tarefa por enquanto.</li>';
    });
    fBtnKey = ''; renderFoco(true);
  }
  $('egTkForm').addEventListener('submit', function (e) {
    e.preventDefault(); virouDia();
    var v = $('egTkIn').value.trim(); if (!v) return;
    S.tarefas.itens.push({ id: uid(), t: v, done: false, at: NOW() });
    $('egTkIn').value = ''; save(); renderTarefas();
    var ul = $('egTkList'); ul.scrollTop = ul.scrollHeight;
  });

  /* ================= PAUTAS ================= */
  function P(id) { return S.pautas[id || S.tab]; }
  function tabDe(id) { return TABS.filter(function (t) { return t.id === id; })[0]; }
  function vazia(r) { return !r.proc && !r.hora && !r.reu && !r.aut && !r.st && !r.info && !r.degr && !r.pdf && !r.obs; }
  function dataDaPauta(id) {
    var c = {}; P(id).rows.forEach(function (r) { if (r.data) c[r.data] = (c[r.data] || 0) + 1; });
    var best = '', n = 0; Object.keys(c).forEach(function (k) { if (c[k] > n) { n = c[k]; best = k; } });
    return best;
  }
  function contagem(id) {
    var r = { tot: 0, ok: 0, and: 0, nao: 0, sem: 0 };
    P(id).rows.forEach(function (x) { if (vazia(x)) return; r.tot++; if (x.st === 'ok') r.ok++; else if (x.st === 'and') r.and++; else if (x.st === 'nao') r.nao++; else r.sem++; });
    return r;
  }
  function infoTxt(c) { return c.tot ? c.tot + (c.tot === 1 ? ' audiência' : ' audiências') + ' · ' + c.ok + ' concluída' + (c.ok === 1 ? '' : 's') + ' · ' + c.and + ' em andamento · ' + c.nao + ' não iniciada' + (c.nao === 1 ? '' : 's') : 'Nenhuma audiência ainda'; }

  /* Leitor da pauta do Projudi: cada audiência começa com "dd/mm/aaaa hh:mm"; os campos vêm separados por Tab ou quebra de linha. */
  function lerProjudi(txt) {
    txt = String(txt || '').replace(/\r/g, '').replace(/ /g, ' ');
    var re = /(\d{2}\/\d{2}\/\d{4})\s+(\d{1,2}:\d{2})/g, m, marcas = [];
    while ((m = re.exec(txt))) marcas.push({ i: m.index, fim: re.lastIndex, data: m[1], hora: m[2].length === 4 ? '0' + m[2] : m[2] });
    var out = [];
    marcas.forEach(function (x, n) {
      var trecho = txt.slice(x.fim, n + 1 < marcas.length ? marcas[n + 1].i : txt.length);
      var partes = trecho.split(/[\t\n]+/).map(function (s) { return s.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
      var pi = -1;
      for (var i = 0; i < partes.length; i++) { if (/^\d{4,}[\d.\-\/]*$/.test(partes[i].replace(/\s/g, ''))) { pi = i; break; } }
      var proc = pi >= 0 ? partes[pi].replace(/\s/g, '') : '';
      var resto = pi >= 0 ? partes.slice(pi + 1) : partes;
      var mi = -1;
      for (var j = 0; j < resto.length; j++) { if (/ju[ií]z|ju[ií]za|conciliador|magistrad|titular|substitut|plant[aã]o/i.test(resto[j])) { mi = j; break; } }
      var aut = resto[0] || '', reu, mag = '', sit = '', acao = '';
      if (mi > 0) { reu = resto.slice(1, mi).map(nomeProprio).join(' / '); mag = resto[mi]; sit = resto[mi + 1] || ''; acao = resto[mi + 2] || ''; }
      else { reu = nomeProprio(resto[1] || ''); mag = resto[2] || ''; sit = resto[3] || ''; acao = resto[4] || ''; }
      out.push({ data: x.data, hora: x.hora, proc: proc, aut: nomeProprio(aut), reu: reu, mag: mag, sit: sit, acao: acao });
    });
    return out;
  }
  window.__egLerProjudi = lerProjudi;
  window.__egNomeProprio = nomeProprio;

  function ordem(r) { var d = (r.data || '').split('/'); return (d[2] || '9999') + (d[1] || '99') + (d[0] || '99') + (r.hora || '99:99'); }
  function colar(tabId, recs) {
    var p = P(tabId), antes = clone(p), add = 0, rep = 0;
    recs.forEach(function (r) {
      if (r.proc && p.rows.some(function (x) { return x.proc === r.proc && x.hora === r.hora && x.data === r.data; })) { rep++; return; }
      var slot = null;
      for (var i = 0; i < p.rows.length; i++) if (vazia(p.rows[i])) { slot = p.rows[i]; break; }
      if (!slot) { slot = linhaVazia(); p.rows.push(slot); }
      ['data', 'hora', 'proc', 'aut', 'reu', 'mag', 'sit', 'acao'].forEach(function (k) { slot[k] = r[k] || ''; });
      add++;
    });
    var ch = p.rows.filter(function (x) { return !vazia(x); }), vz = p.rows.filter(vazia);
    ch.sort(function (a, b) { return ordem(a) < ordem(b) ? -1 : ordem(a) > ordem(b) ? 1 : 0; });
    p.rows = ch.concat(vz);
    save(); renderPautas();
    var nome = tabDe(tabId).nome;
    toast(add ? add + (add === 1 ? ' audiência colada' : ' audiências coladas') + ' em ' + nome + (rep ? ' · ' + rep + ' já estava' + (rep > 1 ? 'm' : '') + ' na pauta' : '') : 'Essas audiências já estavam na pauta de ' + nome + '.',
      add ? function () { S.pautas[tabId] = antes; renderPautas(); } : null);
  }

  var pautaData = '', abertas = {};
  function okBtn(r, k, dica) { return '<button type="button" class="eg-ok' + (r[k] ? ' on' : '') + '" data-act="p-chk" data-k="' + k + '" aria-pressed="' + !!r[k] + '" title="' + dica + '">' + ic('check') + '</button>'; }
  var DG = { '': 'Degravação: clique se viu. Clique de novo se não houver degravação.', sim: 'Degravação vista. Clique de novo se não houver degravação.', nao: 'Sem degravação neste processo. Clique para limpar.' };
  function dgBtn(r) { return '<button type="button" class="eg-ok' + (r.degr === 'sim' ? ' on' : r.degr === 'nao' ? ' na' : '') + '" data-act="p-degr" title="' + DG[r.degr || ''] + '" aria-label="' + DG[r.degr || ''] + '">' + ic('check') + '<span class="na-x">—</span></button>'; }
  function linhaHTML(r, i) {
    var s = ST[r.st] || ST[''];
    return '<div class="eg-r ' + s.c + (r.data && r.data === pautaData ? ' same' : '') + (vazia(r) ? ' vz' : '') + '" data-id="' + r.id + '">'
      + '<span class="n">' + (i + 1) + '</span>'
      + '<span class="hora"><input class="eg-field eg-f-hora" data-f="hora" value="' + esc(r.hora) + '" placeholder="hh:mm" maxlength="5" inputmode="numeric" aria-label="Horário"><input class="eg-field eg-f-data" data-f="data" value="' + esc(r.data) + '" placeholder="dd/mm/aaaa" maxlength="10" aria-label="Data"></span>'
      + '<span class="proc eg-procw"><input class="eg-field eg-f-proc" data-f="proc" value="' + esc(r.proc) + '" placeholder="nº do processo" aria-label="Processo">' + (r.proc ? '<button type="button" class="eg-ib" data-act="p-copy" title="Copiar nº do processo">' + ic('copy') + '</button>' : '') + '</span>'
      + '<span class="par"><input class="eg-field eg-f-aut" data-f="aut" value="' + esc(r.aut) + '" placeholder="Parte autora" aria-label="Parte autora"><input class="eg-field eg-f-reu" data-f="reu" value="' + esc(r.reu) + '" placeholder="Parte ré" aria-label="Parte ré"></span>'
      + '<span class="mag"><input class="eg-field eg-f-mag" data-f="mag" value="' + esc(r.mag) + '" placeholder="Magistrado" aria-label="Magistrado"></span>'
      + '<span class="stc"><button type="button" class="eg-st ' + s.c + '" data-act="p-st" aria-haspopup="menu" title="' + s.nome + '"><i></i>' + s.nome + ic('down') + '</button></span>'
      + '<span class="eg-cb k1" data-l="Checagem">' + okBtn(r, 'info', 'Checagem feita') + '</span>'
      + '<span class="eg-cb k2" data-l="Degravação">' + dgBtn(r) + '</span>'
      + '<span class="eg-cb k3" data-l="PDF">' + okBtn(r, 'pdf', 'PDF gerado') + '</span>'
      + '<span class="ra eg-ra"><button type="button" class="eg-ib' + (r.obs ? ' has' : '') + '" data-act="p-obs" title="Observação">' + ic('note') + '</button><button type="button" class="eg-ib" data-act="p-del" title="Tirar esta linha">' + ic('x') + '</button></span>'
      + '</div>';
  }
  function renderTabs() {
    $('egTabs').innerHTML = TABS.map(function (t) {
      var c = contagem(t.id);
      return '<button type="button" role="tab" class="eg-tab' + (S.tab === t.id ? ' on' : '') + '" data-act="p-tab" data-tab="' + t.id + '" aria-selected="' + (S.tab === t.id) + '">' + t.nome
        + '<span class="ct' + (c.tot && c.ok === c.tot ? ' ok' : '') + '">' + c.ok + '/' + c.tot + '</span></button>';
    }).join('');
  }
  function renderPautas() {
    renderTabs();
    var p = P(), t = tabDe(S.tab), dt = dataDaPauta(S.tab);
    pautaData = dt;
    $('egPTitle').textContent = t.nome + (dt ? ' · ' + dt : '');
    $('egPInfo').textContent = infoTxt(contagem(S.tab));
    var g = $('egGBody');
    keep(g, function () {
      g.innerHTML = '<div class="eg-r eg-rh"><span class="n">#</span><span>Horário</span><span>Processo</span><span>Partes</span><span class="mag">Magistrado</span><span>Status</span><span class="c">Checagem</span><span class="c">Degravação</span><span class="c">PDF</span><span></span></div>'
        + p.rows.map(linhaHTML).join('');
    });
    $('egGFoot').textContent = p.rows.length + (p.rows.length === 1 ? ' linha' : ' linhas');
    renderObs(); renderHist();
  }
  function renderObs() {
    var p = P(), box = $('egOList');
    var rows = p.rows.filter(function (r) { return r.obs || abertas[r.id]; });
    $('egObsBox').hidden = !rows.length;
    keep(box, function () {
      box.innerHTML = rows.map(function (r) {
        var i = p.rows.indexOf(r) + 1;
        return '<div class="eg-oitem" data-rid="' + r.id + '"><div class="hd"><i class="' + (ST[r.st] || ST['']).c + '"></i><b>' + (r.hora ? esc(r.hora) : '#' + i) + '</b><span>' + esc(r.reu || r.proc || 'Linha ' + i) + '</span></div>'
          + '<textarea data-f="obs" placeholder="Advogado, laudo, pendência…" aria-label="Observação">' + esc(r.obs) + '</textarea></div>';
      }).join('');
      Array.prototype.forEach.call(box.querySelectorAll('textarea'), autoAltura);
    });
  }
  function atualizarLinha(row) {
    var el = $('egGBody').querySelector('.eg-r[data-id="' + row.id + '"]'); if (!el) return renderPautas();
    var s = ST[row.st] || ST[''];
    el.className = 'eg-r ' + s.c + (row.data && row.data === pautaData ? ' same' : '') + (vazia(row) ? ' vz' : '');
    var b = el.querySelector('.eg-st'); b.className = 'eg-st ' + s.c; b.title = s.nome; b.innerHTML = '<i></i>' + s.nome + ic('down');
    ['info', 'pdf'].forEach(function (k) { var x = el.querySelector('.eg-ok[data-k="' + k + '"]'); x.classList.toggle('on', !!row[k]); x.setAttribute('aria-pressed', !!row[k]); });
    var dg = el.querySelector('[data-act="p-degr"]'); if (dg) dg.outerHTML = dgBtn(row);
    el.classList.toggle('vz', vazia(row));
    var dot = $('egOList').querySelector('[data-rid="' + row.id + '"] .hd i'); if (dot) dot.className = s.c;
    renderTabs();
    $('egPInfo').textContent = infoTxt(contagem(S.tab));
  }
  function rowById(id) { return P().rows.filter(function (r) { return r.id === id; })[0]; }
  function setStatus(row, st) { row.st = st; save(); atualizarLinha(row); }
  function conferir(row, k, v) {
    var antes = clone(row);
    if (k === 'degr') row.degr = v; else row[k] = !row[k];
    var tudo = row.info && row.degr && row.pdf, algum = row.info || row.degr || row.pdf, ligou = k === 'degr' ? !!row.degr : row[k];
    var msg = null;
    if (tudo && row.st !== 'ok') { row.st = 'ok'; msg = 'Tudo conferido: marquei como concluída.'; }
    else if (!tudo && row.st === 'ok' && !ligou) row.st = 'and';
    else if (algum && ligou && (row.st === '' || row.st === 'nao')) row.st = 'and';
    save(); atualizarLinha(row);
    if (msg) toast(msg, function () { Object.assign(row, antes); atualizarLinha(row); });
  }

  /* menu de status */
  var menuRow = null, menuBtn = null;
  function abrirMenu(btn, row) {
    menuRow = row; menuBtn = btn;
    var m = $('egMenu');
    m.innerHTML = ['', 'nao', 'and', 'ok'].map(function (k) { return '<button type="button" role="menuitem" class="' + ST[k].c + (row.st === k ? ' cur' : '') + '" data-st="' + k + '"><i></i>' + ST[k].nome + '</button>'; }).join('');
    m.classList.add('on'); posMenu();
  }
  function posMenu() {
    var m = $('egMenu'), btn = menuBtn; if (!btn || !btn.isConnected) return fecharMenu();
    var r = btn.getBoundingClientRect(), mr = m.getBoundingClientRect(), h = mr.height, w = mr.width;
    if (r.bottom < 0 || r.top > window.innerHeight) return fecharMenu();
    var top = r.bottom + 6; if (top + h > window.innerHeight - 8) top = Math.max(8, r.top - h - 6);
    var left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
    /* o Painel aplica zoom na área principal quando o menu lateral está recolhido: compensa */
    var z = m.offsetWidth ? w / m.offsetWidth : 1; if (!(z > 0.2 && z < 5)) z = 1;
    m.style.top = (top / z) + 'px'; m.style.left = (left / z) + 'px';
  }
  function fecharMenu() { $('egMenu').classList.remove('on'); menuRow = null; menuBtn = null; }
  $('egMenu').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-st]'); if (!b || !menuRow) return;
    var row = menuRow; fecharMenu(); setStatus(row, b.getAttribute('data-st'));
  });
  document.addEventListener('pointerdown', function (e) { if (menuRow && !e.target.closest('#egMenu') && !e.target.closest('.eg-st')) fecharMenu(); }, true);
  window.addEventListener('resize', fecharMenu);
  document.addEventListener('scroll', function () { if (menuRow) posMenu(); }, true);

  /* pautas anteriores */
  var histTodas = false, histAberta = {};
  function renderHist() {
    var h = P().hist, ul = $('egHList');
    $('egHist').style.display = h.length ? '' : 'none';
    $('egHistLbl').textContent = 'Pautas anteriores de ' + tabDe(S.tab).nome + ' (' + h.length + ')';
    var lista = histTodas ? h : h.slice(0, 5);
    keep(ul, function () {
      ul.innerHTML = lista.map(function (x) {
        var ok = x.rows.filter(function (r) { return r.st === 'ok'; }).length;
        return '<li class="eg-hitem" data-hid="' + x.id + '"><div class="hd"><b>' + esc(x.data || 'Sem data') + '</b><span class="eg-note">' + x.rows.length + ' audiências · ' + ok + ' concluídas</span><span class="sp"></span>'
          + '<button type="button" class="eg-btn sm ghost" data-act="h-ver">' + (histAberta[x.id] ? 'Esconder' : 'Ver') + '</button><button type="button" class="eg-btn sm" data-act="h-reabrir">Reabrir</button></div>'
          + (histAberta[x.id] ? '<div class="eg-hrows">' + x.rows.map(function (r) { return '<div class="eg-hrow ' + (ST[r.st] || ST['']).c + '"><b>' + esc(r.hora) + '</b><span>' + esc(r.proc) + '</span><span>' + esc(r.reu) + '</span><span style="margin-left:auto">' + (ST[r.st] || ST['']).nome + '</span></div>'; }).join('') + '</div>' : '')
          + '</li>';
      }).join('') + (h.length > 5 ? '<li><button type="button" class="eg-link" data-act="h-todas">' + (histTodas ? 'Mostrar só as 5 mais recentes' : 'Ver anteriores (' + (h.length - 5) + ')') + '</button></li>' : '');
    });
  }
  function arquivar(tabId) {
    var p = P(tabId), ch = p.rows.filter(function (r) { return !vazia(r); });
    if (!ch.length) return false;
    p.hist.unshift({ id: uid(), data: dataDaPauta(tabId), rows: clone(ch), at: NOW() });
    if (p.hist.length > 60) p.hist.length = 60;
    p.rows = pautaVazia(tabDe(tabId)).rows;
    return true;
  }

  /* colar */
  var pasteRecs = [];
  function lerCaixa() {
    pasteRecs = lerProjudi($('egPasteIn').value);
    $('egPasteFound').textContent = pasteRecs.length ? pasteRecs.length + (pasteRecs.length === 1 ? ' audiência reconhecida' : ' audiências reconhecidas') + ' · vão para ' + tabDe(S.tab).nome : 'Nada reconhecido ainda.';
    $('egPasteOk').disabled = !pasteRecs.length;
  }
  $('egPasteIn').addEventListener('input', lerCaixa);
  document.addEventListener('paste', function (e) {
    if (PAGINA && PAGINA.hidden) return;
    var a = document.activeElement;
    if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.isContentEditable)) return;
    var txt = (e.clipboardData || window.clipboardData).getData('text');
    var recs = lerProjudi(txt);
    if (!recs.length) return;
    e.preventDefault(); colar(S.tab, recs);
  });

  /* ================= CALENDÁRIO ================= */
  var cal = { y: 0, m: 0, sel: hoje(), tipo: 'comp', edit: null, mais: false };
  (function () { var d = new Date(NOW()); cal.y = d.getFullYear(); cal.m = d.getMonth(); })();
  function ordenaAg(a, b) { return (a.dia + (a.hora || '99')) < (b.dia + (b.hora || '99')) ? -1 : 1; }
  function renderCal() {
    $('egMes').textContent = MESES[cal.m].charAt(0).toUpperCase() + MESES[cal.m].slice(1) + ' de ' + cal.y;
    var ini = new Date(cal.y, cal.m, 1), off = ini.getDay(), h = '', hk = hoje();
    var porDia = {}; S.agenda.slice().sort(ordenaAg).forEach(function (a) { (porDia[a.dia] = porDia[a.dia] || []).push(a); });
    for (var i = 0; i < 42; i++) {
      var d = new Date(cal.y, cal.m, 1 - off + i), k = dkey(d), its = porDia[k] || [];
      if (i >= 35 && d.getMonth() !== cal.m) break;
      var chips = its.slice(0, its.length > 3 ? 2 : 3).map(function (a) { return '<span class="eg-ev t-' + a.tipo + (a.done ? ' done' : '') + (its.length === 1 ? ' solo' : '') + '" title="' + esc((a.hora ? a.hora + ' · ' : '') + a.t) + '">' + (a.hora ? '<b>' + esc(a.hora) + '</b> ' : '') + esc(a.t) + '</span>'; }).join('');
      var dots = its.map(function (a) { return '<i class="t-' + a.tipo + '"></i>'; }).slice(0, 4).join('');
      h += '<button type="button" class="eg-day' + (d.getMonth() !== cal.m ? ' out' : '') + (k === hk ? ' hoje' : '') + (k === cal.sel ? ' sel' : '') + '" data-act="c-day" data-k="' + k + '" aria-label="' + d.getDate() + ' de ' + MESES[d.getMonth()] + ', ' + its.length + ' na agenda"><span class="num">' + d.getDate() + '</span>'
        + chips + (its.length > 3 ? '<span class="eg-more">+' + (its.length - 2) + ' mais</span>' : '') + '<span class="dots">' + dots + '</span></button>';
    }
    $('egDays').innerHTML = h;
    var sd = fromKey(cal.sel);
    $('egDNum').textContent = sd.getDate();
    $('egDWk').textContent = cal.sel === hk ? 'Hoje, ' + SEM[sd.getDay()] : SEM[sd.getDay()];
    $('egDMo').textContent = MESES[sd.getMonth()] + ' de ' + sd.getFullYear();
    var its = (porDia[cal.sel] || []), ul = $('egDList');
    keep(ul, function () {
      ul.innerHTML = its.length ? its.map(function (a) {
        return '<li class="eg-ditem t-' + a.tipo + (a.done ? ' done' : '') + '" data-aid="' + a.id + '">'
          + (a.tipo === 'tare' ? '<button type="button" class="eg-chk" data-act="a-toggle" title="Feita">' + ic('check') + '</button>' : '')
          + (a.hora ? '<span class="tm">' + esc(a.hora) + '</span>' : '')
          + '<span class="tx">' + esc(a.t) + '</span>'
          + '<button type="button" class="eg-ib" data-act="a-edit" title="Editar">' + ic('edit') + '</button>'
          + '<button type="button" class="eg-ib" data-act="a-del" title="Apagar">' + ic('x') + '</button></li>';
      }).join('') : '<li class="eg-dempty">Nada marcado neste dia.</li>';
    });
    Array.prototype.forEach.call($('egTypes').children, function (b) { b.classList.toggle('on', b.getAttribute('data-tipo') === cal.tipo); });
    $('egDLab').textContent = cal.edit ? 'Editando' : 'Marcar neste dia';
    $('egDSubmit').querySelector('span').textContent = cal.edit ? 'Salvar' : 'Adicionar';
    $('egDCancel').hidden = !cal.edit;
  }
  function abrirDia() {
    var d = $('egDlg'); d.hidden = false;
    $('egDText').value = ''; $('egDTime').value = '';
    if (window.matchMedia && window.matchMedia('(pointer:fine)').matches) focusNoScroll($('egDText'));
  }
  function fecharDia() { if ($('egDlg').hidden) return; $('egDlg').hidden = true; cal.edit = null; renderCal(); }
  $('egDlg').addEventListener('pointerdown', function (e) { if (e.target === this) fecharDia(); });
  $('egDForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var t = $('egDText').value.trim(); if (!t) { focusNoScroll($('egDText')); return; }
    var hr = $('egDTime').value || '';
    if (cal.edit) { var a = S.agenda.filter(function (x) { return x.id === cal.edit; })[0]; if (a) { a.t = t; a.hora = hr; a.tipo = cal.tipo; } cal.edit = null; }
    else S.agenda.push({ id: uid(), dia: cal.sel, hora: hr, t: t, tipo: cal.tipo, done: false });
    $('egDText').value = ''; $('egDTime').value = '';
    save(); renderCal();
  });

  /* ================= ANOTAÇÕES ================= */
  var nBusca = '';
  function renderNotas() {
    var q = nBusca.toLowerCase(), box = $('egNList');
    var ns = S.notas.filter(function (n) { return !q || n.txt.toLowerCase().indexOf(q) >= 0; })
      .sort(function (a, b) { return (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.at - a.at; });
    $('egNCores').innerHTML = NCORES.map(function (c) { return '<button type="button" class="eg-cor ' + c + (S.ncor === c ? ' on' : '') + '" data-act="n-cor" data-cor="' + c + '" title="Cor do papel"></button>'; }).join('');
    keep(box, function () {
      box.innerHTML = ns.length ? ns.map(function (n) {
        var d = new Date(n.at);
        return '<div class="eg-nc ' + n.cor + (n.pin ? ' pin' : '') + '" data-nid="' + n.id + '"><textarea data-nf="txt" aria-label="Anotação">' + esc(n.txt) + '</textarea>'
          + '<div class="ft"><small>' + pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + ' ' + hm(n.at) + '</small>'
          + '<button type="button" class="eg-ib' + (n.pin ? ' on' : '') + '" data-act="n-pin" title="' + (n.pin ? 'Desafixar' : 'Fixar no topo') + '">' + ic('pin') + '</button>'
          + '<button type="button" class="eg-ib" data-act="n-copy" title="Copiar texto">' + ic('copy') + '</button>'
          + '<button type="button" class="eg-ib" data-act="n-del" title="Apagar">' + ic('trash') + '</button></div></div>';
      }).join('') : '<div class="eg-empty">' + (q ? 'Nada encontrado para “' + esc(nBusca) + '”.' : 'Nenhuma anotação ainda.') + '</div>';
      Array.prototype.forEach.call(box.querySelectorAll('textarea'), autoAltura);
    });
  }
  function autoAltura(ta) { ta.style.height = 'auto'; ta.style.height = Math.min(160, Math.max(24, ta.scrollHeight)) + 'px'; }
  function novaNota() {
    var v = $('egNIn').value.trim(); if (!v) return;
    S.notas.push({ id: uid(), txt: v, cor: S.ncor, pin: false, at: NOW() });
    $('egNIn').value = ''; autoAltura($('egNIn')); save(); renderNotas();
    $('egNList').scrollTop = 0;
  }
  $('egNIn').addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); novaNota(); } });
  $('egNIn').addEventListener('input', function () { autoAltura(this); });
  $('egNSearch').addEventListener('input', function () { nBusca = this.value.trim(); renderNotas(); });

  /* ================= CLIQUES ================= */
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (e.target.closest('#egEgesp')) { J().egesp = true; save(); renderJornada(true); return; }
    if (!b || !root.contains(b)) return;
    var act = b.getAttribute('data-act'), now = NOW();
    var rowEl = b.closest('.eg-r[data-id]'), row = rowEl ? rowById(rowEl.getAttribute('data-id')) : null;
    switch (act) {
      case 'n-perm': if (notif.state === 'granted') toast('Os avisos já estão ativos.'); else if (notif.state === 'denied') toast('O navegador bloqueou os avisos. Libere em Notificações, no cadeado da barra de endereço, e recarregue.'); else askNotify(); break;
      /* jornada */
      case 'j-go': S.jornada = jornadaVazia(J().durMin); S.jornada.extra = false; S.jornada.start = now; save(); renderJornada(true); toast('Jornada começou às ' + hm(now) + '. Saída às ' + hm(jBase()) + '.'); break;
      case 'j-start-open':
        $('egJStartBox').classList.add('on'); $('egJDurBox').classList.remove('on');
        $('egJStartIn').value = J().start && jEstado(now) !== 'fim' ? hm(J().start) : hm(now); $('egJStartErr').textContent = '';
        focusNoScroll($('egJStartIn')); break;
      case 'j-start-cancel': $('egJStartBox').classList.remove('on'); break;
      case 'j-start-at': {
        var v = $('egJStartIn').value; if (!/^\d{2}:\d{2}$/.test(v)) { $('egJStartErr').textContent = 'Digite um horário.'; break; }
        var d = new Date(now); d.setHours(+v.slice(0, 2), +v.slice(3), 0, 0);
        if (d.getTime() > now) { $('egJStartErr').textContent = 'Esse horário ainda não chegou.'; break; }
        var st0 = jEstado(now);
        if (st0 === 'idle' || st0 === 'fim') { var ex = J().extra && st0 === 'idle'; S.jornada = jornadaVazia(J().durMin); S.jornada.extra = ex; }
        J().start = d.getTime(); J().av5 = now >= jBase(); J().av12 = now >= jBase() + EXTRA; J().egesp = false;
        save(); $('egJStartBox').classList.remove('on'); renderJornada(true);
        toast('Início em ' + v + '. Saída às ' + hm(jBase()) + (J().extra ? ', limite do ponto às ' + hm(jBase() + EXTRA) : '') + '.');
        break;
      }
      case 'j-tol': { J().extra = !J().extra; if (J().extra) J().av12 = NOW() >= jBase() + EXTRA && !!J().start; save(); renderJornada(true); break; }
      case 'j-end': confirmEnd = true; renderJornada(true); clearTimeout(confirmT); confirmT = setTimeout(function () { confirmEnd = false; renderJornada(true); }, 5000); break;
      case 'j-end-ok': { confirmEnd = false; var antes = clone(S.jornada); J().fimManual = now; save(); renderJornada(true); toast('Jornada encerrada às ' + hm(now) + '.', function () { S.jornada = antes; renderJornada(true); }); break; }
      case 'j-reset': { var ex2 = J().extra; S.jornada = jornadaVazia(J().durMin); S.jornada.extra = ex2; save(); renderJornada(true); break; }
      case 'j-dur': break;
      /* foco */
      case 'f-mode': if (fEstado() === 'idle') { F().modo = b.getAttribute('data-mode'); save(); renderFoco(true); } break;
      case 'f-go': {
        var f = F(); f.lbl = $('egFL').value.trim(); $('egFErr').textContent = '';
        if (f.modo === 'cont') {
          var hh = Math.max(0, Math.min(9, parseInt($('egFH').value, 10) || 0)), mm = Math.max(0, Math.min(59, parseInt($('egFM').value, 10) || 0));
          if (!hh && !mm) { $('egFErr').textContent = 'Digite quanto tempo: horas e/ou minutos.'; focusNoScroll($('egFM')); break; }
          f.h = hh; f.m = mm; f.total = (hh * 60 + mm) * 60000; f.end = now + f.total; f.left = null;
        } else { f.cStart = now; f.cAcc = 0; }
        save(); renderFoco(true); break;
      }
      case 'f-pause': { var f2 = F(); if (f2.modo === 'cont') { f2.left = Math.max(0, f2.end - now); f2.end = null; } else { f2.cAcc += now - f2.cStart; f2.cStart = null; } save(); renderFoco(true); break; }
      case 'f-resume': { var f3 = F(); if (f3.modo === 'cont') { f3.end = now + f3.left; f3.left = null; } else { f3.cStart = now; } save(); renderFoco(true); break; }
      case 'f-stop': { var f4 = F(), antesF = clone(f4); f4.end = null; f4.left = null; f4.cStart = null; f4.cAcc = 0; save(); renderFoco(true); toast('Foco encerrado.', function () { S.foco = antesF; renderFoco(true); }); break; }
      /* tarefas */
      case 'tk-toggle': case 'tk-del': {
        virouDia();
        var li = b.closest('[data-id]'), id = li && li.getAttribute('data-id');
        var it = S.tarefas.itens.filter(function (x) { return x.id === id; })[0]; if (!it) { renderTarefas(); break; }
        if (act === 'tk-toggle') { it.done = !it.done; save(); renderTarefas(); }
        else { var pos = S.tarefas.itens.indexOf(it); S.tarefas.itens.splice(pos, 1); save(); renderTarefas(); toast('Tarefa apagada.', function () { S.tarefas.itens.splice(pos, 0, it); renderTarefas(); }); }
        break;
      }
      /* pautas */
      case 'p-tab': S.tab = b.getAttribute('data-tab'); save(); fecharMenu(); $('egPaste').classList.remove('on'); renderPautas(); break;
      case 'p-st': if (row) { if (menuRow === row) fecharMenu(); else abrirMenu(b, row); } break;
      case 'p-chk': if (row) conferir(row, b.getAttribute('data-k')); break;
      case 'p-degr': if (row) conferir(row, 'degr', row.degr === '' ? 'sim' : row.degr === 'sim' ? 'nao' : ''); break;
      case 'p-copy': if (row && row.proc) copiar(row.proc, 'Processo ' + row.proc + ' copiado.'); break;
      case 'p-obs': if (row) {
        abertas[row.id] = true; renderObs();
        var ta = $('egOList').querySelector('[data-rid="' + row.id + '"] textarea');
        if (ta) { ta.closest('.eg-oitem').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); focusNoScroll(ta); }
      } break;
      case 'p-del': if (row) { var p = P(), pos2 = p.rows.indexOf(row); p.rows.splice(pos2, 1); save(); renderPautas(); toast('Linha tirada.', function () { p.rows.splice(pos2, 0, row); renderPautas(); }); } break;
      case 'p-add': { var nr = linhaVazia(); P().rows.push(nr); save(); renderPautas(); var g = $('egGBody'); g.scrollTop = g.scrollHeight; focusNoScroll(g.querySelector('.eg-r[data-id="' + nr.id + '"] .eg-f-hora')); break; }
      case 'p-paste': { var pb = $('egPaste'); pb.classList.toggle('on'); if (pb.classList.contains('on')) { $('egPasteIn').value = ''; lerCaixa(); focusNoScroll($('egPasteIn')); } break; }
      case 'p-paste-cancel': $('egPaste').classList.remove('on'); break;
      case 'p-paste-ok': if (pasteRecs.length) { colar(S.tab, pasteRecs); $('egPaste').classList.remove('on'); $('egPasteIn').value = ''; } break;
      case 'p-new': {
        var antesP = clone(P());
        if (!arquivar(S.tab)) { toast('Esta pauta já está em branco.'); break; }
        save(); renderPautas(); toast('Pauta guardada em Anteriores. Esta aba começou em branco.', function () { S.pautas[S.tab] = antesP; renderPautas(); });
        break;
      }
      case 'h-ver': { var hid = b.closest('[data-hid]').getAttribute('data-hid'); histAberta[hid] = !histAberta[hid]; renderHist(); break; }
      case 'h-todas': histTodas = !histTodas; renderHist(); break;
      case 'h-reabrir': {
        var hid2 = b.closest('[data-hid]').getAttribute('data-hid'), pp = P(), antes2 = clone(pp);
        var x = pp.hist.filter(function (h) { return h.id === hid2; })[0]; if (!x) break;
        pp.hist.splice(pp.hist.indexOf(x), 1); arquivar(S.tab);
        var rows = clone(x.rows), t = tabDe(S.tab); while (rows.length < t.linhas) rows.push(linhaVazia());
        pp.rows = rows; save(); renderPautas();
        toast('Pauta de ' + (x.data || 'sem data') + ' reaberta.', function () { S.pautas[S.tab] = antes2; renderPautas(); });
        break;
      }
      /* calendário */
      case 'c-prev': cal.m--; if (cal.m < 0) { cal.m = 11; cal.y--; } renderCal(); break;
      case 'c-next': cal.m++; if (cal.m > 11) { cal.m = 0; cal.y++; } renderCal(); break;
      case 'c-today': { var d2 = new Date(NOW()); cal.y = d2.getFullYear(); cal.m = d2.getMonth(); cal.sel = hoje(); renderCal(); break; }
      case 'c-day': { cal.sel = b.getAttribute('data-k'); var d3 = fromKey(cal.sel); cal.y = d3.getFullYear(); cal.m = d3.getMonth(); cal.edit = null; renderCal(); abrirDia(); break; }
      case 'c-novo': { var d4 = new Date(cal.y, cal.m, 1), hj = fromKey(hoje()); if (hj.getFullYear() === cal.y && hj.getMonth() === cal.m) cal.sel = hoje(); else if (fromKey(cal.sel).getMonth() !== cal.m) cal.sel = dkey(d4); cal.edit = null; renderCal(); abrirDia(); break; }
      case 'c-close': fecharDia(); break;
      case 'a-cancel': cal.edit = null; $('egDText').value = ''; $('egDTime').value = ''; renderCal(); break;
      case 'a-toggle': case 'a-del': case 'a-edit': {
        var aid = b.closest('[data-aid]').getAttribute('data-aid'), a = S.agenda.filter(function (x) { return x.id === aid; })[0]; if (!a) break;
        if (act === 'a-toggle') { a.done = !a.done; save(); renderCal(); }
        else if (act === 'a-edit') { cal.edit = a.id; cal.tipo = a.tipo; $('egDText').value = a.t; $('egDTime').value = a.hora || ''; renderCal(); focusNoScroll($('egDText')); }
        else { var i3 = S.agenda.indexOf(a); S.agenda.splice(i3, 1); save(); renderCal(); toast('Apagado da agenda.', function () { S.agenda.splice(i3, 0, a); renderCal(); }); }
        break;
      }
      /* anotações */
      case 'n-add': novaNota(); break;
      case 'n-cor': S.ncor = b.getAttribute('data-cor'); save(); renderNotas(); break;
      case 'n-pin': case 'n-copy': case 'n-del': {
        var nid = b.closest('[data-nid]').getAttribute('data-nid'), n = S.notas.filter(function (x) { return x.id === nid; })[0]; if (!n) break;
        if (act === 'n-pin') { n.pin = !n.pin; save(); renderNotas(); }
        else if (act === 'n-copy') copiar(n.txt, 'Anotação copiada.');
        else { var i4 = S.notas.indexOf(n); S.notas.splice(i4, 1); save(); renderNotas(); toast('Anotação apagada.', function () { S.notas.splice(i4, 0, n); renderNotas(); }); }
        break;
      }
    }
  });
  $('egJDur').addEventListener('click', function () { if (jEstado(NOW()) === 'idle') { $('egJDurBox').classList.toggle('on'); $('egJStartBox').classList.remove('on'); $('egJDurIn').value = String(J().durMin); } });
  root.addEventListener('click', function (e) { if (e.target.closest('[data-act="j-dur-ok"]')) { J().durMin = +$('egJDurIn').value || 300; $('egJDurBox').classList.remove('on'); save(); renderJornada(true); } });
  $('egTypes').addEventListener('click', function (e) { var b = e.target.closest('[data-tipo]'); if (!b) return; cal.tipo = b.getAttribute('data-tipo'); renderCal(); });

  /* digitação (sem redesenhar a tabela: não perde o cursor nem a rolagem) */
  function rowDoCampo(el) { var h = el.closest('[data-id],[data-rid]'); return h ? rowById(h.getAttribute('data-id') || h.getAttribute('data-rid')) : null; }
  root.addEventListener('input', function (e) {
    var el = e.target, f = el.getAttribute && el.getAttribute('data-f');
    if (f) {
      var row = rowDoCampo(el); if (!row) return;
      row[f] = el.value; save();
      var rl = $('egGBody').querySelector('.eg-r[data-id="' + row.id + '"]'); if (rl) rl.classList.toggle('vz', vazia(row));
      if (f === 'obs') { autoAltura(el); var ib = $('egGBody').querySelector('.eg-r[data-id="' + row.id + '"] [data-act="p-obs"]'); if (ib) ib.classList.toggle('has', !!el.value.trim()); }
      return;
    }
    var nf = el.getAttribute && el.getAttribute('data-nf');
    if (nf) { var n = S.notas.filter(function (x) { return x.id === el.closest('[data-nid]').getAttribute('data-nid'); })[0]; if (n) { n.txt = el.value; save(); autoAltura(el); } return; }
    if (el.id === 'egFL') { F().lbl = el.value; save(); }
  });
  root.addEventListener('change', function (e) {
    var el = e.target, f = el.getAttribute && el.getAttribute('data-f'); if (!f) return;
    var row = rowDoCampo(el); if (!row) return;
    if (f === 'hora') { var m = row.hora.replace(/\D/g, ''); if (m.length === 3) m = '0' + m; if (m.length === 4) { row.hora = m.slice(0, 2) + ':' + m.slice(2); el.value = row.hora; } }
    if (f === 'obs') { row.obs = row.obs.trim(); if (!row.obs) { delete abertas[row.id]; } save(); return; }
    save();
    if (f === 'proc' || f === 'data') {
      var a = document.activeElement, sel = a && a.closest && a.closest('.eg-r[data-id]') ? { id: a.closest('.eg-r').getAttribute('data-id'), f: a.getAttribute('data-f') } : null;
      renderPautas();
      if (sel && sel.f) focusNoScroll($('egGBody').querySelector('.eg-r[data-id="' + sel.id + '"] [data-f="' + sel.f + '"]'));
    } else { renderTabs(); renderObs(); }
  });
  root.addEventListener('focusout', function (e) {
    var el = e.target; if (!el.matches || !el.matches('#egOList textarea')) return;
    setTimeout(function () { var r = rowDoCampo(el); if (r && !r.obs.trim() && !$('egOList').contains(document.activeElement)) { delete abertas[r.id]; renderObs(); } }, 150);
  });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { fecharDia(); fecharMenu(); $('egJStartBox').classList.remove('on'); $('egJDurBox').classList.remove('on'); }
    if (e.key === 'Enter' && e.target.id === 'egJStartIn') { e.preventDefault(); root.querySelector('[data-act="j-start-at"]').click(); }
    if (e.key === 'Enter' && (e.target.id === 'egFH' || e.target.id === 'egFM' || e.target.id === 'egFL')) { e.preventDefault(); var g = root.querySelector('[data-act="f-go"]'); if (g) g.click(); }
    if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('eg-field')) { e.preventDefault(); e.target.blur(); }
  });
  ['egFH', 'egFM'].forEach(function (id) {
    $(id).addEventListener('change', function () { var f = F(); f.h = Math.max(0, Math.min(9, parseInt($('egFH').value, 10) || 0)); f.m = Math.max(0, Math.min(59, parseInt($('egFM').value, 10) || 0)); save(); renderFoco(false); });
  });

  function copiar(txt, msg) {
    var ok = function () { toast(msg); };
    var fallback = function () {
      var ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) { toast('Não consegui copiar. Selecione e use Ctrl+C.'); } document.body.removeChild(ta);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, fallback); else fallback();
  }

  /* ================= RELÓGIO =================
     Um worker bate a cada segundo mesmo com a aba em segundo plano (o navegador freia os timers comuns). */
  var diaVisto = hoje();
  function novoDia() {
    if (J().start && dkey(new Date(J().start)) !== hoje()) S.jornada = jornadaVazia(J().durMin);
    virouDia(); save();
  }
  function tick() {
    tickJornada(); tickFoco();
    if (hoje() !== diaVisto) { diaVisto = hoje(); novoDia(); cal.sel = hoje(); renderTarefas(); renderCal(); renderJornada(true); }
    renderJornada(false); renderFoco(false); titulo();
  }
  var tickerOk = false;
  try {
    var w = new Worker(URL.createObjectURL(new Blob(['setInterval(function(){postMessage(0)},1000)'], { type: 'text/javascript' })));
    w.onmessage = tick; tickerOk = true;
  } catch (e) {}
  if (!tickerOk) setInterval(tick, 1000);
  document.addEventListener('visibilitychange', tick);

  /* ================= INÍCIO ================= */
  novoDia();
  initNotify();
  renderBell(); renderJornada(true); renderFoco(true); renderTarefas(); renderPautas(); renderCal(); renderNotas(); titulo();
})();
