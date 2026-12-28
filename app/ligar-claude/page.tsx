import type { Metadata } from "next";
import { headers } from "next/headers";
import { conferirPedido, voltar } from "@/lib/ligacao";
import { emissorDe, recursoDe } from "@/lib/ligacaoRotas";
import Marca from "../login/Marca";
import "../login/login.css";
import "./ligar.css";
import Permitir from "./Permitir";

export const metadata: Metadata = { title: "Ligar o Claude · Sielskis Workspace" };
export const dynamic = "force-dynamic";

type Busca = Record<string, string | string[] | undefined>;

/** O Claude abre esta página para pedir a leitura da Pesquisa. O proxy.ts já exigiu a senha do site antes. */
export default async function Page({ searchParams }: { searchParams: Promise<Busca> }) {
  const q = await searchParams;
  const h = await headers();
  const local = `${h.get("x-forwarded-proto") || "http"}://${h.get("host")}`;
  const emissor = emissorDe({ url: local });
  const p = conferirPedido(q, recursoDe(emissor));
  const pedido = new URLSearchParams(Object.entries(q).filter((e): e is [string, string] => typeof e[1] === "string")).toString();

  return (
    <div className="lg lc">
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;0,800;1,700;1,800&display=swap"
      />
      <main className="lt-card lc-card">
        <p className="lc-marca">
          <Marca />
          <b>
            Sielskis <em>Workspace</em>
          </b>
        </p>
        {"erro" in p ? (
          <>
            <h1>Não dá para ligar por aqui</h1>
            <p className="lc-txt">{p.erro} Nada foi liberado. Volte ao Claude e comece de novo pelos conectores.</p>
            <a className="lt-btn" href="/">
              Ir para o site
            </a>
          </>
        ) : (
          <>
            <h1>
              O Claude quer ler a sua <em>Pesquisa</em>
            </h1>
            <dl className="lc-lista">
              <div>
                <dt>Vai poder ler</dt>
                <dd>Fontes, trechos e citações, rascunhos, prazos e tarefas da IC, do Congresso e da FDRP/USP.</dd>
              </div>
              <div>
                <dt>Não vai poder</dt>
                <dd>Mudar ou excluir alguma coisa, nem ver o resto do site: agenda, e-mails, fotos, diário e saúde.</dd>
              </div>
            </dl>
            <Permitir pedido={pedido} recusar={voltar(p, emissor, { error: "access_denied" })} />
            <p className="lc-nota">
              Só permita se você começou isso agora, no Claude. Depois, você volta para <b>claude.ai</b>. Para desligar quando quiser, abra a página Segurança do site.
            </p>
          </>
        )}
      </main>
    </div>
  );
}
