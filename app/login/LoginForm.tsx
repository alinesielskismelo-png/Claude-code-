"use client";

import { useRef, useState } from "react";
import foto from "./perfil.jpg";
import Ceu from "./Ceu";
import CodigoForm from "./CodigoForm";
import { PONTOS } from "./ceu";
import Marca from "./Marca";
import Rodape from "./Rodape";

export default function LoginForm({
  google,
  password: hasPassword,
  next,
  pendente,
  initialError,
  entrou,
  pausa = "O site fechou por segurança. Sua página continua aqui, como você deixou.",
  depois,
  app,
}: {
  google: boolean;
  password: boolean;
  next: string;
  pendente: boolean;
  initialError: string;
  /** Na tela trancada: em vez de abrir `next`, devolve a página que está por trás. */
  entrou?: () => void;
  /** Frase da tela trancada. */
  pausa?: string;
  /** Saída sem senha (só no app do AS PDF, que também funciona sem entrar). */
  depois?: { texto: string; ir: () => void };
  /** Entrada do app do AS PDF: senha e o código fixo dela, numa sessão que só abre o leitor. */
  app?: boolean;
}) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);
  const campo = useRef<HTMLInputElement>(null);
  const [ver, setVer] = useState(false);
  const [etapaCodigo, setEtapaCodigo] = useState(pendente);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    // O Chrome preenche a senha salva sem avisar a página: vale o que está no campo, não só o que foi digitado.
    const senha = campo.current?.value || password;
    if (!senha) {
      setError("Clique no campo e digite a senha.");
      campo.current?.focus();
      return;
    }
    setBusy(true);
    setError("");
    const r = await fetch(app ? "/api/login/app" : "/api/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password: senha }),
    }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (r?.ok && j.etapa === "codigo") {
      setPassword("");
      setEtapaCodigo(true);
    } else if (r?.ok) {
      if (entrou) entrou();
      else window.location.href = next;
    }
    else setError(j.error || "Não foi possível entrar.");
  }

  return (
    <>
      <main className="lt">
        <Ceu tipo="topo" className="lt-fundo" />
        <span className="lt-mk">
          <Marca />
        </span>

        <div className="lt-centro">
          <div className="lt-card">
            <div className="lt-foto">
              <img src={foto.src} alt="Aline Sielskis" width={128} height={128} />
            </div>
            <h1 className="lt-wm">
              Sielskis <em>Workspace</em>
            </h1>
            <div className="lt-fio" aria-hidden="true">
              <span />
              {PONTOS.map((c) => (
                <i key={c} style={{ background: c }} />
              ))}
              <span />
            </div>

            {etapaCodigo && (
              <CodigoForm
                next={next}
                app={app}
                entrou={entrou}
                voltar={(motivo) => {
                  setError(motivo || "");
                  setEtapaCodigo(false);
                }}
              />
            )}

            {entrou && !etapaCodigo && <p className="lt-pausa">{pausa}</p>}

            {!etapaCodigo && hasPassword && (
              <form onSubmit={submit} className="lt-form">
                <label className="lt-rot" htmlFor="lt-senha">
                  Senha
                </label>
                <div className={`lt-in${error ? " erro" : ""}`}>
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="lt-ic lk">
                    <rect x="5" y="11" width="14" height="9" rx="2.5" />
                    <path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" />
                  </svg>
                  <input
                    ref={campo}
                    id="lt-senha"
                    type={ver ? "text" : "password"}
                    autoFocus
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Digite sua senha"
                  />
                  <button type="button" className="lt-olho" onClick={() => setVer((v) => !v)} aria-label={ver ? "Esconder senha" : "Mostrar senha"}>
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="lt-ic">
                      <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" />
                      <circle cx="12" cy="12" r="2.8" />
                      {ver && <path d="M4 4l16 16" />}
                    </svg>
                  </button>
                </div>
                {error && (
                  <p className="lt-erro" role="alert">
                    {error}
                  </p>
                )}
                <button className="lt-btn" disabled={busy} type="submit">
                  {busy ? "Abrindo…" : "Entrar"}
                  {!busy && (
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="lt-ic">
                      <path d="M5 12h13M13 6l6 6-6 6" />
                    </svg>
                  )}
                </button>
              </form>
            )}

            {depois && (
              <button type="button" className="lt-depois" onClick={depois.ir}>
                {depois.texto}
              </button>
            )}

            {!etapaCodigo && google && !hasPassword && (
              <a className="lt-btn" href={`/api/auth/google?next=${encodeURIComponent(next)}`}>
                Entrar com Google
              </a>
            )}
            {!google && !hasPassword && <p className="lt-erro">Nenhuma forma de login configurada. Veja o guia de instalação.</p>}
            {!etapaCodigo && !hasPassword && error && (
              <p className="lt-erro" role="alert">
                {error}
              </p>
            )}
          </div>
        </div>
      </main>
      {!entrou && <Rodape />}
    </>
  );
}
