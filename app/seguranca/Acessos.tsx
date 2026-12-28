"use client";

import { useCallback, useEffect, useState } from "react";
import type { Acesso, Resultado } from "@/lib/acessos";

const RECENTES = 5;
const NOME: Record<Resultado, string> = {
  entrou: "Entrou",
  "senha-errada": "Senha errada",
  "codigo-errado": "Código errado",
  bloqueado: "Bloqueado",
};

function quando(iso: string): string {
  const d = new Date(iso);
  const dia = (x: Date) => x.toLocaleDateString("pt-BR");
  const hora = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  if (dia(d) === dia(new Date())) return `Hoje, ${hora}`;
  if (dia(d) === dia(new Date(Date.now() - 86_400_000))) return `Ontem, ${hora}`;
  return `${d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}, ${hora}`;
}

/** Quem entrou ou tentou entrar, e o botão para derrubar as outras sessões. */
export default function Acessos() {
  const [lista, setLista] = useState<Acesso[] | null>(null);
  const [todos, setTodos] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const carregar = useCallback(async () => {
    const r = await fetch("/api/acessos").catch(() => null);
    if (r?.ok) setLista((await r.json()).acessos);
    else setErro("Não foi possível carregar os acessos. Recarregue a página.");
  }, []);
  useEffect(() => {
    carregar();
  }, [carregar]);

  async function encerrar() {
    setBusy(true);
    setErro("");
    const r = await fetch("/api/acessos", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ acao: "encerrar-outros" }),
    }).catch(() => null);
    setBusy(false);
    setConfirmar(false);
    if (r?.ok) setAviso("Pronto. Só este aparelho continua conectado.");
    else setErro("Não foi possível agora. Tente de novo.");
  }

  return (
    <section className="sg-card sg-acessos" aria-busy={busy}>
      <div className="sg-cab">
        <h2>Últimos acessos</h2>
      </div>
      <p className="sg-txt">Se aparecer uma entrada que não foi sua, saia dos outros aparelhos e troque a senha do site.</p>

      {lista?.length === 0 && <p className="sg-txt sg-vazio">O registro começa na sua próxima entrada.</p>}
      {lista && lista.length > 0 && (
        <ul className={`sg-reg${todos ? " aberto" : ""}`} tabIndex={todos ? 0 : undefined}>
          {(todos ? lista : lista.slice(0, RECENTES)).map((a, i) => (
            <li key={a.em + i}>
              <span className={`sg-chip ${a.resultado === "entrou" ? "on" : "nao"}`}>{NOME[a.resultado] || a.resultado}</span>
              <div>
                <b>{a.aparelho}</b>
                <span>{[a.vezes && `${a.vezes} vezes`, a.lugar, `IP ${a.ip}`].filter(Boolean).join(" · ")}</span>
              </div>
              <time dateTime={a.em}>{quando(a.em)}</time>
            </li>
          ))}
        </ul>
      )}

      {!(confirmar && (lista?.length ?? 0) <= RECENTES) && (
        <div className="sg-acoes">
          {lista && lista.length > RECENTES && (
            <button type="button" className="sg-btn" onClick={() => setTodos((v) => !v)} aria-expanded={todos}>
              {todos ? "Ver só os recentes" : "Ver anteriores"}
            </button>
          )}
          {!confirmar && (
            <button
              type="button"
              className="sg-btn"
              onClick={() => {
                setAviso("");
                setConfirmar(true);
              }}
            >
              Sair dos outros aparelhos
            </button>
          )}
        </div>
      )}
      {confirmar && (
        <div className="sg-conf" role="group" aria-label="Confirmar saída dos outros aparelhos">
          <p className="sg-txt">Os outros aparelhos vão precisar da senha para entrar de novo. Este continua conectado.</p>
          <div className="sg-acoes">
            <button type="button" className="lt-btn" onClick={encerrar} disabled={busy}>
              Sair dos outros
            </button>
            <button type="button" className="sg-btn" onClick={() => setConfirmar(false)}>
              Cancelar
            </button>
          </div>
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
