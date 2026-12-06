/* Prévia SOMENTE LEITURA do Painel, dentro da página do Workspace (mesma origem).
   - Usa o shim do próprio site (lib/runner/shim.ts) com os dados reais (kv) carregados uma vez.
   - Nada é gravado: kv:set é ignorado; no Google só passam ferramentas de leitura.
   Uso: await PV.load({ blocks:[{head, body}], w:1440, h:900, scale:0.75 }) */
(function(){
const ART = "83e308e8-60d2-4734-a853-4109091b4da8";
const RAW = "https://raw.githubusercontent.com/alinesielskismelo-png/Claude-code-/";
const READ = /^(list_calendars|list_events|search_threads|get_thread|list_drafts|search_files|get_values|get_spreadsheet)$/;
const PV = window.PV = window.PV || {};
PV.raw = async (ref, path) => (await fetch(RAW + ref + "/" + path + "?t=" + Date.now(), { cache: "no-store" })).text();
PV.init = async () => {
  if (!PV.code) { const j = await (await fetch("/api/artifacts/" + ART)).json(); PV.code = j.code; PV.version = j.version.number; }
  if (!PV.kv) PV.kv = (await (await fetch("/api/artifacts/" + ART + "/kv")).json()).kv || {};
  if (!PV.shim) { const t = await PV.raw("main", "lib/runner/shim.ts"); PV.shim = t.slice(t.indexOf("String.raw`") + 11, t.lastIndexOf("`;")); }
  return PV.version;
};
PV.strip = (code, tag) => code.replace(new RegExp("<!--" + tag + ":INICIO-->[\\s\\S]*?<!--" + tag + ":FIM-->", "g"), "");
PV.inject = (code, head, body) => {
  if (head) { const i = code.indexOf("</head>"); code = code.slice(0, i) + head + code.slice(i); }
  if (body) { const i = code.lastIndexOf("</body>"); code = code.slice(0, i) + body + code.slice(i); }
  return code;
};
PV.load = async (o) => {
  o = o || {}; await PV.init();
  let code = PV.code;
  (o.strip || []).forEach(t => { code = PV.strip(code, t); });
  (o.blocks || []).forEach(b => { code = PV.inject(code, b.head, b.body); });
  const ch = new MessageChannel();
  ch.port1.onmessage = async (ev) => {
    const m = ev.data || {};
    if (m.type !== "rpc") return;
    const ans = (result, error) => ch.port1.postMessage({ type: "rpc:result", id: m.id, result, error });
    if (m.method === "mcp") {
      const [server, tool, args] = m.args;
      if (!READ.test(String(tool).replace(/^.*__/, ""))) return ans(undefined, { code: "preview", message: "Prévia: nada é alterado." });
      try { const r = await fetch("/api/mcp", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ server, tool, args: args || {} }) }); const j = await r.json(); return j.error ? ans(undefined, j.error) : ans(j); }
      catch (e) { return ans(undefined, { code: "server_unavailable", message: "offline" }); }
    }
    ans(undefined, { code: "preview", message: "Prévia" });
  };
  const kv = JSON.parse(JSON.stringify(PV.kv));
  if (o.kvPatch) Object.assign(kv, o.kvPatch);
  window.__PVBOOT = { kv, port: ch.port2 };
  const boot = '<base href="' + location.origin + '/">' + "<script>window.__ART_BOOT=parent.__PVBOOT;" + (o.pre || "") + "<\/script><script>" + PV.shim + "<\/script>";
  const hm = code.match(/<head(\s[^>]*)?>/i); const at = hm.index + hm[0].length;
  code = code.slice(0, at) + boot + code.slice(at);
  document.body.innerHTML = ""; document.body.style.cssText = "margin:0;overflow:hidden;background:#ddd";
  const w = o.w || 1440, h = o.h || 900, s = o.scale || 1;
  const f = document.createElement("iframe"); f.id = "pv";
  f.style.cssText = "position:fixed;left:0;top:0;border:0;transform-origin:0 0;width:" + w + "px;height:" + h + "px;transform:scale(" + s + ");background:#fff";
  document.body.appendChild(f);
  const u = URL.createObjectURL(new Blob([code], { type: "text/html" }));
  await new Promise(r => { f.onload = r; f.src = u; });
  await new Promise(r => setTimeout(r, o.wait || 3500));
  PV.d = f.contentDocument; PV.w = f.contentWindow;
  return "ok v" + PV.version;
};
PV.go = (sel, dy) => { const e = PV.d.querySelector(sel); if (!e) return "nao achei " + sel; e.scrollIntoView({ block: "start" }); if (dy) PV.d.scrollingElement.scrollBy(0, dy); const sc = PV.d.querySelector("main"); return "ok"; };
})();
