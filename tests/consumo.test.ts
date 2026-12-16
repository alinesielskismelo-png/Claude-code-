// Economia de transferência: dados que só baixam o que mudou e Gmail com limite de 1 por minuto.
import { test } from "node:test";
import assert from "node:assert/strict";
import { kvIncomplete, mergeKv, nextSince, SINCE_MARGIN_MS } from "../lib/kvSync.ts";
import { SHIM_JS } from "../lib/runner/shim.ts";

test("sem cópia guardada, usa a resposta inteira", () => {
  assert.deepEqual(mergeKv(null, { kv: { a: 1 } }), { a: 1 });
  assert.deepEqual(mergeKv(null, { kv: { a: 1 }, partial: true, keys: ["a"] }), { a: 1 });
});

test("resposta parcial: mantém o que não mudou, troca o que mudou, tira o que foi apagado", () => {
  const cached = { a: "foto-grande", b: 1, apagada: true };
  const kv = mergeKv(cached, { partial: true, kv: { b: 2, nova: "x" }, keys: ["a", "b", "nova"] });
  assert.deepEqual(kv, { a: "foto-grande", b: 2, nova: "x" });
});

test("resposta inteira substitui a cópia guardada", () => {
  assert.deepEqual(mergeKv({ velho: 1 }, { kv: { novo: 2 } }), { novo: 2 });
});

test("chave que existe no servidor e não está em lugar nenhum: a cópia não serve", () => {
  assert.equal(kvIncomplete({ a: 1 }, { partial: true, kv: {}, keys: ["a", "b"] }), true);
  assert.equal(kvIncomplete({ a: 1 }, { partial: true, kv: { b: 2 }, keys: ["a", "b"] }), false);
  assert.equal(kvIncomplete({}, { kv: { a: 1 } }), false);
});

test("próxima leitura começa um pouco antes, por causa dos relógios", () => {
  const at = "2026-12-16T12:00:00.000Z";
  assert.equal(Date.parse(nextSince(at)!), Date.parse(at) - SINCE_MARGIN_MS);
  assert.equal(nextSince(undefined), null);
  assert.equal(nextSince("não é data"), null);
});

/** Roda o shim num ambiente mínimo e conta quantas consultas saem para a página pai. */
function shimSandbox() {
  const sent: { method: string; id: number }[] = [];
  const timers: (() => void)[] = [];
  const listeners: Record<string, (() => void)[]> = {};
  const doc = {
    hidden: false,
    addEventListener: (t: string, f: () => void) => { (listeners[t] ||= []).push(f); },
  };
  const port: { onmessage: ((e: { data: unknown }) => void) | null; postMessage: (m: { type: string; id: number; method: string }) => void } = {
    onmessage: null,
    postMessage: (m) => {
      if (m.type !== "rpc") return;
      sent.push({ method: m.method, id: m.id });
      queueMicrotask(() => port.onmessage!({ data: { type: "rpc:result", id: m.id, result: { payload: { n: sent.length } } } }));
    },
  };
  let now = 1_000_000;
  const win: Record<string, unknown> = {
    __ART_BOOT: { kv: {}, port },
    addEventListener: () => {},
    open: () => null,
  };
  const fakeDate = { now: () => now };
  const fn = new Function("window", "document", "Date", "setInterval", "clearInterval", "console", "location", SHIM_JS.replace("(function(){", "return (function(){").replace(/\}\)\(\);$/, "})();"));
  fn(win, doc, fakeDate, (f: () => void) => { timers.push(f); return timers.length; }, () => {}, { error() {}, warn() {} }, { protocol: "https:", host: "x" });
  return {
    claude: win.claude as { use: (n: string) => Promise<Record<string, (...a: unknown[]) => unknown>> },
    sent, timers, doc,
    advance: (ms: number) => { now += ms; },
    show: () => { doc.hidden = false; (listeners.visibilitychange || []).forEach((f) => f()); },
  };
}

test("Gmail: o mesmo pedido em menos de 1 minuto não sai de novo", async () => {
  const s = shimSandbox();
  const mcp = await s.claude.use("mcp");
  await mcp.callTool("Gmail", "search_threads", { query: "x" });
  await mcp.callTool("Gmail", "search_threads", { query: "x" });
  assert.equal(s.sent.length, 1);
  s.advance(61_000);
  await mcp.callTool("Gmail", "search_threads", { query: "x" });
  assert.equal(s.sent.length, 2);
  // A Agenda não tem esse limite.
  await mcp.callTool("Google Calendar", "list_events", {});
  await mcp.callTool("Google Calendar", "list_events", {});
  assert.equal(s.sent.length, 4);
});

test("Gmail: atualização automática vira 1 por minuto e para com a aba escondida", async () => {
  const s = shimSandbox();
  const mcp = await s.claude.use("mcp");
  let calls = 0;
  mcp.watchTool("Gmail", "search_threads", {}, () => { calls++; }, { refetchInterval: 5000 });
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(s.sent.length, 1);
  assert.equal(s.timers.length, 1);
  s.doc.hidden = true;
  s.advance(120_000);
  s.timers[0]();
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(s.sent.length, 1, "com a aba escondida não consulta");
  s.show();
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(s.sent.length, 2, "ao voltar, consulta uma vez");
  assert.equal(calls, 2);
});

test("Gmail: invalidate (botão de atualizar) consulta na hora", async () => {
  const s = shimSandbox();
  const mcp = await s.claude.use("mcp");
  mcp.watchTool("Gmail", "search_threads", {}, () => {}, {});
  await new Promise((r) => setTimeout(r, 0));
  await mcp.invalidate("Gmail");
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(s.sent.length, 2);
});
