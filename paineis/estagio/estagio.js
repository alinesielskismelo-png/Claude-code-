/* Área do Estágio — timer de turno, foco, tarefas do dia, pautas do Projudi, calendário e anotações.
   Dados: localStorage "estagio:v1" (no Workspace o localStorage é salvo no servidor). */
(function () {
  'use strict';
  var KEY = 'estagio:v1';
  var root = document.getElementById('eg');
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var NOW = function () { return window.__EG_NOW ? window.__EG_NOW() : Date.now(); };

  var TABS = [
    { id: 'rasc', nome: 'Rascunho AIJ', linhas: 5 },
    { id: 'corr', nome: 'Correção AIJ', linhas: 5 },
    { id: 'retr', nome: 'Retratação', linhas: 4 }
  ];
  var ST = { '': { nome: 'Sem status', c: 's0' }, nao: { nome: 'Não iniciada', c: 's1' }, and: { nome: 'Em andamento', c: 's2' }, ok: { nome: 'Concluída', c: 's3' } };
  var CHK = [
    { k: 'info', nome: 'Infos', dica: 'Chequei as informações no Projudi' },
    { k: 'degr', nome: 'Degravação', dica: 'Vi a degravação' },
    { k: 'pdf', nome: 'PDF', dica: 'Gerei o PDF' }
  ];
  var TIPOS = { comp: 'Compromisso', even: 'Evento', tare: 'Tarefa' };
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
  function dur(ms, seg) {
    ms = Math.max(0, ms); var s = Math.floor(ms / 1000);
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    return seg ? h + ':' + pad(m) + ':' + pad(x) : h + 'h' + pad(m);
  }
  function mmss(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function ic(id) { return '<svg class="ic"><use href="#i-' + id + '"/></svg>'; }

  /* ---------------- estado ---------------- */
  function linhaVazia() { return { id: uid(), data: '', hora: '', proc: '', aut: '', reu: '', mag: '', sit: '', acao: '', st: '', info: false, degr: false, pdf: false, obs: '' }; }
  function pautaVazia(t) { var rows = []; for (var i = 0; i < t.linhas; i++) rows.push(linhaVazia()); return { rows: rows, hist: [] }; }
  function padrao() {
    var p = {}; TABS.forEach(function (t) { p[t.id] = pautaVazia(t); });
    return {
      v: 1,
      timer: { start: null, pausedAt: null, pausedMs: 0, durMin: 300, fim: null, logged: false, aviso30: false },
      horas: {},
      foco: { min: 25, lbl: '', end: null, total: 0, dia: '', n: 0, mins: 0 },
      tarefas: { dia: hoje(), itens: [] },
      tab: 'rasc',
      pautas: p,
      agenda: [],
      notas: [],
      ncor: 'c1'
    };
  }
  var S;
  try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { S = null; }
  if (!S || S.v !== 1) S = padrao();
  (function migrar() {
    var d = padrao();
    Object.keys(d).forEach(function (k) { if (S[k] == null) S[k] = d[k]; });
    TABS.forEach(function (t) { if (!S.pautas[t.id]) S.pautas[t.id] = pautaVazia(t); if (!S.pautas[t.id].hist) S.pautas[t.id].hist = []; });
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
    toastT = setTimeout(function () { $('egToast').classList.remove('on'); toastUndo = null; }, undo ? 7000 : 3600);
  }
  $('egToastBtn').addEventListener('click', function () {
    var u = toastUndo; toastUndo = null; $('egToast').classList.remove('on');
    if (u) { u(); save(); }
  });

  /* ---------------- som ---------------- */
  var actx = null;
  function audio() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) {} return actx; }
  function chime(n) {
    var a = audio(); if (!a) return;
    var notas = [659.25, 783.99, 987.77, 1318.5];
    for (var i = 0; i < (n || 2); i++) {
      var o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + i * 0.22;
      o.type = 'sine'; o.frequency.value = notas[i % notas.length];
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9);
      o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + 1);
    }
  }
  root.addEventListener('pointerdown', audio, { once: true });

  /* ---------------- scroll: nunca pular para o topo ---------------- */
  function keep(el, fn) { var t = el ? el.scrollTop : 0, y = window.scrollY; fn(); if (el) el.scrollTop = t; if (Math.abs(window.scrollY - y) > 2) window.scrollTo(window.scrollX, y); }
  function focusNoScroll(el) { if (el) try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }

  /* ================= TIMER DO ESTÁGIO ================= */
  function T() { return S.timer; }
  function durMs() { return T().durMin * 60000; }
  function trabalhado(now) {
    var t = T(); if (!t.start) return 0;
    var fim = t.fim || now;
    var pausa = t.pausedMs + (t.pausedAt ? Math.max(0, fim - t.pausedAt) : 0);
    return Math.max(0, fim - t.start - pausa);
  }
  function estado() { var t = T(); if (!t.start) return 'idle'; if (t.fim) return 'fim'; if (t.pausedAt) return 'pausa'; return 'run'; }
  function registrarHoras() {
    var t = T(); if (!t.start || t.logged) return;
    var k = dkey(new Date(t.start));
    S.horas[k] = (S.horas[k] || 0) + Math.round(trabalhado(NOW()) / 60000);
    t.logged = true;
  }
  function concluirTurno(auto) {
    var t = T(); if (!t.start || t.fim) return;
    var now = NOW();
    if (t.pausedAt) { t.pausedMs += now - t.pausedAt; t.pausedAt = null; }
    if (auto) { t.fim = t.start + t.pausedMs + durMs(); } else t.fim = now;
    registrarHoras();
    save();
  }
  function novoTurno(startTs) {
    S.timer = { start: startTs, pausedAt: null, pausedMs: 0, durMin: T().durMin || 300, fim: null, logged: false, aviso30: false };
    save(); renderTimer(true);
  }
  function semana() {
    var d = new Date(NOW()); var dow = (d.getDay() + 6) % 7; var seg = new Date(d.getFullYear(), d.getMonth(), d.getDate() - dow);
    var tot = 0, dias = 0;
    for (var i = 0; i < 7; i++) {
      var k = dkey(new Date(seg.getFullYear(), seg.getMonth(), seg.getDate() + i));
      var m = S.horas[k] || 0;
      if (k === hoje() && T().start && !T().logged && dkey(new Date(T().start)) === k) m += Math.round(trabalhado(NOW()) / 60000);
      if (m > 0) { tot += m; dias++; }
    }
    return { min: tot, dias: dias };
  }
  var lastBtnState = '';
  function renderTimer(force) {
    var now = NOW(), st = estado(), t = T(), w = trabalhado(now), D = durMs();
    var rest = Math.max(0, D - w), frac = Math.min(1, w / D);
    $('egBig').textContent = st === 'fim' ? dur(w, false) : dur(rest, true);
    $('egBigLbl').textContent = { idle: 'para começar', run: 'faltam', pausa: 'em pausa', fim: (w >= D - 1000 ? 'turno cumprido' : 'cumpridas hoje') }[st];
    $('egPct').textContent = st === 'idle' ? '' : Math.floor(frac * 100) + '%';
    $('egRingBar').style.strokeDashoffset = String(552.92 * (1 - frac));
    $('egFStart').textContent = t.start ? hm(t.start) : '—';
    var saida = t.start ? (t.fim || (now + rest)) : null;
    $('egFEnd').textContent = saida ? hm(saida) : '—';
    $('egFDone').textContent = dur(w, false);
    $('egDurLbl').textContent = (t.durMin / 60) + 'h';
    $('egTTitle').textContent = st === 'fim' ? (w >= D - 1000 ? 'Turno cumprido' : 'Turno encerrado') : 'Turno de ' + (t.durMin / 60) + ' horas';
    var s = semana();
    $('egWeek').innerHTML = 'Esta semana: <b>' + dur(s.min * 60000, false) + '</b> em ' + s.dias + (s.dias === 1 ? ' dia' : ' dias') + (st === 'pausa' ? ' · a pausa não conta tempo e empurra a saída' : '');
    var key = st + '|' + confirmEnd;
    if (force || key !== lastBtnState) {
      lastBtnState = key;
      var b = '';
      if (st === 'idle') b = '<button type="button" class="eg-btn mag" data-act="t-go">' + ic('play') + 'Começar agora</button><button type="button" class="eg-btn" data-act="t-start-open">' + ic('clock') + 'Comecei às…</button>';
      if (st === 'run') b = '<button type="button" class="eg-btn" data-act="t-pause">' + ic('pause') + 'Pausar</button><button type="button" class="eg-btn" data-act="t-start-open">' + ic('edit') + 'Ajustar início</button>' + (confirmEnd ? '<button type="button" class="eg-btn warn" data-act="t-end-ok">' + ic('stop') + 'Confirmar: encerrar</button>' : '<button type="button" class="eg-btn" data-act="t-end">' + ic('stop') + 'Encerrar</button>');
      if (st === 'pausa') b = '<button type="button" class="eg-btn mag" data-act="t-resume">' + ic('play') + 'Retomar</button>' + (confirmEnd ? '<button type="button" class="eg-btn warn" data-act="t-end-ok">' + ic('stop') + 'Confirmar: encerrar</button>' : '<button type="button" class="eg-btn" data-act="t-end">' + ic('stop') + 'Encerrar</button>');
      if (st === 'fim') b = '<button type="button" class="eg-btn" data-act="t-reset">' + ic('undo') + 'Novo turno</button>';
      $('egTBtns').innerHTML = b;
    }
  }
  var confirmEnd = false, confirmT = null;

  function tickTimer() {
    var st = estado(); if (st !== 'run') return;
    var t = T(), w = trabalhado(NOW()), D = durMs();
    if (!t.aviso30 && D - w <= 30 * 60000 && D - w > 0 && D > 30 * 60000) { t.aviso30 = true; save(); chime(2); toast('Faltam 30 minutos para fechar o turno.'); }
    if (w >= D) { concluirTurno(true); chime(4); toast('Turno de ' + (t.durMin / 60) + 'h cumprido. Pode encerrar o dia.'); renderTimer(true); }
  }

  /* ================= FOCO ================= */
  var PRESETS = [15, 25, 45, 60];
  function F() { return S.foco; }
  function focoRest() { var f = F(); if (f.pausedLeft != null) return f.pausedLeft; return f.end ? f.end - NOW() : f.min * 60000; }
  function focoEstado() { var f = F(); if (f.pausedLeft != null) return 'pausa'; return f.end ? 'run' : 'idle'; }
  function renderFoco(force) {
    var f = F(), st = focoEstado(), rest = focoRest();
    if (f.dia !== hoje()) { f.dia = hoje(); f.n = 0; f.mins = 0; }
    $('egFClock').textContent = mmss(rest);
    $('egFoco').classList.toggle('run', st !== 'idle');
    $('egFBar').style.width = st === 'idle' ? '0' : Math.min(100, 100 * (1 - rest / f.total)) + '%';
    if (force) {
      $('egPresets').innerHTML = PRESETS.map(function (m) { return '<button type="button" class="eg-pre' + (f.min === m ? ' on' : '') + '" data-act="f-min" data-min="' + m + '"' + (st !== 'idle' ? ' disabled' : '') + '>' + m + ' min</button>'; }).join('');
      var b = st === 'idle' ? '<button type="button" class="eg-btn sm mag" data-act="f-go">' + ic('play') + 'Focar</button>'
        : (st === 'run' ? '<button type="button" class="eg-btn sm" data-act="f-pause">' + ic('pause') + 'Pausar</button>' : '<button type="button" class="eg-btn sm mag" data-act="f-resume">' + ic('play') + 'Retomar</button>')
          + ' <button type="button" class="eg-btn sm" data-act="f-stop">' + ic('x') + 'Parar</button>';
      $('egFBtns').innerHTML = b;
      if (document.activeElement !== $('egFocoLbl')) $('egFocoLbl').value = f.lbl || '';
      $('egFStat').textContent = f.n ? 'Hoje: ' + f.n + (f.n === 1 ? ' bloco' : ' blocos') + ' de foco · ' + f.mins + ' min' : 'Escolha um tempo curto, diga o que vai fazer e aperte Focar. O resto da página espera.';
      var opts = S.tarefas.itens.filter(function (i) { return !i.done; }).map(function (i) { return '<option value="' + esc(i.t) + '">'; }).join('');
      $('egFocoList').innerHTML = opts;
    }
  }
  function tickFoco() {
    var f = F(); if (focoEstado() !== 'run') return;
    if (f.end - NOW() <= 0) {
      f.end = null; f.n += 1; f.mins += Math.round(f.total / 60000); save();
      chime(3); toast('Bloco de foco concluído' + (f.lbl ? ': ' + f.lbl : '') + '. Respira, levanta, bebe água.');
      renderFoco(true);
    }
  }

  /* ================= TÍTULO DA ABA ================= */
  var lastTitle = '';
  function titulo() {
    var st = estado(), fs = focoEstado(), w = trabalhado(NOW()), rest = Math.max(0, durMs() - w), tt;
    if (fs === 'run') tt = '🎯 ' + mmss(focoRest()) + (st === 'run' ? ' · ⏳ ' + dur(rest, false) : '') + ' · Foco';
    else if (st === 'run') tt = '⏳ ' + dur(rest, true) + ' · Estágio';
    else if (st === 'pausa') tt = '⏸ ' + dur(rest, true) + ' · Estágio em pausa';
    else if (st === 'fim' && dkey(new Date(T().start)) === hoje()) tt = '✓ Estágio cumprido';
    else tt = 'Estágio';
    if (tt !== lastTitle) { lastTitle = tt; document.title = tt; }
  }

  /* ================= TAREFAS DO DIA ================= */
  function virouDia() {
    if (S.tarefas.dia !== hoje()) { S.tarefas = { dia: hoje(), itens: [] }; save(); return true; }
    return false;
  }
  function renderTarefas() {
    var it = S.tarefas.itens, ul = $('egTkList');
    var feitas = it.filter(function (i) { return i.done; }).length;
    $('egTkCount').textContent = it.length ? feitas + ' de ' + it.length + ' feitas' : 'Nenhuma tarefa ainda';
    $('egTkBar').style.width = it.length ? (100 * feitas / it.length) + '%' : '0';
    $('egTkClear').style.visibility = feitas ? 'visible' : 'hidden';
    keep(ul, function () {
      ul.innerHTML = it.length ? it.map(function (i) {
        return '<li class="eg-titem' + (i.done ? ' done' : '') + '" data-id="' + i.id + '">'
          + '<button type="button" class="eg-chk" data-act="tk-toggle" aria-pressed="' + !!i.done + '" title="' + (i.done ? 'Desmarcar' : 'Marcar como feita') + '">' + ic('check') + '</button>'
          + '<span class="tx">' + esc(i.t) + '</span>'
          + (i.done ? '' : '<button type="button" class="eg-ib" data-act="tk-foco" title="Focar nesta tarefa">' + ic('target') + '</button>')
          + '<button type="button" class="eg-ib" data-act="tk-del" title="Apagar">' + ic('x') + '</button></li>';
      }).join('') : '<li class="eg-empty">Coisas rápidas do dia: juntar um documento, responder alguém, conferir um mandado. À meia-noite a lista zera sozinha.</li>';
    });
    renderFoco(true);
    renderSum();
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
  function cheias(id) { return P(id).rows.filter(function (r) { return !vazia(r); }); }
  function dataDaPauta(id) {
    var c = {}; P(id).rows.forEach(function (r) { if (r.data) c[r.data] = (c[r.data] || 0) + 1; });
    var best = '', n = 0; Object.keys(c).forEach(function (k) { if (c[k] > n) { n = c[k]; best = k; } });
    return best;
  }
  function contagem(id) {
    var rows = P(id).rows, r = { tot: 0, ok: 0, and: 0, nao: 0, sem: 0 };
    rows.forEach(function (x) { if (vazia(x)) return; r.tot++; if (x.st === 'ok') r.ok++; else if (x.st === 'and') r.and++; else if (x.st === 'nao') r.nao++; else r.sem++; });
    return r;
  }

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
      if (mi > 0) { reu = resto.slice(1, mi).join(' / '); mag = resto[mi]; sit = resto[mi + 1] || ''; acao = resto[mi + 2] || ''; }
      else { reu = resto[1] || ''; mag = resto[2] || ''; sit = resto[3] || ''; acao = resto[4] || ''; }
      out.push({ data: x.data, hora: x.hora, proc: proc, aut: aut, reu: reu, mag: mag, sit: sit, acao: acao });
    });
    return out;
  }
  window.__egLerProjudi = lerProjudi;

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
    // ordena as linhas preenchidas por data/hora; as vazias ficam no fim
    var ch = p.rows.filter(function (x) { return !vazia(x); }), vz = p.rows.filter(vazia);
    ch.sort(function (a, b) { return ordem(a) < ordem(b) ? -1 : ordem(a) > ordem(b) ? 1 : 0; });
    p.rows = ch.concat(vz);
    save(); renderPautas();
    var nome = tabDe(tabId).nome;
    toast(add ? add + (add === 1 ? ' audiência colada' : ' audiências coladas') + ' em ' + nome + (rep ? ' · ' + rep + ' já estava' + (rep > 1 ? 'm' : '') + ' na pauta' : '') : 'Essas audiências já estavam na pauta de ' + nome + '.',
      add ? function () { S.pautas[tabId] = antes; renderPautas(); } : null);
  }
  function ordem(r) { var d = (r.data || '').split('/'); return (d[2] || '9999') + (d[1] || '99') + (d[0] || '99') + (r.hora || '99:99'); }

  var pautaData = '';
  function linhaHTML(r, i) {
    var s = ST[r.st] || ST[''];
    var h = '<div class="eg-r ' + s.c + (r.data && r.data === pautaData ? ' same' : '') + '" data-id="' + r.id + '">'
      + '<span class="n">' + (i + 1) + '</span>'
      + '<span class="hora"><input class="eg-field eg-f-hora" data-f="hora" value="' + esc(r.hora) + '" placeholder="hh:mm" maxlength="5" inputmode="numeric" aria-label="Horário"><input class="eg-field eg-f-data" data-f="data" value="' + esc(r.data) + '" placeholder="dd/mm/aaaa" maxlength="10" aria-label="Data"></span>'
      + '<span class="proc eg-procw"><input class="eg-field eg-f-proc" data-f="proc" value="' + esc(r.proc) + '" placeholder="nº do processo" aria-label="Processo">' + (r.proc ? '<button type="button" class="eg-ib" data-act="p-copy" title="Copiar nº do processo">' + ic('copy') + '</button>' : '') + '</span>'
      + '<span class="par"><input class="eg-field eg-f-aut" data-f="aut" value="' + esc(r.aut) + '" placeholder="Parte autora" aria-label="Parte autora"><input class="eg-field eg-f-reu" data-f="reu" value="' + esc(r.reu) + '" placeholder="Parte ré" aria-label="Parte ré"></span>'
      + '<span class="mag"><input class="eg-field eg-f-mag" data-f="mag" value="' + esc(r.mag) + '" placeholder="Magistrado" aria-label="Magistrado"></span>'
      + '<span class="stc"><button type="button" class="eg-st ' + s.c + '" data-act="p-st" aria-haspopup="menu"><i></i>' + s.nome + '</button></span>';
    CHK.forEach(function (c, n) {
      h += '<span class="eg-cb k' + (n + 1) + '"><button type="button" class="eg-tg' + (r[c.k] ? ' on' : '') + '" data-act="p-chk" data-k="' + c.k + '" aria-pressed="' + !!r[c.k] + '" title="' + c.dica + '"><span class="o">' + ic('check') + '</span>' + c.nome + '</button></span>';
    });
    h += '<span class="ra eg-ra"><button type="button" class="eg-ib' + (r.obs ? ' has' : '') + '" data-act="p-obs" title="Observação">' + ic('note') + '</button><button type="button" class="eg-ib" data-act="p-del" title="Tirar esta linha">' + ic('x') + '</button></span>'
      + (r.obs ? '<span class="eg-obsv">' + esc(r.obs) + '</span>' : '')
      + '<div class="eg-obs' + (abertas[r.id] ? ' on' : '') + '"><textarea data-f="obs" placeholder="Observação desta audiência (advogado, laudo, pendência…)">' + esc(r.obs) + '</textarea></div>'
      + '</div>';
    return h;
  }
  var abertas = {};
  function renderTabs() {
    $('egTabs').innerHTML = TABS.map(function (t) {
      var c = contagem(t.id), dots = '';
      P(t.id).rows.forEach(function (r) { if (!vazia(r)) dots += '<i class="' + (ST[r.st] || ST['']).c + '"></i>'; });
      return '<button type="button" role="tab" class="eg-tab' + (S.tab === t.id ? ' on' : '') + '" data-act="p-tab" data-tab="' + t.id + '" aria-selected="' + (S.tab === t.id) + '">' + t.nome
        + '<span class="dots">' + dots + '</span><span class="ct' + (c.tot && c.ok === c.tot ? ' ok' : '') + '">' + (c.tot ? c.ok + '/' + c.tot : 'vazia') + '</span></button>';
    }).join('');
  }
  function renderPautas() {
    renderTabs();
    var p = P(), t = tabDe(S.tab), c = contagem(S.tab), dt = dataDaPauta(S.tab);
    pautaData = dt;
    $('egPTitle').textContent = t.nome + (dt ? ' · ' + dt : '');
    $('egPInfo').textContent = c.tot ? c.tot + (c.tot === 1 ? ' audiência' : ' audiências') + ' · ' + c.ok + ' concluída' + (c.ok === 1 ? '' : 's') + ' · ' + c.and + ' em andamento · ' + c.nao + ' não iniciada' + (c.nao === 1 ? '' : 's') : 'Pauta em branco: cole do Projudi ou preencha à mão.';
    var g = $('egGBody');
    keep(g, function () {
      g.innerHTML = '<div class="eg-r eg-rh"><span class="n">#</span><span>Horário</span><span>Processo</span><span>Partes</span><span class="mag">Magistrado</span><span>Status</span>'
        + CHK.map(function (c) { return '<span class="c" title="' + c.dica + '">' + (c.k === 'info' ? 'Chequei infos' : c.k === 'degr' ? 'Vi degravação' : 'Gerei PDF') + '</span>'; }).join('') + '<span></span></div>'
        + p.rows.map(linhaHTML).join('');
    });
    $('egGFoot').textContent = p.rows.length + (p.rows.length === 1 ? ' linha' : ' linhas');
    renderHist();
    renderSum();
  }
  function atualizarLinha(row) {
    var el = $('egGBody').querySelector('.eg-r[data-id="' + row.id + '"]'); if (!el) return renderPautas();
    var s = ST[row.st] || ST[''];
    el.className = 'eg-r ' + s.c + (row.data && row.data === pautaData ? ' same' : '');
    var b = el.querySelector('.eg-st'); b.className = 'eg-st ' + s.c; b.innerHTML = '<i></i>' + s.nome;
    CHK.forEach(function (c) { var x = el.querySelector('.eg-tg[data-k="' + c.k + '"]'); x.classList.toggle('on', !!row[c.k]); x.setAttribute('aria-pressed', !!row[c.k]); });
    renderTabs();
    var cc = contagem(S.tab);
    $('egPInfo').textContent = cc.tot + (cc.tot === 1 ? ' audiência' : ' audiências') + ' · ' + cc.ok + ' concluída' + (cc.ok === 1 ? '' : 's') + ' · ' + cc.and + ' em andamento · ' + cc.nao + ' não iniciada' + (cc.nao === 1 ? '' : 's');
    renderSum();
  }
  function rowById(id) { return P().rows.filter(function (r) { return r.id === id; })[0]; }
  function setStatus(row, st, msg) {
    var antes = row.st; row.st = st; save(); atualizarLinha(row);
    if (msg) toast(msg, function () { row.st = antes; atualizarLinha(row); });
  }
  function toggleChk(row, k) {
    var antes = clone(row);
    row[k] = !row[k];
    var todos = CHK.every(function (c) { return row[c.k]; });
    var msg = null;
    if (todos && row.st !== 'ok') { row.st = 'ok'; msg = 'Tudo conferido: marquei como concluída.'; }
    else if (!todos && row.st === 'ok' && !row[k]) { row.st = 'and'; }
    else if (row[k] && (row.st === '' || row.st === 'nao')) { row.st = 'and'; }
    save(); atualizarLinha(row);
    if (msg) toast(msg, function () { Object.assign(row, antes); atualizarLinha(row); });
  }

  /* menu de status */
  var menuRow = null, menuBtn = null;
  function abrirMenu(btn, row) {
    menuRow = row; menuBtn = btn;
    var m = $('egMenu');
    m.innerHTML = ['', 'nao', 'and', 'ok'].map(function (k) { return '<button type="button" role="menuitem" class="' + ST[k].c + (row.st === k ? ' cur' : '') + '" data-st="' + k + '"><i></i>' + ST[k].nome + '</button>'; }).join('');
    m.classList.add('on');
    posMenu();
  }
  function posMenu() {
    var m = $('egMenu'), btn = menuBtn; if (!btn || !btn.isConnected) return fecharMenu();
    var r = btn.getBoundingClientRect(), h = m.offsetHeight, w = m.offsetWidth;
    if (r.bottom < 0 || r.top > window.innerHeight) return fecharMenu();
    var top = r.bottom + 6; if (top + h > window.innerHeight - 8) top = Math.max(8, r.top - h - 6);
    var left = Math.min(r.left, window.innerWidth - w - 8);
    m.style.top = top + 'px'; m.style.left = Math.max(8, left) + 'px';
  }
  function fecharMenu() { $('egMenu').classList.remove('on'); menuRow = null; menuBtn = null; }
  $('egMenu').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-st]'); if (!b || !menuRow) return;
    var row = menuRow; fecharMenu(); setStatus(row, b.getAttribute('data-st'));
  });
  document.addEventListener('pointerdown', function (e) { if (menuRow && !e.target.closest('#egMenu') && !e.target.closest('.eg-st')) fecharMenu(); }, true);
  window.addEventListener('resize', fecharMenu);
  document.addEventListener('scroll', function () { if (menuRow) posMenu(); }, true);

  /* histórico de pautas */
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
    var a = document.activeElement;
    if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.isContentEditable)) return;
    var txt = (e.clipboardData || window.clipboardData).getData('text');
    var recs = lerProjudi(txt);
    if (!recs.length) return;
    e.preventDefault();
    colar(S.tab, recs);
  });

  /* ================= CALENDÁRIO ================= */
  var cal = { y: 0, m: 0, sel: hoje(), tipo: 'comp', edit: null, mais: false };
  (function () { var d = new Date(NOW()); cal.y = d.getFullYear(); cal.m = d.getMonth(); })();
  function itensDoDia(k) { return S.agenda.filter(function (a) { return a.dia === k; }).sort(function (a, b) { return (a.hora || '99') < (b.hora || '99') ? -1 : 1; }); }
  function renderCal() {
    $('egMes').textContent = MESES[cal.m].charAt(0).toUpperCase() + MESES[cal.m].slice(1) + ' de ' + cal.y;
    var ini = new Date(cal.y, cal.m, 1), off = ini.getDay(), h = '', hk = hoje();
    var porDia = {}; S.agenda.forEach(function (a) { (porDia[a.dia] = porDia[a.dia] || []).push(a); });
    for (var i = 0; i < 42; i++) {
      var d = new Date(cal.y, cal.m, 1 - off + i), k = dkey(d), its = porDia[k] || [];
      if (i >= 35 && d.getMonth() !== cal.m) break;
      var tipos = {}; its.forEach(function (a) { tipos[a.tipo] = 1; });
      h += '<button type="button" class="eg-day' + (d.getMonth() !== cal.m ? ' out' : '') + (k === hk ? ' hoje' : '') + (k === cal.sel ? ' sel' : '') + '" data-act="c-day" data-k="' + k + '" title="' + its.length + ' na agenda">' + d.getDate()
        + '<span class="dt">' + Object.keys(tipos).map(function (t) { return '<i class="t-' + t + '"></i>'; }).join('') + '</span></button>';
    }
    $('egDays').innerHTML = h;
    var sd = fromKey(cal.sel);
    $('egDTitle').textContent = (cal.sel === hk ? 'Hoje, ' : SEM[sd.getDay()].replace('-feira', '') + ', ') + sd.getDate() + ' de ' + MESES[sd.getMonth()];
    var its = itensDoDia(cal.sel), ul = $('egDList');
    keep(ul, function () {
      ul.innerHTML = its.length ? its.map(function (a) {
        return '<li class="eg-ditem t-' + a.tipo + (a.done ? ' done' : '') + '" data-aid="' + a.id + '">'
          + (a.tipo === 'tare' ? '<button type="button" class="eg-chk" data-act="a-toggle" title="Feita">' + ic('check') + '</button>' : '')
          + (a.hora ? '<span class="tm">' + esc(a.hora) + '</span>' : '')
          + '<span class="tx">' + esc(a.t) + '</span>'
          + '<button type="button" class="eg-ib" data-act="a-edit" title="Editar">' + ic('edit') + '</button>'
          + '<button type="button" class="eg-ib" data-act="a-del" title="Apagar">' + ic('x') + '</button></li>';
      }).join('') : '<li class="eg-empty">Nada marcado neste dia.</li>';
    });
    Array.prototype.forEach.call($('egTypes').children, function (b) { b.classList.toggle('on', b.getAttribute('data-tipo') === cal.tipo); });
    $('egDSubmit').querySelector('span').textContent = cal.edit ? 'Salvar alteração' : 'Adicionar neste dia';
    // próximos
    var fut = S.agenda.filter(function (a) { return a.dia >= hk && !a.done; }).sort(function (a, b) { return (a.dia + (a.hora || '99')) < (b.dia + (b.hora || '99')) ? -1 : 1; });
    var lim = cal.mais ? 15 : 5;
    $('egNext').innerHTML = fut.length ? fut.slice(0, lim).map(function (a) {
      var d = fromKey(a.dia);
      return '<li><button type="button" class="eg-nitem t-' + a.tipo + '" data-act="c-day" data-k="' + a.dia + '"><span class="d">' + (a.dia === hk ? 'Hoje' : pad(d.getDate()) + '/' + pad(d.getMonth() + 1)) + (a.hora ? ' ' + esc(a.hora) : '') + '</span><i></i><span class="tx">' + esc(a.t) + '</span></button></li>';
    }).join('') + (fut.length > 5 ? '<li><button type="button" class="eg-link" data-act="c-mais">' + (cal.mais ? 'Mostrar menos' : 'Ver mais (' + (fut.length - 5) + ')') + '</button></li>' : '')
      : '<li class="eg-note">Nada pela frente. Use o painel ao lado para marcar.</li>';
    renderSum();
  }
  $('egDForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var t = $('egDText').value.trim(); if (!t) { focusNoScroll($('egDText')); return; }
    var hr = $('egDTime').value || '';
    if (cal.edit) {
      var a = S.agenda.filter(function (x) { return x.id === cal.edit; })[0];
      if (a) { a.t = t; a.hora = hr; a.tipo = cal.tipo; }
      cal.edit = null;
    } else S.agenda.push({ id: uid(), dia: cal.sel, hora: hr, t: t, tipo: cal.tipo, done: false });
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
      }).join('') : '<div class="eg-empty" style="grid-column:1/-1">' + (q ? 'Nada encontrado para “' + esc(nBusca) + '”.' : 'Um lugar para o que aparece no meio do expediente: um artigo para ler depois, um modelo de despacho, um telefone.') + '</div>';
      Array.prototype.forEach.call(box.querySelectorAll('textarea'), autoAltura);
    });
  }
  function autoAltura(ta) { ta.style.height = 'auto'; ta.style.height = Math.min(160, Math.max(48, ta.scrollHeight)) + 'px'; }
  function novaNota() {
    var v = $('egNIn').value.trim(); if (!v) return;
    S.notas.push({ id: uid(), txt: v, cor: S.ncor, pin: false, at: NOW() });
    $('egNIn').value = ''; autoAltura($('egNIn')); save(); renderNotas();
    $('egNList').scrollTop = 0;
  }
  $('egNIn').addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); novaNota(); } });
  $('egNIn').addEventListener('input', function () { autoAltura(this); });
  $('egNSearch').addEventListener('input', function () { nBusca = this.value.trim(); renderNotas(); });

  /* ================= RESUMO DO TOPO ================= */
  function renderSum() {
    var d = new Date(NOW());
    $('egHoje').textContent = SEM[d.getDay()] + ', ' + d.getDate() + ' de ' + MESES[d.getMonth()] + ' de ' + d.getFullYear() + ' · 2º JVDFM · Goiânia';
    var abertas = S.tarefas.itens.filter(function (i) { return !i.done; }).length;
    var h = '<span class="eg-chip"><b>' + abertas + '</b> ' + (abertas === 1 ? 'tarefa aberta' : 'tarefas abertas') + '</span>';
    TABS.forEach(function (t) {
      var c = contagem(t.id); if (!c.tot) return;
      h += '<button type="button" class="eg-chip" data-act="p-goto" data-tab="' + t.id + '">' + t.nome.replace(' AIJ', '') + ' <b>' + c.ok + '/' + c.tot + '</b><span class="eg-mini"><i style="width:' + (100 * c.ok / c.tot) + '%"></i></span></button>';
    });
    var prox = S.agenda.filter(function (a) { return a.dia === hoje() && !a.done; }).length;
    if (prox) h += '<span class="eg-chip"><b>' + prox + '</b> na agenda hoje</span>';
    $('egSum').innerHTML = h;
  }

  /* ================= CLIQUES ================= */
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b || !root.contains(b)) return;
    var act = b.getAttribute('data-act'), now = NOW();
    var rowEl = b.closest('.eg-r[data-id]'), row = rowEl ? rowById(rowEl.getAttribute('data-id')) : null;
    switch (act) {
      /* timer */
      case 't-go': novoTurno(now); toast('Turno começou às ' + hm(now) + '. Saída prevista ' + hm(now + durMs()) + '.'); break;
      case 't-start-open': {
        var box = $('egTStartBox'); box.classList.add('on'); $('egTDurBox').classList.remove('on');
        $('egTStartIn').value = T().start && !T().fim ? hm(T().start) : hm(now); $('egTStartErr').textContent = '';
        focusNoScroll($('egTStartIn')); break;
      }
      case 't-start-cancel': $('egTStartBox').classList.remove('on'); break;
      case 't-start-at': {
        var v = $('egTStartIn').value; if (!/^\d{2}:\d{2}$/.test(v)) { $('egTStartErr').textContent = 'Digite um horário.'; break; }
        var d = new Date(now); d.setHours(+v.slice(0, 2), +v.slice(3), 0, 0);
        if (d.getTime() > now) { $('egTStartErr').textContent = 'Esse horário ainda não chegou.'; break; }
        if (estado() === 'run' || estado() === 'pausa') { T().start = d.getTime(); T().aviso30 = false; save(); renderTimer(true); tickTimer(); }
        else { novoTurno(d.getTime()); tickTimer(); }
        $('egTStartBox').classList.remove('on');
        if (estado() !== 'fim') toast('Início ajustado para ' + v + '. Saída prevista ' + hm(now + Math.max(0, durMs() - trabalhado(now))) + '.');
        break;
      }
      case 't-pause': T().pausedAt = now; save(); renderTimer(true); break;
      case 't-resume': T().pausedMs += now - T().pausedAt; T().pausedAt = null; save(); renderTimer(true); break;
      case 't-end': confirmEnd = true; renderTimer(true); clearTimeout(confirmT); confirmT = setTimeout(function () { confirmEnd = false; renderTimer(true); }, 5000); break;
      case 't-end-ok': {
        confirmEnd = false; var antes = clone(S.timer), horasAntes = clone(S.horas);
        concluirTurno(false); renderTimer(true);
        toast('Turno encerrado com ' + dur(trabalhado(NOW()), false) + '.', function () { S.timer = antes; S.horas = horasAntes; renderTimer(true); });
        break;
      }
      case 't-reset': S.timer = { start: null, pausedAt: null, pausedMs: 0, durMin: T().durMin, fim: null, logged: false, aviso30: false }; save(); renderTimer(true); break;
      case 't-dur': $('egTDurBox').classList.toggle('on'); $('egTStartBox').classList.remove('on'); $('egTDurIn').value = String(T().durMin); break;
      case 't-dur-ok': T().durMin = +$('egTDurIn').value || 300; T().aviso30 = false; $('egTDurBox').classList.remove('on'); save(); renderTimer(true); tickTimer(); break;
      /* foco */
      case 'f-min': F().min = +b.getAttribute('data-min'); save(); renderFoco(true); break;
      case 'f-go': { var f = F(); f.lbl = $('egFocoLbl').value.trim(); f.total = f.min * 60000; f.end = now + f.total; f.pausedLeft = null; save(); renderFoco(true); break; }
      case 'f-pause': F().pausedLeft = F().end - now; F().end = null; save(); renderFoco(true); break;
      case 'f-resume': F().end = now + F().pausedLeft; F().pausedLeft = null; save(); renderFoco(true); break;
      case 'f-stop': F().end = null; F().pausedLeft = null; save(); renderFoco(true); break;
      /* tarefas */
      case 'tk-toggle': case 'tk-del': case 'tk-foco': {
        virouDia();
        var li = b.closest('[data-id]'), id = li && li.getAttribute('data-id');
        var it = S.tarefas.itens.filter(function (x) { return x.id === id; })[0]; if (!it) { renderTarefas(); break; }
        if (act === 'tk-toggle') { it.done = !it.done; save(); renderTarefas(); }
        else if (act === 'tk-foco') { $('egFocoLbl').value = it.t; F().lbl = it.t; save(); focusNoScroll($('egFocoLbl')); toast('Escolha o tempo e aperte Focar.'); }
        else { var pos = S.tarefas.itens.indexOf(it); S.tarefas.itens.splice(pos, 1); save(); renderTarefas(); toast('Tarefa apagada.', function () { S.tarefas.itens.splice(pos, 0, it); renderTarefas(); }); }
        break;
      }
      case 'tk-clear-done': {
        var antesT = clone(S.tarefas.itens); S.tarefas.itens = S.tarefas.itens.filter(function (x) { return !x.done; }); save(); renderTarefas();
        toast('Feitas tiradas da lista.', function () { S.tarefas.itens = antesT; renderTarefas(); }); break;
      }
      /* pautas */
      case 'p-tab': case 'p-goto': {
        S.tab = b.getAttribute('data-tab'); save(); fecharMenu();
        $('egPaste').classList.remove('on'); renderPautas();
        if (act === 'p-goto') { var top = $('egPautas').getBoundingClientRect().top + window.scrollY - 12; window.scrollTo({ top: top, behavior: 'smooth' }); }
        break;
      }
      case 'p-st': if (row) { if (menuRow === row) fecharMenu(); else abrirMenu(b, row); } break;
      case 'p-chk': if (row) toggleChk(row, b.getAttribute('data-k')); break;
      case 'p-copy': if (row && row.proc) copiar(row.proc, 'Processo ' + row.proc + ' copiado.'); break;
      case 'p-obs': if (row) { abertas[row.id] = !abertas[row.id]; var ob = rowEl.querySelector('.eg-obs'); ob.classList.toggle('on', !!abertas[row.id]); if (abertas[row.id]) focusNoScroll(ob.querySelector('textarea')); } break;
      case 'p-del': if (row) { var p = P(), pos2 = p.rows.indexOf(row); p.rows.splice(pos2, 1); save(); renderPautas(); toast('Linha tirada.', function () { p.rows.splice(pos2, 0, row); renderPautas(); }); } break;
      case 'p-add': { var nr = linhaVazia(); P().rows.push(nr); save(); renderPautas(); var g = $('egGBody'); g.scrollTop = g.scrollHeight; var el = g.querySelector('.eg-r[data-id="' + nr.id + '"] .eg-f-hora'); focusNoScroll(el); break; }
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
        pp.hist.splice(pp.hist.indexOf(x), 1);
        arquivar(S.tab);
        var rows = clone(x.rows); var t = tabDe(S.tab); while (rows.length < t.linhas) rows.push(linhaVazia());
        pp.rows = rows; save(); renderPautas();
        toast('Pauta de ' + (x.data || 'sem data') + ' reaberta.', function () { S.pautas[S.tab] = antes2; renderPautas(); });
        break;
      }
      /* calendário */
      case 'c-prev': cal.m--; if (cal.m < 0) { cal.m = 11; cal.y--; } renderCal(); break;
      case 'c-next': cal.m++; if (cal.m > 11) { cal.m = 0; cal.y++; } renderCal(); break;
      case 'c-today': { var d2 = new Date(NOW()); cal.y = d2.getFullYear(); cal.m = d2.getMonth(); cal.sel = hoje(); renderCal(); break; }
      case 'c-day': { cal.sel = b.getAttribute('data-k'); var d3 = fromKey(cal.sel); cal.y = d3.getFullYear(); cal.m = d3.getMonth(); cal.edit = null; renderCal(); break; }
      case 'c-mais': cal.mais = !cal.mais; renderCal(); break;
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
  $('egTypes').addEventListener('click', function (e) { var b = e.target.closest('[data-tipo]'); if (!b) return; cal.tipo = b.getAttribute('data-tipo'); renderCal(); });

  /* digitação nos campos (sem redesenhar a tabela: não perde o cursor nem a rolagem) */
  root.addEventListener('input', function (e) {
    var el = e.target;
    var f = el.getAttribute && el.getAttribute('data-f');
    if (f) {
      var rowEl = el.closest('.eg-r[data-id]'), row = rowEl && rowById(rowEl.getAttribute('data-id')); if (!row) return;
      row[f] = el.value; save();
      if (f === 'obs') { var ib = rowEl.querySelector('[data-act="p-obs"]'); ib.classList.toggle('has', !!el.value.trim()); }
      return;
    }
    var nf = el.getAttribute && el.getAttribute('data-nf');
    if (nf) {
      var nid = el.closest('[data-nid]').getAttribute('data-nid'), n = S.notas.filter(function (x) { return x.id === nid; })[0];
      if (n) { n.txt = el.value; save(); autoAltura(el); }
    }
    if (el.id === 'egFocoLbl') { F().lbl = el.value; save(); }
  });
  /* ao sair de um campo da pauta, atualiza o que depende dele (data da pauta, botão de copiar, obs) */
  root.addEventListener('change', function (e) {
    var el = e.target, f = el.getAttribute && el.getAttribute('data-f'); if (!f) return;
    var rowEl = el.closest('.eg-r[data-id]'), row = rowEl && rowById(rowEl.getAttribute('data-id')); if (!row) return;
    if (f === 'hora') { var m = row.hora.replace(/\D/g, ''); if (m.length === 3) m = '0' + m; if (m.length === 4) { row.hora = m.slice(0, 2) + ':' + m.slice(2); el.value = row.hora; } }
    if (f === 'obs') { row.obs = row.obs.trim(); }
    save();
    if (f === 'proc' || f === 'obs' || f === 'data') {
      var a = document.activeElement, sel = a && a.closest && a.closest('.eg-r[data-id]') ? { id: a.closest('.eg-r').getAttribute('data-id'), f: a.getAttribute('data-f') } : null;
      renderPautas();
      if (sel && sel.f) { var x = $('egGBody').querySelector('.eg-r[data-id="' + sel.id + '"] [data-f="' + sel.f + '"]'); if (x) { if (sel.f === 'obs') { abertas[sel.id] = true; x.closest('.eg-obs').classList.add('on'); } focusNoScroll(x); } }
    } else { renderTabs(); renderSum(); }
  });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { fecharMenu(); $('egTStartBox').classList.remove('on'); $('egTDurBox').classList.remove('on'); }
    if (e.key === 'Enter' && e.target.id === 'egTStartIn') { e.preventDefault(); root.querySelector('[data-act="t-start-at"]').click(); }
    if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('eg-field')) { e.preventDefault(); e.target.blur(); }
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
     Um "worker" bate a cada segundo mesmo com a aba em segundo plano (o navegador freia os timers comuns),
     para a contagem no título da aba continuar certa. */
  var diaVisto = hoje();
  function tick() {
    tickTimer(); tickFoco();
    if (hoje() !== diaVisto) {
      diaVisto = hoje();
      virouDia();
      if (T().start && dkey(new Date(T().start)) !== hoje()) {
        if (!T().fim) concluirTurno(true);
        S.timer = { start: null, pausedAt: null, pausedMs: 0, durMin: T().durMin, fim: null, logged: false, aviso30: false }; save();
      }
      cal.sel = hoje(); renderTarefas(); renderCal(); renderTimer(true); renderSum();
    }
    renderTimer(false); renderFoco(false); titulo();
  }
  var tickerOk = false;
  try {
    var w = new Worker(URL.createObjectURL(new Blob(['setInterval(function(){postMessage(0)},1000)'], { type: 'text/javascript' })));
    w.onmessage = tick; tickerOk = true;
  } catch (e) {}
  if (!tickerOk) setInterval(tick, 1000);
  document.addEventListener('visibilitychange', tick);

  /* ================= INÍCIO ================= */
  // turno de um dia anterior que ficou aberto: fecha e registra
  if (T().start && dkey(new Date(T().start)) !== hoje()) {
    if (!T().fim) concluirTurno(true);
    S.timer = { start: null, pausedAt: null, pausedMs: 0, durMin: T().durMin, fim: null, logged: false, aviso30: false };
  }
  virouDia();
  if (F().end && F().end <= NOW()) { F().end = null; }
  renderTimer(true); renderFoco(true); renderTarefas(); renderPautas(); renderCal(); renderNotas(); titulo();
  save();
})();
