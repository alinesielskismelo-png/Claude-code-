"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PONTOS } from "@/app/login/ceu";
import Marca from "@/app/login/Marca";
import { type Andamento, baixarCopia, guardarNoDrive, restaurarCopia } from "@/lib/client/copia";

type Estado = { tipo: "parado" } | { tipo: "indo"; titulo: string; feito: number; total: number; oque: string } | { tipo: "fim"; texto: string; aviso?: string; link?: string; arquivo?: File } | { tipo: "erro"; texto: string };

interface Destino {
  name: string;
  createWritable(): Promise<{ write(b: Blob): Promise<void>; close(): Promise<void> }>;
}
interface Conta {
  configured: boolean;
  connected: boolean;
  salvaNoDrive?: boolean;
}

function descer(f: File) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(f);
  link.download = f.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}

const mb = (n: number) => `${(n / 1024 / 1024).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} MB`;
const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

export default function Copia() {
  const [estado, setEstado] = useState<Estado>({ tipo: "parado" });
  const [conta, setConta] = useState<Conta | null>(null);
  const escolha = useRef<HTMLInputElement>(null);
  const indo = estado.tipo === "indo";
  const pct = estado.tipo === "indo" ? Math.floor((100 * estado.feito) / Math.max(1, estado.total)) : 0;

  useEffect(() => {
    fetch("/api/google/status").then((r) => (r.ok ? r.json() : null)).then(setConta).catch(() => {});
    const volta = new URLSearchParams(window.location.search).get("google");
    if (volta && volta !== "ok") setEstado({ tipo: "erro", texto: "Não deu para autorizar o Google. Tente de novo." });
    if (volta) window.history.replaceState(null, "", "/copia");
  }, []);

  useEffect(() => {
    if (!indo) return;
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [indo]);

  async function rodar(titulo: string, f: (a: Andamento) => Promise<Estado>) {
    setEstado({ tipo: "indo", titulo, feito: 0, total: 1, oque: "Preparando" });
    try {
      setEstado(await f((feito, total, oque) => setEstado({ tipo: "indo", titulo, feito, total, oque })));
    } catch (e) {
      setEstado({ tipo: "erro", texto: (e as Error).message });
    }
  }

  const montar = async (a: Andamento) => {
    const { arquivo, fotos, faltaram } = await baixarCopia(a);
    const dia = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(new Date());
    return {
      arquivo,
      nome: `copia-workspace-${dia}.zip`,
      resumo: `${mb(arquivo.size)}, com ${plural(fotos, "foto", "fotos")}`,
      aviso: faltaram.length ? `${plural(faltaram.length, "foto citada nas páginas não foi encontrada", "fotos citadas nas páginas não foram encontradas")} no site e não ${faltaram.length === 1 ? "entrou" : "entraram"} na cópia.` : undefined,
    };
  };

  /** Computador: ela escolhe a pasta (a do iCloud Drive, por exemplo). Celular: abre "Salvar em Arquivos". Senão, downloads. */
  const salvar = async () => {
    const escolher = (window as unknown as { showSaveFilePicker?: (o: object) => Promise<Destino> }).showSaveFilePicker;
    let destino: Destino | null = null;
    if (escolher) {
      try {
        // Antes de montar: o navegador só abre a janela logo depois do clique.
        const dia = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(new Date());
        destino = await escolher.call(window, { suggestedName: `copia-workspace-${dia}.zip`, types: [{ description: "Cópia do site", accept: { "application/zip": [".zip"] } }] });
      } catch (e) {
        if ((e as Error).name === "AbortError") return; // ela fechou a janela
      }
    }
    await rodar("Montando a cópia", async (a) => {
      const c = await montar(a);
      if (destino) {
        const w = await destino.createWritable();
        await w.write(c.arquivo);
        await w.close();
        return { tipo: "fim", texto: `Cópia salva em ${destino.name}: ${c.resumo}.`, aviso: c.aviso };
      }
      const f = new File([c.arquivo], c.nome, { type: "application/zip" });
      if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [f] })) {
        return { tipo: "fim", texto: `Cópia pronta: ${c.resumo}. Toque no botão para escolher onde salvar.`, aviso: c.aviso, arquivo: f };
      }
      descer(f);
      return { tipo: "fim", texto: `Cópia pronta: ${c.resumo}. O arquivo foi para os seus downloads.`, aviso: c.aviso };
    });
  };

  const noDrive = () =>
    rodar("Montando a cópia", async (a) => {
      const c = await montar(a);
      const link = await guardarNoDrive(c.arquivo, c.nome, (feito, total, oque) => setEstado({ tipo: "indo", titulo: "Enviando", feito, total, oque }));
      return { tipo: "fim", texto: `Cópia salva no seu Google Drive: ${c.resumo}.`, aviso: c.aviso, link };
    });

  const restaurar = (arquivo: File) => {
    if (!confirm("Restaurar esta cópia? O site recebe de volta só o que estiver faltando. O que já existe nele não é trocado.")) return;
    return rodar("Restaurando", async (a) => {
      const r = await restaurarCopia(arquivo, a);
      return { tipo: "fim", texto: `Pronto: ${plural(r.paginas, "página conferida", "páginas conferidas")} e ${plural(r.fotos, "foto devolvida", "fotos devolvidas")}.` };
    });
  };

  return (
    <>
      <header className="sg-topo">
        <div className="sg-larg">
          <Link href="/" className="sg-marca">
            <span>
              <Marca />
            </span>
            <b>
              Sielskis <em>Workspace</em>
            </b>
          </Link>
          <Link href="/" className="sg-voltar">
            Voltar ao site
          </Link>
        </div>
      </header>

      <main className="sg-larg sg-meio cp">
        <h1>Cópia de segurança</h1>
        <div className="lt-fio" aria-hidden="true">
          {PONTOS.map((c) => (
            <i key={c} style={{ background: c }} />
          ))}
        </div>

        <section className="sg-card" aria-busy={indo}>
          <h2>Tudo em um só arquivo</h2>
          <p className="sg-txt" style={{ marginTop: 12 }}>
            A cópia leva as suas páginas com todas as versões, os dados salvos nelas e as fotos. Como tem dados pessoais, guarde em um lugar só seu.
            Deixe esta página aberta até terminar.
          </p>
          <ul className="sg-lista">
            <li>
              <div>
                <b>No iCloud ou neste aparelho</b>
                <span>Escolha a pasta do iCloud Drive ou qualquer outra.</span>
              </div>
              <button type="button" className="sg-btn" onClick={salvar} disabled={indo}>
                Escolher pasta
              </button>
            </li>
            {conta?.configured && (
              <li>
                <div>
                  <b>No Google Drive</b>
                  <span>
                    {conta.salvaNoDrive
                      ? "Vai para a pasta Cópias do Sielskis Workspace."
                      : "Autorize uma vez. O site só mexe nos arquivos que ele mesmo criar."}
                  </span>
                </div>
                {conta.salvaNoDrive ? (
                  <button type="button" className="sg-btn" onClick={noDrive} disabled={indo}>
                    Salvar no Drive
                  </button>
                ) : (
                  <a className="sg-btn cp-link" href="/api/google/connect?de=copia">
                    Autorizar
                  </a>
                )}
              </li>
            )}
            <li>
              <div>
                <b>Restaurar</b>
                <span>Devolve ao site só o que estiver faltando. O que já existe não é trocado.</span>
              </div>
              <button type="button" className="sg-btn" onClick={() => escolha.current?.click()} disabled={indo}>
                Escolher arquivo
              </button>
            </li>
          </ul>
          <input
            ref={escolha}
            type="file"
            accept=".zip"
            hidden
            aria-label="Arquivo da cópia"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) restaurar(f);
            }}
          />
          <div role="status">
            {estado.tipo === "indo" && (
              <div className="cp-aviso">
                <p className="sg-txt">
                  <b>{estado.titulo}</b>: {estado.oque} ({pct}%)
                </p>
                <div className="cp-barra">
                  <i style={{ width: `${pct}%` }} />
                </div>
              </div>
            )}
            {estado.tipo === "fim" && (
              <div className="cp-aviso">
                <p className="sg-ok">{estado.texto}</p>
                {estado.link && (
                  <p className="sg-txt">
                    <a href={estado.link} target="_blank" rel="noreferrer">
                      Abrir no Google Drive
                    </a>
                  </p>
                )}
                {estado.arquivo && (
                  <button type="button" className="sg-btn cp-salvar" onClick={() => navigator.share({ files: [estado.arquivo!] }).catch((e) => e.name !== "AbortError" && descer(estado.arquivo!))}>
                    Salvar em Arquivos
                  </button>
                )}
                {estado.aviso && (
                  <p className="sg-txt">
                    <b>Atenção:</b> {estado.aviso}
                  </p>
                )}
              </div>
            )}
            {estado.tipo === "erro" && (
              <div className="cp-aviso">
                <p className="sg-txt cp-erro">{estado.texto}</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
