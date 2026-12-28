"use client";

import { Fragment, useCallback, useEffect, useState } from "react";

type Dados = { ligado: boolean; desde?: string; uso?: string; endereco: string };

const dia = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "long" });

/** A ligação do Claude com a Pesquisa: se está ligada, como ligar e o botão que desliga na hora. */
export default function Claude() {
  const [d, setD] = useState<Dados | null>(null);
  const [confirmar, setConfirmar] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    const r = await fetch("/api/claude/ligacao").catch(() => null);
    if (r?.ok) setD(await r.json());
    else setErro("Não foi possível ver se o Claude está ligado. Recarregue a página.");
  }, []);
  useEffect(() => {
    carregar();
  }, [carregar]);

  async function desligar() {
    setBusy(true);
    setErro("");
    const r = await fetch("/api/claude/ligacao", { method: "DELETE" }).catch(() => null);
    if (r?.ok) {
      setD((x) => x && { ligado: false, endereco: x.endereco });
      setConfirmar(false);
    } else setErro("Não foi possível desligar agora. Tente de novo.");
    setBusy(false);
  }

  function copiar() {
    navigator.clipboard.writeText(d!.endereco).then(
      () => setCopiado(true),
      () => setErro("Não consegui copiar. Selecione o link e copie."),
    );
  }

  return (
    <section className="sg-card sg-acessos" aria-busy={busy}>
      <div className="sg-cab">
        <h2>Claude</h2>
        {d && <span className={`sg-chip${d.ligado ? " on" : ""}`}>{d.ligado ? "Ligado" : "Desligado"}</span>}
      </div>
      {d?.ligado && (
        <>
          <p className="sg-txt">
            O Claude pode ler a sua Pesquisa desde {dia(d.desde!)}. {d.uso ? `Última leitura em ${dia(d.uso)}.` : "Ainda não leu nada."} Ele não muda nada e não vê o resto do site.
          </p>
          {!confirmar && (
            <div className="sg-acoes">
              <button type="button" className="sg-btn" onClick={() => setConfirmar(true)}>
                Desligar
              </button>
            </div>
          )}
          {confirmar && (
            <div className="sg-conf" role="group" aria-label="Confirmar desligamento">
              <p className="sg-txt">O Claude para de ler na hora. Para usar de novo, é só ligar outra vez.</p>
              <div className="sg-acoes">
                <button type="button" className="lt-btn" onClick={desligar} disabled={busy}>
                  Desligar o Claude
                </button>
                <button type="button" className="sg-btn" onClick={() => setConfirmar(false)}>
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </>
      )}
      {d && !d.ligado && (
        <>
          <p className="sg-txt">Com ele ligado, você pergunta da sua Pesquisa em qualquer conversa. O Claude só lê: não muda nem exclui nada.</p>
          <ol className="sg-passos">
            <li>
              <span>Copie este link:</span>
              <div className="sg-link">
                <code>
                  {d.endereco.split(/(?<=[./]\b)/).map((parte, i) => (
                    <Fragment key={i}>
                      {parte}
                      <wbr />
                    </Fragment>
                  ))}
                </code>
                <button type="button" className="sg-btn" onClick={copiar}>
                  {copiado ? "Copiado" : "Copiar link"}
                </button>
              </div>
            </li>
            <li>
              <span>
                Abra os{" "}
                <a href="https://claude.ai/customize/connectors" target="_blank" rel="noreferrer">
                  conectores do Claude
                </a>
                , adicione um conector personalizado e cole o link.
              </span>
            </li>
            <li>
              <span>Entre no site quando ele pedir e confirme em “Permitir leitura”.</span>
            </li>
          </ol>
        </>
      )}
      {erro && (
        <p className="lt-erro sg-msg" role="alert">
          {erro}
        </p>
      )}
    </section>
  );
}
