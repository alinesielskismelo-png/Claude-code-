"use client";

import { useCallback, useEffect, useState } from "react";

type Dados = { google: { configured: boolean; connected: boolean; email?: string }; artefatos: { id: string; titulo: string; pode: boolean }[] };

/** A conexão com o Google (feita uma vez) e quais artefatos podem usá-la. */
export default function Google() {
  const [d, setD] = useState<Dados | null>(null);
  const [erro, setErro] = useState("");
  const [busy, setBusy] = useState(false);

  const carregar = useCallback(async () => {
    const r = await fetch("/api/conectores").catch(() => null);
    if (r?.ok) setD(await r.json());
    else setErro("Não foi possível carregar a conexão com o Google. Recarregue a página.");
  }, []);
  useEffect(() => {
    carregar();
  }, [carregar]);

  async function mudar(id: string, permitir: boolean) {
    setBusy(true);
    setErro("");
    const r = await fetch(`/api/artifacts/${id}/conectores`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ permitir }),
    }).catch(() => null);
    if (r?.ok) setD((x) => x && { ...x, artefatos: x.artefatos.map((a) => (a.id === id ? { ...a, pode: permitir } : a)) });
    else setErro("Não foi possível mudar agora. Tente de novo.");
    setBusy(false);
  }

  if (d && !d.google.configured) return null;
  return (
    <section className="sg-card sg-acessos" aria-busy={busy}>
      <div className="sg-cab">
        <h2>Conta Google</h2>
        {d && <span className={`sg-chip${d.google.connected ? " on" : ""}`}>{d.google.connected ? "Conectada" : "Desconectada"}</span>}
      </div>
      {d && (
        <p className="sg-txt">
          {d.google.connected
            ? `${d.google.email ? `${d.google.email}. ` : ""}Escolha quais artefatos podem usar seus e-mails, agenda, arquivos e planilhas.`
            : "Conecte uma vez e escolha aqui quais artefatos podem usar a conta."}
        </p>
      )}
      {d && !d.google.connected && (
        <div className="sg-acoes">
          <a className="lt-btn" href="/api/google/connect">
            Conectar
          </a>
        </div>
      )}
      {d && d.artefatos.length > 0 && (
        <ul className="sg-lista sg-usos" tabIndex={d.artefatos.length > 5 ? 0 : undefined}>
          {d.artefatos.map((a) => (
            <li key={a.id}>
              <b>{a.titulo}</b>
              <button type="button" role="switch" aria-checked={a.pode} aria-label={`${a.titulo} pode usar o Google`} className="sg-chave-lig" disabled={busy} onClick={() => mudar(a.id, !a.pode)}>
                <i />
              </button>
            </li>
          ))}
        </ul>
      )}
      {erro && (
        <p className="lt-erro sg-msg" role="alert">
          {erro}
        </p>
      )}
    </section>
  );
}
