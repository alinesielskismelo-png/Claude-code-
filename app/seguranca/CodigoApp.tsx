"use client";

import { useCallback, useEffect, useState } from "react";
import CodigoNovo from "@/app/as-pdf/CodigoNovo";

/** O código fixo do app do AS PDF. */
export default function CodigoApp() {
  const [sit, setSit] = useState<{ tem: boolean; desde: string | null } | null>(null);
  const [trocando, setTrocando] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const carregar = useCallback(async () => {
    const r = await fetch("/api/app/codigo").catch(() => null);
    if (r?.ok) setSit(await r.json());
    else setErro("Não foi possível carregar o código do app. Recarregue a página.");
  }, []);
  useEffect(() => {
    void carregar();
  }, [carregar]);

  return (
    <section className="sg-card sg-acessos">
      <div className="sg-cab">
        <h2>App do AS PDF</h2>
        {sit && <span className={`sg-chip${sit.tem ? " on" : ""}`}>{sit.tem ? "Código criado" : "Sem código"}</span>}
      </div>
      <p className="sg-txt">
        O app pede a senha do site e um código fixo, escolhido por você. Essa entrada abre só o AS PDF.
      </p>
      {sit && trocando && (
        <div className="sg-form sg-codigo-app">
          <CodigoNovo
            cancelar={() => setTrocando(false)}
            criado={() => {
              setTrocando(false);
              setAviso(sit.tem ? "Código trocado. O app vai pedir o novo." : "Código criado.");
              void carregar();
            }}
          />
        </div>
      )}
      {sit && !trocando && (
        <div className="sg-acoes">
          <button
            type="button"
            className="sg-btn"
            onClick={() => {
              setAviso("");
              setTrocando(true);
            }}
          >
            {sit.tem ? "Trocar código" : "Criar código"}
          </button>
        </div>
      )}
      {erro && (
        <p className="lt-erro sg-msg" role="alert">
          {erro}
        </p>
      )}
      {aviso && (
        <p className="sg-ok sg-msg" role="status">
          {aviso}
        </p>
      )}
    </section>
  );
}
