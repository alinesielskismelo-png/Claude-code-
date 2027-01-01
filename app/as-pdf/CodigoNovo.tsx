"use client";

import { useState } from "react";
import Digitos from "@/app/login/Digitos";

/** Ela escolhe o código fixo do app. Usado na tela de instalar e em /seguranca. */
export default function CodigoNovo({ criado, cancelar }: { criado: () => void; cancelar?: () => void }) {
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState("");
  const [busy, setBusy] = useState(false);

  async function salvar() {
    if (busy || codigo.length < 6) return;
    setBusy(true);
    setErro("");
    const r = await fetch("/api/app/codigo", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ codigo }),
    }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (r?.ok) return criado();
    if (r?.status === 400) setCodigo("");
    setErro(r?.status === 401 ? "O site fechou. Entre de novo para criar o código." : j.error || "Não foi possível agora. Tente de novo.");
  }

  return (
    <form
      className="lt-form"
      onSubmit={(e) => {
        e.preventDefault();
        void salvar();
      }}
    >
      <label className="lt-rot" htmlFor="ap-codigo">
        Código de 6 números
      </label>
      <Digitos id="ap-codigo" valor={codigo} mudar={setCodigo} erro={Boolean(erro)} ocupado={busy} />
      {erro && (
        <p className="lt-erro" role="alert">
          {erro}
        </p>
      )}
      <div className="sg-acoes">
        <button type="submit" className="lt-btn" disabled={busy || codigo.length < 6}>
          Salvar código
        </button>
        {cancelar && (
          <button type="button" className="sg-btn" onClick={cancelar}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
