"use client";

import { useEffect, useRef, useState } from "react";
import type { Situacao } from "@/lib/client/appPdf";
import { TAMANHOS, mudarTamanho } from "@/lib/client/tamanho";
import CodigoNovo from "./CodigoNovo";

interface Botao { texto: string; ir: () => void }

/** Tela inteira do app: abrindo, primeira vez, outra janela. Sem texto, só a marca. */
export function Tela({ titulo, texto, botao, children }: { titulo?: string; texto?: string; botao?: Botao; children?: React.ReactNode }) {
  return (
    <main className="ap-tela">
      <Letras />
      <div className="ap-meio">
        <Coracao respira={!titulo} />
        {titulo && <h1>{titulo}</h1>}
        {texto && <p role={titulo ? undefined : "status"}>{texto}</p>}
        {children}
        {botao && <button type="button" className="ap-bt claro" onClick={botao.ir}>{botao.texto}</button>}
      </div>
    </main>
  );
}

/** O coração da logo (artefatos/as-pdf/marca/rodada-10/simb13-1.svg). */
const Coracao = ({ respira }: { respira: boolean }) => (
  <svg viewBox="-1 -1 122 113" width={92} height={85} aria-hidden="true" className={respira ? "ap-respira" : undefined}>
    <path fill="#EEE6DB" d="M60.00 17.00C66.00 6.00 77.00 0.00 88.00 0.00C107.00 0.00 120.00 14.50 120.00 33.00C120.00 66.00 88.00 90.00 60.00 111.00C32.00 90.00 0.00 66.00 0.00 33.00C0.00 14.50 13.00 0.00 32.00 0.00C43.00 0.00 54.00 6.00 60.00 17.00ZM29.50 31.50C27.01 31.50 25.00 33.51 25.00 36.00C25.00 38.49 27.01 40.50 29.50 40.50H90.50C92.99 40.50 95.00 38.49 95.00 36.00C95.00 33.51 92.99 31.50 90.50 31.50ZM29.50 50.00C27.01 50.00 25.00 52.01 25.00 54.50C25.00 56.99 27.01 59.00 29.50 59.00H90.50C92.99 59.00 95.00 56.99 95.00 54.50C95.00 52.01 92.99 50.00 90.50 50.00ZM45.50 68.50C43.01 68.50 41.00 70.51 41.00 73.00C41.00 75.49 43.01 77.50 45.50 77.50H74.50C76.99 77.50 79.00 75.49 79.00 73.00C79.00 70.51 76.99 68.50 74.50 68.50Z" />
    <path fill="#D6246E" d="M29.50 50.00H90.50C92.99 50.00 95.00 52.01 95.00 54.50C95.00 56.99 92.99 59.00 90.50 59.00H29.50C27.01 59.00 25.00 56.99 25.00 54.50C25.00 52.01 27.01 50.00 29.50 50.00Z" />
  </svg>
);

/** As letras do app, guardadas no computador. */
const Letras = () => <link rel="stylesheet" href="/as-pdf-app/letras-1.css" />;

interface Convite extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> }
// O Chrome pode oferecer a instalação antes de a tela montar.
let convite: Convite | null = null;
const avisados = new Set<() => void>();
if (typeof window !== "undefined")
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); convite = e as Convite; avisados.forEach((f) => f()); });

/** O endereço aberto numa aba do Chrome: instala o app. */
export function Instalar({ abrirAqui }: { abrirAqui: () => void }) {
  const [pronto, setPronto] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const [oferta, setOferta] = useState(!!convite);
  const [demorou, setDemorou] = useState(false);
  const [instalado, setInstalado] = useState(false);
  /** Sem o código o app instalado não teria como entrar: ele é criado aqui, antes de instalar. */
  const [codigo, setCodigo] = useState<"vendo" | "falta" | "tem">("vendo");

  const preparar = () => {
    setFalhou(false);
    void (async () => {
      try {
        await navigator.serviceWorker.register("/as-pdf-sw.js", { scope: "/as-pdf", updateViaCache: "none" });
        const r = await Promise.race([navigator.serviceWorker.ready, new Promise<null>((ok) => setTimeout(() => ok(null), 90_000))]);
        if (!r) throw new Error("demorou");
        setPronto(true);
      } catch (e) {
        console.error(e);
        setFalhou(true);
      }
    })();
  };
  useEffect(() => {
    const f = () => setOferta(!!convite);
    const g = () => setInstalado(true);
    avisados.add(f);
    addEventListener("appinstalled", g);
    const t = setTimeout(() => setDemorou(true), 6_000);
    preparar();
    fetch("/api/app/codigo", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => setCodigo(j?.tem === false ? "falta" : "tem"), () => setCodigo("tem"));
    return () => { avisados.delete(f); removeEventListener("appinstalled", g); clearTimeout(t); };
  }, []);

  const instalar = async () => {
    const c = convite;
    if (!c) return;
    await c.prompt();
    const { outcome } = await c.userChoice;
    convite = null;
    setOferta(false);
    if (outcome === "accepted") setInstalado(true);
    else setDemorou(true);
  };

  if (instalado) return <Tela titulo="O AS PDF está no seu Mac" texto="Abra pelo Launchpad. Na primeira vez, deixe a internet ligada até os arquivos chegarem." />;
  if (falhou) return <Tela titulo="O app não terminou de baixar" texto="Confira a internet e tente de novo." botao={{ texto: "Tentar de novo", ir: preparar }} />;
  if (codigo === "falta")
    return (
      <Tela titulo="Crie o código do app" texto="O AS PDF vai pedir a senha do site e este código.">
        <div className="lg ap-codigo"><CodigoNovo criado={() => setCodigo("tem")} /></div>
      </Tela>
    );
  const pode = pronto && codigo === "tem";
  const manual = pode && !oferta && demorou;
  return (
    <Tela titulo="AS PDF no seu Mac">
      {manual ? (
        <ol className="ap-passos">
          <li>Abra o menu <b>⋮</b> do Chrome, no canto de cima</li>
          <li>Escolha <b>Transmitir, salvar e compartilhar</b></li>
          <li>Clique em <b>Instalar página como app</b></li>
        </ol>
      ) : (
        <button type="button" className="ap-bt claro" disabled={!pode || !oferta} onClick={() => void instalar()}>
          {pode && oferta ? "Instalar" : "Preparando"}
        </button>
      )}
      <button type="button" className="ap-link" onClick={abrirAqui} disabled={!pode}>Abrir nesta aba</button>
    </Tela>
  );
}

const quando = (ms: number) => {
  const d = new Date(ms), hoje = new Date(), ontem = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 1);
  const hora = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const dia = d.toDateString() === hoje.toDateString() ? "hoje" : d.toDateString() === ontem.toDateString() ? "ontem" : d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
  return `${dia}, ${hora}`;
};

/** Situação da sincronização, aberta pelo botão ao lado da busca. */
export function Painel({ s, tamanho, fechar, entrar, sincronizar }: { s: Situacao; tamanho: number; fechar: () => void; entrar: () => void; sincronizar: () => Promise<void> }) {
  const janela = useRef<HTMLDialogElement>(null);
  const [indo, setIndo] = useState(false);
  useEffect(() => { janela.current?.showModal(); janela.current?.focus(); }, []);
  const ir = async () => { setIndo(true); await Promise.all([sincronizar().catch(() => {}), new Promise((r) => setTimeout(r, 500))]); setIndo(false); };
  const ativo = indo || (s.rede === "ligado" && (s.enviando || s.baixando));
  const site = ativo ? "Sincronizando" : s.rede === "sem-internet" ? "Sem internet" : s.rede === "sem-senha" ? "Falta entrar" : s.enviando ? "Falta enviar" : "Em dia";
  return (
    <dialog ref={janela} className="ap-painel" tabIndex={-1} aria-labelledby="ap-t" onClose={fechar} onClick={(e) => { if (e.target === janela.current) fechar(); }}>
      <div>
        <header>
          <h2 id="ap-t">AS PDF neste Mac</h2>
          <button type="button" className="ap-x" aria-label="Fechar" onClick={fechar}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </header>
        <dl>
          <div>
            <dt>Site</dt>
            <dd className={site === "Em dia" ? "bom" : ""} role="status">{site}</dd>
          </div>
          {s.emDia && (
            <div>
              <dt>Última sincronização</dt>
              <dd>{quando(s.emDia)}</dd>
            </div>
          )}
          <div>
            <dt>Arquivos sem internet</dt>
            <dd className={s.faltam.length ? "" : "bom"}>{!s.faltam.length ? "Todos" : s.baixando ? "Baixando" : "Faltam alguns"}</dd>
          </div>
        </dl>
        {s.faltam.length > 0 && <ul tabIndex={0} aria-label="Ainda não abrem sem internet">{s.faltam.map((n, i) => <li key={i}>{n}</li>)}</ul>}
        <fieldset className="ap-tam">
          <legend>Zoom do app</legend>
          <div>
            {TAMANHOS.map((t) => (
              <label key={t}>
                <input type="radio" name="ap-tam" checked={t === tamanho} onChange={() => mudarTamanho(t)} />
                <span>{t}%</span>
              </label>
            ))}
          </div>
        </fieldset>
        {s.semEspaco && <p className="ap-nota">O Mac está com pouco espaço livre. Libere espaço para os outros arquivos abrirem sem internet.</p>}
        {s.recusou && <p className="ap-nota">O site não aceitou um dos arquivos. Ele continua neste Mac.</p>}
        {s.rede === "sem-senha"
          ? <button type="button" className="ap-bt" onClick={entrar}>Entrar</button>
          : <button type="button" className="ap-bt" disabled={ativo} onClick={() => void ir()}>{s.rede === "ligado" ? "Sincronizar agora" : "Tentar de novo"}</button>}
      </div>
    </dialog>
  );
}

export function Aviso({ texto, botao, fechar }: { texto: string; botao?: Botao; fechar?: () => void }) {
  return (
    <div className="ap-aviso" role="status">
      <p>{texto}</p>
      {botao && <button type="button" className="ap-bt" onClick={botao.ir}>{botao.texto}</button>}
      {fechar && (
        <button type="button" className="ap-x" aria-label="Fechar aviso" onClick={fechar}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      )}
    </div>
  );
}

export function PedidoDaFototeca({ responder }: { responder: (ok: boolean) => void }) {
  return (
    <div className="runner-pedido" role="alertdialog" aria-labelledby="rp-t" aria-describedby="rp-d">
      <div>
        <b id="rp-t">“AS PDF” quer ver a sua Fototeca</b>
        <p id="rp-d">Ele poderá mostrar suas fotos e copiar para os seus arquivos as que você escolher. Nada muda na Fototeca.</p>
      </div>
      <div className="runner-pedido-acoes">
        <button type="button" onClick={() => responder(false)}>Agora não</button>
        <button type="button" className="sim" onClick={() => responder(true)}>Permitir</button>
      </div>
    </div>
  );
}
