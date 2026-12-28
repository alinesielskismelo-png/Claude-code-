"use client";

import { useState } from "react";
import Digitos from "./Digitos";

/** Segunda etapa da entrada: código do Google Authenticator ou um código de reserva. */
export default function CodigoForm({ next, entrou, voltar }: { next: string; entrou?: () => void; voltar: (motivo?: string) => void }) {
  const [codigo, setCodigo] = useState("");
  const [reserva, setReserva] = useState(false);
  const [confiar, setConfiar] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function enviar(valor: string) {
    if (busy || !valor.trim()) return;
    setBusy(true);
    setError("");
    const r = await fetch("/api/login/codigo", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ codigo: valor, confiar }),
    }).catch(() => null);
    if (r?.ok) {
      if (entrou) entrou();
      else window.location.href = next;
      return;
    }
    const j = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (j.recomecar) return voltar(j.error);
    setCodigo("");
    setError(j.error || "Não foi possível entrar. Tente de novo.");
  }

  return (
    <form
      className="lt-form"
      onSubmit={(e) => {
        e.preventDefault();
        enviar(codigo);
      }}
    >
      <label className="lt-rot" htmlFor="lt-codigo">
        {reserva ? "Código de reserva" : "Código do Google Authenticator"}
      </label>
      {reserva ? (
        <div className={`lt-in${error ? " erro" : ""}`}>
          <input
            id="lt-codigo"
            autoFocus
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={14}
            value={codigo}
            onChange={(e) => setCodigo(e.target.value.toUpperCase())}
            placeholder="XXXXX-XXXXX"
          />
        </div>
      ) : (
        <Digitos id="lt-codigo" valor={codigo} mudar={setCodigo} completo={enviar} erro={Boolean(error)} ocupado={busy} />
      )}
      {error && (
        <p className="lt-erro" role="alert">
          {error}
        </p>
      )}
      <label className="lt-conf">
        <input type="checkbox" checked={confiar} onChange={(e) => setConfiar(e.target.checked)} />
        <span>Não pedir o código neste aparelho por 30 dias</span>
      </label>
      <button className="lt-btn" disabled={busy} type="submit">
        {busy ? "Conferindo…" : "Confirmar"}
      </button>
      <div className="lt-links">
        <button type="button" onClick={() => voltar()}>
          Voltar
        </button>
        <button
          type="button"
          onClick={() => {
            setReserva((v) => !v);
            setCodigo("");
            setError("");
          }}
        >
          {reserva ? "Usar o aplicativo" : "Usar código de reserva"}
        </button>
      </div>
    </form>
  );
}
