"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PONTOS } from "@/app/login/ceu";
import Marca from "@/app/login/Marca";
import { baixarCopia, restaurarCopia } from "@/lib/client/copia";

type Estado = { tipo: "parado" } | { tipo: "indo"; titulo: string; feito: number; total: number; oque: string } | { tipo: "fim"; texto: string; aviso?: string } | { tipo: "erro"; texto: string };

const mb = (n: number) => `${(n / 1024 / 1024).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} MB`;
const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

export default function Copia() {
  const [estado, setEstado] = useState<Estado>({ tipo: "parado" });
  const escolha = useRef<HTMLInputElement>(null);
  const indo = estado.tipo === "indo";
  const pct = estado.tipo === "indo" ? Math.floor((100 * estado.feito) / Math.max(1, estado.total)) : 0;

  useEffect(() => {
    if (!indo) return;
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [indo]);

  async function rodar(titulo: string, f: (a: (feito: number, total: number, oque: string) => void) => Promise<Estado>) {
    setEstado({ tipo: "indo", titulo, feito: 0, total: 1, oque: "Preparando" });
    try {
      setEstado(await f((feito, total, oque) => setEstado({ tipo: "indo", titulo, feito, total, oque })));
    } catch (e) {
      setEstado({ tipo: "erro", texto: (e as Error).message });
    }
  }

  const baixar = () =>
    rodar("Montando a cópia", async (a) => {
      const { arquivo, fotos, faltaram } = await baixarCopia(a);
      const dia = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(new Date());
      const link = document.createElement("a");
      link.href = URL.createObjectURL(arquivo);
      link.download = `copia-workspace-${dia}.zip`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
      return {
        tipo: "fim",
        texto: `Cópia pronta: ${mb(arquivo.size)}, com ${plural(fotos, "foto", "fotos")}. O arquivo foi para os seus downloads.`,
        aviso: faltaram.length ? `${plural(faltaram.length, "foto citada nas páginas não foi encontrada", "fotos citadas nas páginas não foram encontradas")} no site e não ${faltaram.length === 1 ? "entrou" : "entraram"} na cópia.` : undefined,
      };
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
            A cópia leva as suas páginas com todas as versões, os dados salvos nelas e as fotos. Como tem dados pessoais, guarde em um lugar só seu, como o
            iCloud ou um HD.
          </p>
          <ul className="sg-lista">
            <li>
              <div>
                <b>Baixar</b>
                <span>Deixe esta página aberta até terminar.</span>
              </div>
              <button type="button" className="sg-btn" onClick={baixar} disabled={indo}>
                Baixar cópia
              </button>
            </li>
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
