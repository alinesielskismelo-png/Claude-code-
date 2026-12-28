"use client";

import { useState } from "react";

export default function Permitir({ pedido, recusar }: { pedido: string; recusar: string }) {
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState("");

  async function permitir() {
    setBusy(true);
    setErro("");
    const r = await fetch("/api/claude/permitir", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ pedido }),
    }).catch(() => null);
    const j = await r?.json().catch(() => null);
    if (r?.ok && j?.url) {
      window.location.href = j.url;
      return;
    }
    // Sessão vencida: entra de novo e volta para este mesmo pedido.
    if (r?.status === 401) {
      window.location.href = `/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
      return;
    }
    setErro(j?.error || "Não foi possível ligar agora. Confira a internet e tente de novo.");
    setBusy(false);
  }

  return (
    <>
      <div className="lc-acoes">
        <button type="button" className="lt-btn" onClick={permitir} disabled={busy}>
          {busy ? "Ligando…" : "Permitir leitura"}
        </button>
        <a className="lc-nao" href={recusar}>
          Agora não
        </a>
      </div>
      {erro && (
        <p className="lt-erro lc-erro" role="alert">
          {erro}
        </p>
      )}
    </>
  );
}
