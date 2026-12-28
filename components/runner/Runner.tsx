"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { buildDocument } from "@/lib/runner/build";
import type { ArtifactKind, KvMap } from "@/lib/types";
import { SESSAO_ABERTA, SESSAO_VENCIDA } from "@/components/Guarda";
import { getRunnerOrigin } from "./runnerOrigin";
import { loadKv } from "@/lib/client/kvCache";

/** Mude quando a página do runner (/run/shell) mudar, para o navegador não usar a cópia antiga. */
const SHELL_VERSION = "2";

export interface RunnerLog {
  level: "error" | "warn" | "info";
  message: string;
  at: number;
}

interface Props {
  artifactId: string;
  code: string;
  kind: ArtifactKind;
  /** Mude para rodar de novo do zero. */
  runKey?: number;
  onLog?: (log: RunnerLog) => void;
  className?: string;
  title?: string;
  /** O artefato pediu para abrir outro artefato do claude.ai (id do endereço). */
  onOpenArtifact?: (ref: string) => void;
  /** O artefato mudou document.title (ex.: contagem regressiva): a página pai pode levar para a aba do navegador. */
  onTitle?: (title: string) => void;
}

const SANDBOX = "allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads";

/**
 * Roda um artefato num iframe sandbox (sem allow-same-origin) servido de outra origem.
 * A página pai é a ponte: carrega/salva os dados do artefato e responde a window.claude.complete que a IA não está disponível.
 */
export default function Runner({ artifactId, code, kind, runKey = 0, onLog, className, title, onOpenArtifact, onTitle }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [origin, setOrigin] = useState<string | null>(null);
  const [status, setStatus] = useState<"loading" | "running" | "error">("loading");
  /** Artefato novo pedindo para usar o Google: mostra a pergunta e guarda como responder. */
  const [pedido, setPedido] = useState<((ok: boolean) => void) | null>(null);
  const logRef = useRef(onLog);
  logRef.current = onLog;
  const openRef = useRef(onOpenArtifact);
  openRef.current = onOpenArtifact;
  const titleRef = useRef(onTitle);
  titleRef.current = onTitle;
  const doc = useMemo(() => buildDocument(code, kind), [code, kind]);
  const docHash = useMemo(() => hash(doc), [doc]);

  useEffect(() => setOrigin(getRunnerOrigin()), []);

  useEffect(() => {
    if (!origin) return;
    let disposed = false;
    let port: MessagePort | null = null;
    const pendingKv = new Map<string, unknown>();
    let flushTimer: ReturnType<typeof setTimeout> | null = null;
    setStatus("loading");

    const flush = (keepalive = false) => {
      if (flushTimer) clearTimeout(flushTimer);
      flushTimer = null;
      if (!pendingKv.size) return;
      const entries = [...pendingKv.entries()].map(([key, value]) => ({ key, value }));
      pendingKv.clear();
      fetch(`/api/artifacts/${artifactId}/kv`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ entries }),
        keepalive,
      }).then(
        (r) => {
          if (r.status === 401) {
            // Site trancado (1h30): guarda para gravar quando ela digitar a senha, sem passar por cima do que mudou depois.
            window.dispatchEvent(new Event(SESSAO_VENCIDA));
            for (const { key, value } of entries) if (!pendingKv.has(key)) pendingKv.set(key, value);
          } else if (!r.ok) logRef.current?.({ level: "error", message: "Não consegui salvar os dados do artefato.", at: Date.now() });
        },
        () => logRef.current?.({ level: "error", message: "Sem conexão: dados do artefato não foram salvos.", at: Date.now() }),
      );
    };

    const answer = (id: number, result?: unknown, error?: { code: string; message: string }) =>
      port?.postMessage({ type: "rpc:result", id, result, error });

    // Uma pergunta só, mesmo que o artefato faça várias chamadas; o "não" vale até a página ser reaberta.
    // Se a permissão não chegou ao site (internet, sessão vencida), a próxima chamada pergunta de novo.
    let resposta: Promise<boolean> | null = null;
    const permitir = async () => {
      const ok = await new Promise<boolean>((resolve) => {
        setPedido(() => (sim: boolean) => {
          setPedido(null);
          resolve(sim);
        });
      });
      if (!ok) return false;
      const r = await fetch(`/api/artifacts/${artifactId}/conectores`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ permitir: true }),
      });
      if (!r.ok) throw new Error(String(r.status));
      return true;
    };
    const perguntar = () =>
      (resposta ??= permitir().catch((e) => {
        resposta = null;
        throw e;
      }));

    const chamarConector = async (server: unknown, tool: unknown, toolArgs: unknown) => {
      const r = await fetch("/api/mcp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ server, tool, args: toolArgs || {}, artefato: artifactId }),
      });
      return { r, j: await r.json().catch(() => ({})) };
    };

    // Sem IA dentro do site (decisão da Aline): window.claude.complete responde "não disponível".
    const handleRpc = async (id: number, method: string, args: unknown) => {
      if (method === "mcp" && Array.isArray(args)) {
        const [server, tool, toolArgs] = args;
        try {
          let { r, j } = await chamarConector(server, tool, toolArgs);
          if (j?.error?.code === "permission_required") {
            if (!(await perguntar())) return answer(id, undefined, { code: "not_granted", message: "Você não permitiu que este artefato use o seu Google." });
            ({ r, j } = await chamarConector(server, tool, toolArgs));
          }
          if (j && j.error && typeof j.error === "object") return answer(id, undefined, j.error);
          if (!r.ok) return answer(id, undefined, { code: "server_unavailable", message: String(j?.error || r.status) });
          return answer(id, j);
        } catch {
          return answer(id, undefined, { code: "server_unavailable", message: "Sem conexão com o site." });
        }
      }
      if (method === "asset:upload" && Array.isArray(args) && args[0] instanceof Blob) {
        const blob = args[0] as Blob;
        try {
          const r = await fetch("/api/assets", {
            method: "POST",
            headers: { "content-type": blob.type || "application/octet-stream" },
            body: blob,
          });
          const j = await r.json().catch(() => ({}));
          if (r.status === 413) return answer(id, undefined, { code: "too_large", message: String(j?.error || "Arquivo grande demais.") });
          if (!r.ok) return answer(id, undefined, { code: "upload_failed", message: String(j?.error || r.status) });
          return answer(id, j);
        } catch {
          return answer(id, undefined, { code: "upload_failed", message: "Sem conexão com o site." });
        }
      }
      if (method === "notify:state") {
        return answer(id, typeof Notification === "undefined" ? "unsupported" : Notification.permission);
      }
      if (method === "notify:ask") {
        if (typeof Notification === "undefined") return answer(id, "unsupported");
        try { return answer(id, await Notification.requestPermission()); } catch { return answer(id, Notification.permission); }
      }
      if (method === "notify" && Array.isArray(args)) {
        if (typeof Notification === "undefined" || Notification.permission !== "granted") return answer(id, false);
        const [t, body, tag, urgent] = args as [string, string, string, boolean];
        try {
          const n = new Notification(String(t).slice(0, 120), {
            body: String(body || "").slice(0, 300),
            tag: tag ? String(tag).slice(0, 60) : undefined,
            requireInteraction: !!urgent,
            icon: "/apple-icon.png",
          });
          n.onclick = () => { window.focus(); n.close(); };
          return answer(id, true);
        } catch {
          return answer(id, false);
        }
      }
      answer(id, undefined, method === "complete"
        ? { code: "not_granted", message: "A IA não está disponível neste site." }
        : { code: "unknown_method", message: method });
    };

    const onMessage = async (e: MessageEvent) => {
      if (!frame.current || e.source !== frame.current.contentWindow) return;
      if (e.data?.type !== "shell:ready" || port) return;
      let kv: KvMap = {};
      try {
        kv = await loadKv(artifactId);
      } catch {
        /* roda sem dados salvos */
      }
      if (disposed || !frame.current?.contentWindow) return;
      const channel = new MessageChannel();
      port = channel.port1;
      port.onmessage = (ev) => {
        const m = ev.data || {};
        if (m.type === "kv:set" && typeof m.key === "string") {
          pendingKv.set(m.key, m.value ?? null);
          if (!flushTimer) flushTimer = setTimeout(() => flush(), 500);
        } else if (m.type === "rpc") {
          handleRpc(m.id, String(m.method), m.args);
        } else if (m.type === "open" && typeof m.ref === "string" && /^[A-Za-z0-9-]{1,64}$/.test(m.ref)) {
          openRef.current?.(m.ref);
        } else if (m.type === "title" && typeof m.title === "string") {
          titleRef.current?.(m.title.slice(0, 120));
        } else if (m.type === "log") {
          logRef.current?.({ level: m.level === "warn" ? "warn" : "error", message: String(m.message), at: Date.now() });
        }
      };
      // O iframe tem origem opaca ("null"), então o alvo precisa ser "*"; a checagem é pela fonte acima.
      frame.current.contentWindow.postMessage({ type: "load", html: doc, kv }, "*", [channel.port2]);
      setStatus("running");
    };

    const onUnload = () => flush(true);
    const onVolta = () => flush();
    window.addEventListener(SESSAO_ABERTA, onVolta);
    window.addEventListener("message", onMessage);
    window.addEventListener("pagehide", onUnload);
    const timeout = setTimeout(() => { if (!port && !disposed) setStatus("error"); }, 15000);
    return () => {
      disposed = true;
      setPedido(null);
      clearTimeout(timeout);
      window.removeEventListener("message", onMessage);
      window.removeEventListener("pagehide", onUnload);
      window.removeEventListener(SESSAO_ABERTA, onVolta);
      flush(true);
      port?.close();
    };
  }, [origin, doc, artifactId, runKey]);

  if (!origin) return <div className={className} />;
  const src = `${origin}/run/shell?v=${SHELL_VERSION}&parent=${encodeURIComponent(window.location.origin)}`;
  return (
    <div className={`runner ${className || ""}`}>
      {status === "error" && (
        <div className="runner-error">
          O artefato não carregou. Verifique se a origem dos artefatos ({origin}) está no ar.
        </div>
      )}
      {pedido && (
        <div className="runner-pedido" role="alertdialog" aria-labelledby="rp-t" aria-describedby="rp-d">
          <div>
            <b id="rp-t">“{title || "Este artefato"}” quer usar o seu Google</b>
            <p id="rp-d">Ele poderá ler seus e-mails e arquivos e alterar sua agenda e suas planilhas. Permita só se você conhece a origem dele.</p>
          </div>
          <div className="runner-pedido-acoes">
            <button type="button" onClick={() => pedido(false)}>Agora não</button>
            <button type="button" className="sim" onClick={() => pedido(true)}>Permitir</button>
          </div>
        </div>
      )}
      <iframe
        key={`${runKey}:${docHash}:${origin}`}
        ref={frame}
        src={src}
        sandbox={SANDBOX}
        allow="clipboard-write; fullscreen"
        referrerPolicy="no-referrer"
        title={title || "Artefato"}
      />
    </div>
  );
}

function hash(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
