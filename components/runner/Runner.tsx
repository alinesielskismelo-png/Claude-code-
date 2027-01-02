"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { buildDocument } from "@/lib/runner/build";
import { ASSET_ID_RE } from "@/lib/assets";
import type { FotoDaFototeca } from "@/lib/fototeca";
import type { ArtifactKind, KvMap } from "@/lib/types";
import { SESSAO_ABERTA, SESSAO_VENCIDA } from "@/components/Guarda";
import { getRunnerOrigin } from "./runnerOrigin";
import { ErroDeLeitura, loadKv, mudouDesde, novidades } from "@/lib/client/kvCache";
import { filaDe, type Conflito, type Estado, type Item } from "@/lib/client/fila";
import Salvamento from "./Salvamento";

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
  /** Página do site em volta do artefato. Sem isto (ex.: no editor), o artefato não recebe os atalhos do site. */
  site?: SitePonte;
}

/** Lugares do site que um artefato pode abrir pelo menu dele. Só estes: nada de endereço livre. */
export const DESTINOS_DO_SITE = ["biblioteca", "seguranca", "editar"] as const;
export type DestinoDoSite = (typeof DESTINOS_DO_SITE)[number];
export interface SitePonte {
  versao: number;
  /** O artefato mostra os atalhos no próprio menu: a página pode tirar a barra de cima. */
  onMenu: () => void;
  onAbrir: (destino: DestinoDoSite) => void;
  /** Encerra a sessão. Falha (sem internet, por exemplo) se não conseguir. */
  onSair: () => Promise<void>;
}
const ESPERA_SAIR_MS = 1_200;

/** O que um artefato pode pedir para usar, onde o "Permitir" é guardado e o que a pergunta diz. */
const PEDIDOS = {
  google: {
    rota: "conectores",
    titulo: "quer usar o seu Google",
    texto: "Ele poderá ler seus e-mails e arquivos e alterar sua agenda e suas planilhas. Permita só se você conhece a origem dele.",
  },
  fototeca: {
    rota: "fototeca",
    titulo: "quer ver a sua Fototeca",
    texto: "Ele poderá mostrar suas fotos e copiar para os seus arquivos as que você escolher. Nada muda na Fototeca.",
  },
} as const;
type Recurso = keyof typeof PEDIDOS;

const SANDBOX = "allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads";

/**
 * Roda um artefato num iframe sandbox (sem allow-same-origin) servido de outra origem.
 * A página pai é a ponte: carrega/salva os dados do artefato e responde a window.claude.complete que a IA não está disponível.
 */
export default function Runner({ artifactId, code, kind, runKey = 0, onLog, className, title, onOpenArtifact, onTitle, site }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [origin, setOrigin] = useState<string | null>(null);
  const [status, setStatus] = useState<"loading" | "running" | "error">("loading");
  /** Artefato pedindo para usar o Google ou a Fototeca: mostra a pergunta e guarda como responder. */
  const [pedido, setPedido] = useState<{ recurso: Recurso; responder: (ok: boolean) => void } | null>(null);
  const fila = useMemo(() => filaDe(artifactId), [artifactId]);
  const [salvo, setSalvo] = useState<Estado>("salvo");
  /** Leitura dos dados falhou: guarda como tentar de novo. O artefato não abre vazio. */
  const [semDados, setSemDados] = useState<(() => void) | null>(null);
  /** O mesmo item mudou aqui (sem enviar) e em outro aparelho: guarda como responder. */
  const [escolha, setEscolha] = useState<((deste: boolean) => void) | null>(null);
  const logRef = useRef(onLog);
  logRef.current = onLog;
  const openRef = useRef(onOpenArtifact);
  openRef.current = onOpenArtifact;
  const titleRef = useRef(onTitle);
  titleRef.current = onTitle;
  const siteRef = useRef(site);
  siteRef.current = site;
  const doc = useMemo(() => buildDocument(code, kind), [code, kind]);
  const docHash = useMemo(() => hash(doc), [doc]);

  useEffect(() => setOrigin(getRunnerOrigin()), []);

  useEffect(() => {
    if (!origin) return;
    let disposed = false;
    let port: MessagePort | null = null;
    let iniciando = false;
    /** Hora do servidor na última leitura entregue ao artefato. */
    let lidoEm: string | undefined;
    setStatus("loading");

    /** Espera a pessoa clicar em "Tentar de novo" ou, com a sessão vencida, entrar outra vez. */
    const esperarNovaTentativa = (sessao: boolean) =>
      new Promise<void>((seguir) => {
        const ir = () => {
          window.removeEventListener(SESSAO_ABERTA, ir);
          setSemDados(null);
          seguir();
        };
        window.addEventListener(SESSAO_ABERTA, ir);
        setSemDados(() => ir);
        if (sessao) window.dispatchEvent(new Event(SESSAO_VENCIDA));
      });

    /** Dados do servidor, com o que ficou guardado neste aparelho sem enviar por cima. */
    const lerDados = async (): Promise<KvMap> => {
      const { kv, at } = await loadKv(artifactId);
      lidoEm = at;
      const todos = await fila.guardados();
      // Gravação com versão não precisa de pergunta: se outro aparelho mudou, o próprio artefato soma os dois lados.
      const meus: Item[] = todos.filter((i) => i.se);
      const guardados = todos.filter((i) => !i.se);
      const choques: Item[] = [];
      for (const base of new Set(guardados.map((i) => i.base))) {
        const mudou = await mudouDesde(artifactId, base);
        for (const i of guardados) {
          if (i.base !== base) continue;
          if (!(i.key in mudou)) meus.push(i);
          else if (JSON.stringify(mudou[i.key]) === JSON.stringify(i.value)) await fila.descartar([i]); // já tinha chegado
          else choques.push(i);
        }
      }
      if (choques.length && !disposed) {
        const deste = await new Promise<boolean>((ok) => setEscolha(() => (v: boolean) => { setEscolha(null); ok(v); }));
        if (deste) meus.push(...choques);
        else await fila.descartar(choques);
      }
      if (disposed) return kv;
      fila.sincronizado(at);
      fila.retomarGuardados(meus);
      return fila.aplicar(kv) as KvMap;
    };

    const entregarConflito = (c: Conflito) => port?.postMessage({ type: "kv:conflito", ...c });

    const answer = (id: number, result?: unknown, error?: { code: string; message: string }) =>
      port?.postMessage({ type: "rpc:result", id, result, error });

    // Uma pergunta só, mesmo que o artefato faça várias chamadas; o "não" vale até a página ser reaberta.
    // Se a permissão não chegou ao site (internet, sessão vencida), a próxima chamada pergunta de novo.
    const respostas: Partial<Record<Recurso, Promise<boolean>>> = {};
    // Se os dois recursos forem pedidos juntos, a segunda pergunta espera a primeira.
    let vez: Promise<unknown> = Promise.resolve();
    const permitir = async (recurso: Recurso) => {
      const pergunta = vez.then(() => new Promise<boolean>((resolve) => {
        setPedido({ recurso, responder: (sim) => {
          setPedido(null);
          resolve(sim);
        } });
      }));
      vez = pergunta;
      if (!(await pergunta)) return false;
      const r = await fetch(`/api/artifacts/${artifactId}/${PEDIDOS[recurso].rota}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ permitir: true }),
      });
      if (!r.ok) throw new Error(String(r.status));
      return true;
    };
    const perguntar = (recurso: Recurso) =>
      (respostas[recurso] ??= permitir(recurso).catch((e) => {
        delete respostas[recurso];
        throw e;
      }));

    /** Conteúdo de um arquivo guardado. Vai como bytes: o iframe tem outra origem e o Safari não lê bem um Blob de fora. */
    const lerArquivo = async (url: string) => {
      const r = await fetch(url);
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(String(r.status)); // servidor fora ou sessão vencida: o arquivo continua lá
      return { dados: await r.arrayBuffer(), tipo: r.headers.get("content-type") || "" };
    };

    // Fotos que esta página já mostrou ao artefato: ele só consegue ler uma destas.
    let fotos: FotoDaFototeca[] | null = null;
    const listarFotos = async (): Promise<{ fotos?: FotoDaFototeca[]; error?: { code: string; message: string } }> => {
      const pedir = async () => {
        const r = await fetch(`/api/artifacts/${artifactId}/fototeca`, { cache: "no-store" });
        const j = await r.json().catch(() => ({}));
        if (r.ok && Array.isArray(j?.fotos)) return { fotos: j.fotos as FotoDaFototeca[] };
        return { error: j?.error && typeof j.error === "object" ? j.error : { code: "server_unavailable", message: String(j?.error || r.status) } };
      };
      let l = await pedir();
      if (l.error?.code === "permission_required") {
        if (!(await perguntar("fototeca"))) return { error: { code: "not_granted", message: "Você não permitiu que este artefato veja a Fototeca." } };
        l = await pedir();
      }
      if (l.fotos) fotos = l.fotos;
      return l;
    };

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
            if (!(await perguntar("google"))) return answer(id, undefined, { code: "not_granted", message: "Você não permitiu que este artefato use o seu Google." });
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
            headers: { "content-type": blob.type || "application/octet-stream", "x-artefato": artifactId },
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
      if (method === "db:renovar" && Array.isArray(args)) {
        try {
          const r = await novidades(artifactId, lidoEm, String(args[0]));
          lidoEm = r.at;
          // O que mudou aqui e ainda não foi confirmado fica como está: a gravação com versão resolve.
          return answer(id, { kv: Object.fromEntries(Object.entries(r.kv).filter(([k]) => !fila.pendente(k))), chaves: [...r.chaves, ...fila.chavesPendentes()] });
        } catch {
          return answer(id, undefined, { code: "server_unavailable", message: "Sem conexão com o site." });
        }
      }
      if (method === "asset:read" && Array.isArray(args)) {
        if (!ASSET_ID_RE.test(String(args[0]))) return answer(id, undefined, { code: "invalid_argument", message: "Arquivo inválido." });
        try {
          const a = await lerArquivo(`/_blob/${args[0]}`);
          return a ? answer(id, a) : answer(id, undefined, { code: "not_found", message: "Arquivo não encontrado." });
        } catch {
          return answer(id, undefined, { code: "server_unavailable", message: "Sem conexão com o site." });
        }
      }
      if (method === "fototeca:listar" || (method === "fototeca:ler" && Array.isArray(args))) {
        try {
          if (method === "fototeca:listar") {
            const l = await listarFotos();
            return answer(id, l.fotos, l.error);
          }
          const foto = fotos?.find((f) => f.id === (args as unknown[])[0]);
          const a = foto ? await lerArquivo(foto.url) : null;
          return a ? answer(id, a) : answer(id, undefined, { code: "not_found", message: "Foto não encontrada." });
        } catch {
          return answer(id, undefined, { code: "server_unavailable", message: "Sem conexão com o site." });
        }
      }
      if (method === "site:menu" && siteRef.current) {
        siteRef.current.onMenu();
        return answer(id, { versao: siteRef.current.versao });
      }
      if (method === "site:abrir" && siteRef.current && Array.isArray(args)) {
        const destino = DESTINOS_DO_SITE.find((d) => d === args[0]);
        if (!destino) return answer(id, undefined, { code: "invalid_argument", message: "Lugar desconhecido." });
        answer(id, true);
        return siteRef.current.onAbrir(destino);
      }
      if (method === "site:sair" && siteRef.current) {
        try {
          // Um instante para o artefato entregar o que acabou de ser digitado; depois a fila é esvaziada.
          await new Promise((r) => setTimeout(r, ESPERA_SAIR_MS));
          await siteRef.current?.onSair();
          return answer(id, true);
        } catch {
          return answer(id, undefined, { code: "server_unavailable", message: "Sem conexão com o site." });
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
      if (e.data?.type !== "shell:ready" || port || iniciando) return;
      iniciando = true;
      let kv: KvMap | null = null;
      while (!kv && !disposed) {
        try {
          kv = await lerDados();
        } catch (erro) {
          if (!disposed) await esperarNovaTentativa(erro instanceof ErroDeLeitura && erro.status === 401);
        }
      }
      if (disposed || !frame.current?.contentWindow) return;
      const channel = new MessageChannel();
      port = channel.port1;
      port.onmessage = (ev) => {
        const m = ev.data || {};
        if (m.type === "kv:set" && typeof m.key === "string") {
          fila.mudar(m.key, m.value ?? null, typeof m.se === "string" ? m.se : undefined);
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
      fila.aoConflitar = entregarConflito;
      fila.retomarConflitos();
      setStatus("running");
    };

    const onUnload = () => fila.aoFechar();
    // Só pergunta antes de fechar quando o navegador não deixou guardar a alteração no aparelho.
    const antesDeFechar = (e: BeforeUnloadEvent) => { if (fila.emRisco && fila.estado !== "salvando") e.preventDefault(); };
    const voltou = () => { if (fila.estado === "reenviando") void fila.tentarAgora(); };
    const entrou = () => void fila.tentarAgora();
    let antes: Estado = "salvo";
    const largar = fila.ouvir((e) => {
      setSalvo(e);
      if (e === antes) return;
      antes = e;
      if (e === "sessao") window.dispatchEvent(new Event(SESSAO_VENCIDA));
      if (e === "reenviando") logRef.current?.({ level: "error", message: "Sem conexão: os dados do artefato serão enviados depois.", at: Date.now() });
      if (e === "recusado") logRef.current?.({ level: "error", message: "Um dado do artefato não foi aceito (limite de 1 MB por item).", at: Date.now() });
    });
    window.addEventListener("message", onMessage);
    window.addEventListener("pagehide", onUnload);
    window.addEventListener("beforeunload", antesDeFechar);
    window.addEventListener("online", voltou);
    window.addEventListener(SESSAO_ABERTA, entrou);
    const timeout = setTimeout(() => { if (!port && !iniciando && !disposed) setStatus("error"); }, 15000);
    return () => {
      disposed = true;
      setPedido(null);
      clearTimeout(timeout);
      window.removeEventListener("message", onMessage);
      window.removeEventListener("pagehide", onUnload);
      window.removeEventListener("beforeunload", antesDeFechar);
      window.removeEventListener("online", voltou);
      window.removeEventListener(SESSAO_ABERTA, entrou);
      largar();
      if (fila.aoConflitar === entregarConflito) fila.aoConflitar = null;
      setSemDados(null);
      setEscolha(null);
      port?.close();
    };
  }, [origin, doc, artifactId, runKey, fila]);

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
            <b id="rp-t">“{title || "Este artefato"}” {PEDIDOS[pedido.recurso].titulo}</b>
            <p id="rp-d">{PEDIDOS[pedido.recurso].texto}</p>
          </div>
          <div className="runner-pedido-acoes">
            <button type="button" onClick={() => pedido.responder(false)}>Agora não</button>
            <button type="button" className="sim" onClick={() => pedido.responder(true)}>Permitir</button>
          </div>
        </div>
      )}
      <Salvamento
        estado={salvo}
        emRisco={fila.emRisco}
        tentar={() => void fila.tentarAgora()}
        semDados={semDados}
        escolha={escolha}
      />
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
