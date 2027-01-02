"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import LoginForm from "@/app/login/LoginForm";
import "@/app/login/login.css";
import { ASSET_ID_RE } from "@/lib/assets";
import { AppPdf, type Situacao } from "@/lib/client/appPdf";
import { noNavegador } from "@/lib/client/aparelho";
import { pecaDe } from "@/lib/client/bibliotecas";
import { noApp } from "@/lib/client/fila";
import { documento, moldura } from "@/lib/client/quadro";
import { passoDeTamanho, useTamanho } from "@/lib/client/tamanho";
import type { FotoDaFototeca } from "@/lib/fototeca";
import Rodape from "./Rodape";
import { Aviso, Instalar, Painel, PedidoDaFototeca, Tela } from "./telas";

const SANDBOX = "allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads";
/** Uma janela por vez: duas mexendo na mesma cópia se atropelariam. */
const JANELA = "as-pdf-app";
/** Com internet lenta, o app abre com o que está no computador e confere a sessão por trás. */
const PACIENCIA_MS = 2_500;
/** De quanto em quanto tempo procura a conexão que falta. */
const REVER_MS = 30_000;
/** "Sincronizando" só aparece se demorar: gravações curtas não fazem o aviso piscar. */
const PISCA_MS = 1_500;

type Fase = "abrindo" | "instalar" | "outra" | "senha" | "primeira" | "falhou" | "leitor";
type Resposta = (id: number, result?: unknown, error?: { code: string; message: string }) => void;
/** Só recarregar a janela não pede a senha; fechar e abrir de novo pede, como no site (Guarda.tsx). */
const SAIDA = "as-pdf-saida";
const RECARGA_MS = 30_000;
const soRecarregou = () =>
  sessionStorage.getItem(SAIDA) !== null &&
  ((document as Document & { wasDiscarded?: boolean }).wasDiscarded || Date.now() - Number(sessionStorage.getItem(SAIDA)) < RECARGA_MS);
const esperar = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const estadoDe = (s: Situacao) => (s.rede === "sem-internet" ? "sem" : s.rede === "sem-senha" ? "senha" : s.enviando || s.baixando ? "indo" : "ok");

export default function App({ id }: { id: string | null }) {
  const [fase, setFase] = useState<Fase>("abrindo");
  const [naAba, setNaAba] = useState(false);
  const [vez, setVez] = useState(0);
  const tamanho = useTamanho();

  useEffect(() => {
    if (id && !naAba && !matchMedia("(display-mode: standalone)").matches) return setFase("instalar");
    if (!id) return setFase("falhou");
    let fim = false;
    let soltar = () => {};
    setFase("abrindo");
    const abrir = () => new Promise<void>((r) => { if (fim) return r(); soltar = r; setVez((v) => v + 1); });
    void navigator.locks.request(JANELA, { ifAvailable: true }, async (l) => {
      if (l) return abrir();
      // Recarregar a janela pode pedir a vez um instante antes de a página antiga soltar.
      await esperar(600);
      return navigator.locks.request(JANELA, { ifAvailable: true }, (l2) => {
        if (l2) return abrir();
        if (!fim) setFase("outra");
      });
    });
    return () => { fim = true; soltar(); };
  }, [id, naAba]);

  if (fase === "instalar") return <Instalar abrirAqui={() => setNaAba(true)} />;
  if (fase === "outra") return <Tela titulo="O AS PDF já está aberto" texto="Ele está em outra janela deste Mac." botao={{ texto: "Tentar de novo", ir: () => location.reload() }} />;
  if (fase === "falhou") return <Tela titulo="O leitor não foi encontrado" texto="O AS PDF precisa existir na Biblioteca do site com este nome." />;
  if (!vez || !id) return <Tela />;
  return <Leitor key={vez} id={id} tamanho={tamanho} />;
}

function Leitor({ id, tamanho }: { id: string; tamanho: number }) {
  const [fase, setFase] = useState<"abrindo" | "senha" | "primeira" | "falhou" | "leitor">("abrindo");
  const [sit, setSit] = useState<Situacao | null>(null);
  const [quadro, setQuadro] = useState<string | null>(null);
  const [painel, setPainel] = useState(false);
  const [entrando, setEntrando] = useState(false);
  const [dispensou, setDispensou] = useState(false);
  const [temCopia, setTemCopia] = useState(false);
  const [pedido, setPedido] = useState<((ok: boolean) => void) | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const app = useRef<AppPdf | null>(null);
  const porta = useRef<MessagePort | null>(null);
  const entrou = useRef<() => void>(() => {});
  const rever = useRef<() => Promise<void>>(async () => {});
  const lerSemEntrar = useRef<() => void>(() => {});

  useEffect(() => {
    const a = (app.current = new AppPdf(id, noNavegador(), noApp));
    let fim = false;
    let continua = false;
    let expira = 0;
    let copia = false;
    let atualizou = false;
    let atualizando = false;
    let revendo: Promise<void> | null = null;

    const mostrar = () => {
      if (fim || porta.current) return;
      setQuadro((q) => q ?? moldura(nonce()));
      setFase("leitor");
    };
    lerSemEntrar.current = mostrar;

    const ligou = async () => {
      await a.ligar();
      if (atualizou || atualizando || a.situacao.rede !== "ligado") return;
      // Por trás: a versão nova só vale na próxima abertura, então nada na tela espera por ela.
      atualizando = true;
      void atualizarPrograma().then((ok) => { atualizou = ok; }).finally(() => { atualizando = false; });
    };

    /** Confere internet e sessão, e age: liga, pede a senha ou segue só com o que está aqui. */
    rever.current = () => (revendo ??= (async () => {
      let r = await a.conferir();
      if (r.rede === "ligado" && !continua) {
        // Sobrou da vez passada: abrir o app de novo pede a senha e o código. A sessão do site não é mexida.
        await fetch("/api/login/app", { method: "DELETE" }).catch(() => null);
        r = { rede: "sem-senha" };
      }
      if (fim) return;
      expira = r.expira ?? 0;
      if (r.rede === "ligado") {
        if (a.situacao.rede !== "ligado") await ligou();
      } else {
        a.mudarRede(r.rede);
      }
    })().finally(() => { revendo = null; }));

    entrou.current = async () => {
      continua = true;
      setEntrando(false);
      if (!porta.current) setFase("abrindo");
      await conferido();
      resolver();
    };

    /** Com cópia no computador, não espera a sincronização inteira (um arquivo grande a subir leva minutos): só saber se há sessão. */
    const conferido = async () => {
      const r = rever.current();
      const antes = a.situacao.rede;
      await (copia ? Promise.race([r, ate(() => a.situacao.rede !== "conferindo" && a.situacao.rede !== antes)]) : r);
    };

    /** O que mostrar depois de conferir, enquanto o leitor ainda não abriu. */
    const resolver = () => {
      if (fim || porta.current) return;
      if (a.situacao.rede === "sem-senha") return setFase("senha");
      if (a.codigo && (copia || a.situacao.emDia)) return mostrar();
      setFase(a.situacao.rede === "ligado" ? "falhou" : "primeira");
    };

    const largar = a.ouvir(setSit);
    void (async () => {
      try {
        copia = await a.abrir();
      } catch (e) {
        console.error(e);
        if (!fim) setFase("falhou");
        return;
      }
      void navigator.storage?.persist?.();
      setTemCopia(copia);
      if (fim) return;
      continua = soRecarregou();
      sessionStorage.setItem(SAIDA, "0");
      await (copia ? Promise.race([conferido(), esperar(PACIENCIA_MS)]) : conferido());
      if (a.situacao.rede === "conferindo" && copia) return mostrar();
      resolver();
    })();

    const t = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const r = a.situacao.rede;
      if (r === "ligado" ? expira && Date.now() >= expira : true) void rever.current();
    }, REVER_MS);
    const voltou = () => { if (document.visibilityState === "visible" && (a.situacao.rede !== "ligado" || Date.now() >= expira)) void rever.current(); };
    const caiu = () => a.mudarRede("sem-internet");
    const saindo = () => { if (continua) sessionStorage.setItem(SAIDA, String(Date.now())); a.fechar(); };
    const antesDeFechar = (e: BeforeUnloadEvent) => { if (a.situacao.emRisco) e.preventDefault(); };
    const ressurgiu = (e: PageTransitionEvent) => { if (e.persisted) location.reload(); };
    addEventListener("pageshow", ressurgiu);
    addEventListener("online", voltou);
    addEventListener("offline", caiu);
    document.addEventListener("visibilitychange", voltou);
    addEventListener("pagehide", saindo);
    addEventListener("beforeunload", antesDeFechar);
    return () => {
      fim = true;
      clearInterval(t);
      largar();
      a.fechar();
      porta.current?.close();
      porta.current = null;
      removeEventListener("pageshow", ressurgiu);
      removeEventListener("online", voltou);
      removeEventListener("offline", caiu);
      document.removeEventListener("visibilitychange", voltou);
      removeEventListener("pagehide", saindo);
      removeEventListener("beforeunload", antesDeFechar);
    };
  }, [id]);

  /* ---------- conversa com o leitor ---------- */

  useEffect(() => {
    if (!quadro) return;
    const a = app.current!;
    const responder: Resposta = (n, result, error) => porta.current?.postMessage({ type: "rpc:result", id: n, result, error });
    const pedir = pedidosDoLeitor(a, id, responder, () => (a.situacao.rede === "sem-senha" ? setEntrando(true) : setPainel(true)), () =>
      new Promise<boolean>((ok) => setPedido(() => (sim: boolean) => { setPedido(null); ok(sim); })));
    let comecou = false;
    const chegou = async (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || e.data?.type !== "shell:ready" || comecou) return;
      comecou = true;
      const letras = await fetch("/as-pdf-app/letras-1.css").then((r) => (r.ok ? r.text() : "")).catch(() => "");
      const canal = new MessageChannel();
      porta.current = canal.port1;
      canal.port1.onmessage = (ev) => {
        const m = ev.data || {};
        if (m.type === "kv:set" && typeof m.key === "string") a.mudar(m.key, m.value ?? null, typeof m.se === "string" ? m.se : undefined);
        else if (m.type === "rpc") void pedir(m.id, String(m.method), m.args);
        else if (m.type === "log" && m.level === "error") console.error("AS PDF:", m.message);
      };
      frame.current.contentWindow!.postMessage({ type: "load", html: documento(a.codigo!, letras, nonce()), kv: a.dados }, "*", [canal.port2]);
      a.aoConflitar = (c) => canal.port1.postMessage({ type: "kv:conflito", ...c });
      a.fila.retomarConflitos();
      frame.current.focus();
      contar(a.situacao);
      // PDF aberto pelo Finder ("Abrir com" ou arrastado até o ícone no Dock): entra como um arquivo subido.
      largarArquivos = doFinder((l) => canal.port1.postMessage({ type: "app:arquivos", arquivos: l }));
    };
    let largarArquivos = () => {};
    let ultimo = "";
    let espera: ReturnType<typeof setTimeout> | null = null;
    const contar = (s: Situacao, ja = false) => {
      if (!porta.current) return;
      const estado = estadoDe(s);
      if (estado === "indo" && !ja && !ultimo.startsWith("indo")) {
        espera ??= setTimeout(() => { espera = null; contar(a.situacao, true); }, PISCA_MS);
        if (!s.novas) return;
      }
      const mostrar = estado === "indo" && !ja && !ultimo.startsWith("indo") ? "ok" : estado;
      const chave = `${mostrar}:${s.novas}`;
      if (chave === ultimo) return;
      ultimo = chave;
      porta.current.postMessage({ type: "app:estado", estado: { estado: mostrar, novas: s.novas } });
    };
    addEventListener("message", chegou);
    const largar = a.ouvir((s) => contar(s));
    return () => { removeEventListener("message", chegou); largar(); largarArquivos(); if (espera) clearTimeout(espera); };
  }, [quadro, id]);

  useEffect(() => { if (sit?.rede !== "sem-senha") { setDispensou(false); setEntrando(false); } }, [sit?.rede]);
  useEffect(() => { if (fase === "leitor" && quadro && !painel && !entrando) frame.current?.focus(); }, [painel, entrando, fase, quadro]);

  // Guardar no disco leva alguns milésimos: só avisa se não conseguiu mesmo.
  const [emRisco, setEmRisco] = useState(false);
  useEffect(() => {
    if (!sit?.emRisco) return setEmRisco(false);
    const t = setTimeout(() => setEmRisco(true), 3_000);
    return () => clearTimeout(t);
  }, [sit?.emRisco]);

  const deNovo = async () => { setFase("abrindo"); await rever.current(); if (!porta.current) entrouOuVoltou(); };
  const entrouOuVoltou = () => location.reload();

  if (fase === "senha")
    return (
      <div className="lg guarda ap-senha">
        <LetrasDaSenha />
        <LoginForm app google={false} password next="" pendente={false} initialError="" entrou={() => entrou.current()} pausa="Entre para sincronizar com o site."
          depois={temCopia ? { texto: "Ler sem sincronizar", ir: () => lerSemEntrar.current() } : undefined} />
        <Rodape />
      </div>
    );
  if (fase === "primeira")
    return <Tela titulo="Falta a primeira sincronização" texto="Conecte este Mac à internet uma vez. Depois o AS PDF abre sem ela." botao={{ texto: "Tentar de novo", ir: deNovo }} />;
  if (fase === "falhou")
    return <Tela titulo="O AS PDF não abriu" texto="Seus arquivos e marcações continuam no site. Tente de novo em instantes." botao={{ texto: "Tentar de novo", ir: entrouOuVoltou }} />;
  if (!quadro || fase === "abrindo") return <Tela texto={temCopia ? undefined : "Trazendo seus arquivos do site"} />;

  const s = sit!;
  return (
    <div className="ap">
      <div className="ap-tudo" inert={painel || entrando}>
        <iframe ref={frame} srcDoc={quadro} sandbox={SANDBOX} allow="clipboard-write; fullscreen" referrerPolicy="no-referrer" title="AS PDF" />
        {pedido && <PedidoDaFototeca responder={pedido} />}
        {emRisco ? (
          <Aviso texto="Este Mac não deixou guardar a última alteração. Não feche o AS PDF." />
        ) : (
          s.rede === "sem-senha" && s.enviando && !dispensou && !entrando && (
            <Aviso texto="Há marcações para levar ao site." botao={{ texto: "Entrar", ir: () => setEntrando(true) }} fechar={() => setDispensou(true)} />
          )
        )}
      </div>
      {painel && (
        <Painel s={s} tamanho={tamanho} fechar={() => setPainel(false)} entrar={() => { setPainel(false); setEntrando(true); }}
          sincronizar={() => (s.rede === "ligado" ? app.current!.sincronizar() : rever.current())} />
      )}
      {entrando && (
        <div className="lg guarda ap-senha" role="dialog" aria-modal="true" aria-label="Entrar para sincronizar">
          <LetrasDaSenha />
          <LoginForm app google={false} password next="" pendente={false} initialError="" entrou={() => entrou.current()} pausa="Entre para sincronizar com o site."
            depois={{ texto: "Voltar ao leitor", ir: () => setEntrando(false) }} />
          <Rodape />
        </div>
      )}
    </div>
  );
}

/** As mesmas letras da tela de senha do site. Só aparece com internet. */
const LetrasDaSenha = () => (
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;0,800;1,700;1,800&family=IBM+Plex+Sans:wght@500;600&display=swap" />
);

const nonce = () => document.querySelector<HTMLScriptElement>("script[nonce]")?.nonce ?? "";

/** Desiste depois de um tempo para não ficar girando por trás quando a outra espera já terminou. */
async function ate(pronto: () => boolean, limite = 60_000) {
  for (const fim = Date.now() + limite; !pronto() && Date.now() < fim; ) await esperar(40);
}

/* O macOS entrega os arquivos antes de o leitor estar pronto: esperam aqui. */
interface FilaDoSistema { setConsumer: (f: (p: { files?: readonly { getFile(): Promise<File> }[] }) => void) => void }
const chegaram: File[] = [];
let receber: ((l: File[]) => void) | null = null;
const entregar = () => { if (receber && chegaram.length) receber(chegaram.splice(0)); };
if (typeof window !== "undefined")
  (window as Window & { launchQueue?: FilaDoSistema }).launchQueue?.setConsumer((p) => {
    void Promise.allSettled((p.files ?? []).map((f) => f.getFile())).then((l) => {
      for (const r of l) if (r.status === "fulfilled") chegaram.push(r.value);
      entregar();
    });
  });
function doFinder(f: (l: File[]) => void): () => void {
  receber = f;
  entregar();
  return () => { if (receber === f) receber = null; };
}

/** Traz a versão nova do app, se houver. Vale na próxima abertura. false: tenta de novo depois. */
async function atualizarPrograma(): Promise<boolean> {
  try {
    await navigator.serviceWorker.register("/as-pdf-sw.js", { scope: "/as-pdf", updateViaCache: "none" });
    const r = await navigator.serviceWorker.ready;
    const c = new MessageChannel();
    return await new Promise<boolean>((ok) => {
      c.port1.onmessage = (e) => ok(e.data === true);
      r.active!.postMessage("atualizar", [c.port2]);
      setTimeout(() => ok(false), 120_000);
    });
  } catch {
    return false;
  }
}

/** O que o leitor pede à página: as mesmas respostas do site (components/runner/Runner.tsx), com a cópia do computador na frente. */
function pedidosDoLeitor(a: AppPdf, id: string, responder: Resposta, abrirPainel: () => void, perguntar: () => Promise<boolean>) {
  let fotos: FotoDaFototeca[] | null = null;
  const fora = { code: "server_unavailable", message: "Sem conexão com o site." };
  const ligado = () => a.situacao.rede === "ligado";

  const listarFotos = async () => {
    const r = await fetch(`/api/artifacts/${id}/fototeca`, { cache: "no-store" });
    const j = await r.json().catch(() => ({}));
    if (r.ok && Array.isArray(j?.fotos)) return { fotos: (fotos = j.fotos as FotoDaFototeca[]) };
    return { error: j?.error && typeof j.error === "object" ? (j.error as { code: string; message: string }) : fora };
  };

  return async (n: number, metodo: string, args: unknown): Promise<void> => {
    const p = Array.isArray(args) ? args : [];
    try {
      if (metodo === "asset:upload" && p[0] instanceof Blob) {
        try {
          return responder(n, await a.guardarArquivo(p[0]));
        } catch {
          return responder(n, undefined, { code: "upload_failed", message: "Este Mac está sem espaço para guardar o arquivo." });
        }
      }
      if (metodo === "asset:read") {
        if (!ASSET_ID_RE.test(String(p[0]))) return responder(n, undefined, { code: "invalid_argument", message: "Arquivo inválido." });
        const b = await a.lerArquivo(String(p[0]));
        return b ? responder(n, { dados: await b.arrayBuffer(), tipo: b.type }) : responder(n, undefined, { code: "not_found", message: "Arquivo não encontrado." });
      }
      if (metodo === "db:renovar") return responder(n, await a.renovar(String(p[0])));
      if (metodo === "biblioteca") {
        const peca = pecaDe(String(p[0]));
        const r = peca ? await fetch(peca) : null;
        return responder(n, r?.ok ? await r.text() : null);
      }
      if (metodo === "app:abrir") { abrirPainel(); return responder(n, true); }
      if (metodo === "app:tamanho") { passoDeTamanho(Number(p[0]) || 0); return responder(n, true); }
      if (metodo === "site:menu") return responder(n, { versao: 0 });
      if (metodo === "notify:state" || metodo === "notify:ask") return responder(n, "unsupported");
      if (metodo === "fototeca:listar") {
        if (!ligado()) return responder(n, undefined, fora);
        let l: { fotos?: FotoDaFototeca[]; error?: { code: string; message: string } } = await listarFotos();
        if (l.error?.code === "permission_required") {
          if (!(await perguntar())) return responder(n, undefined, { code: "not_granted", message: "Você não permitiu que o AS PDF veja a Fototeca." });
          const r = await fetch(`/api/artifacts/${id}/fototeca`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ permitir: true }) });
          if (!r.ok) return responder(n, undefined, fora);
          l = await listarFotos();
        }
        return responder(n, l.fotos, l.error);
      }
      if (metodo === "fototeca:ler") {
        const foto = fotos?.find((f) => f.id === p[0]);
        const r = foto ? await fetch(foto.url) : null;
        if (!r || r.status === 404) return responder(n, undefined, { code: "not_found", message: "Foto não encontrada." });
        if (!r.ok) return responder(n, undefined, fora);
        return responder(n, { dados: await r.arrayBuffer(), tipo: r.headers.get("content-type") || "" });
      }
      responder(n, undefined, metodo === "complete" ? { code: "not_granted", message: "A IA não está disponível neste site." } : { code: "unknown_method", message: metodo });
    } catch {
      responder(n, undefined, fora);
    }
  };
}
