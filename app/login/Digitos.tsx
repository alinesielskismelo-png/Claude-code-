"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Seis casas para o código do aplicativo. É um campo só, por baixo dos quadrinhos: colar, apagar,
 * teclado numérico do celular e leitor de tela funcionam como em qualquer campo.
 */
export default function Digitos({
  id,
  valor,
  mudar,
  completo,
  erro,
  ocupado,
  foco = true,
}: {
  id: string;
  valor: string;
  mudar: (v: string) => void;
  completo?: (v: string) => void;
  erro?: boolean;
  ocupado?: boolean;
  foco?: boolean;
}) {
  const [ativo, setAtivo] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  // Depois de um erro o campo volta vazio e pronto para digitar.
  useEffect(() => {
    if (foco && !ocupado) ref.current?.focus();
  }, [foco, ocupado]);
  return (
    <div className={`lt-dig${erro ? " erro" : ""}${ativo ? " ativo" : ""}`}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <span key={i} aria-hidden="true" className={ativo && i === Math.min(valor.length, 5) ? "vez" : ""}>
          {valor[i] || ""}
        </span>
      ))}
      <input
        ref={ref}
        id={id}
        inputMode="numeric"
        autoComplete="one-time-code"
        disabled={ocupado}
        value={valor}
        onFocus={() => setAtivo(true)}
        onBlur={() => setAtivo(false)}
        onChange={(e) => {
          const v = e.target.value.replace(/\D/g, "").slice(0, 6);
          mudar(v);
          if (v.length === 6 && v !== valor) completo?.(v);
        }}
      />
    </div>
  );
}
