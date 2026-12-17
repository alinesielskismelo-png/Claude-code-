"use client";

import { useEffect, useState } from "react";
import foto from "./perfil.jpg";
import Rodape from "./Rodape";

const Brilho = ({ className }: { className: string }) => (
  <svg
    className={`lg-brilho ${className}`}
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path d="M12 2c.6 4.8 2.2 6.9 7 7.6v.8c-4.8.7-6.4 2.8-7 7.6h-.8c-.6-4.8-2.2-6.9-7-7.6v-.8c4.8-.7 6.4-2.8 7-7.6Z" />
  </svg>
);

const Ramo = ({ className }: { className: string }) => (
  <svg
    className={`lg-ramo ${className}`}
    viewBox="0 0 160 220"
    aria-hidden="true"
  >
    <path d="M80 215C78 160 74 110 86 20" />
    <path d="M82 170c-18-6-30-20-34-38 18 2 30 16 34 38Z" />
    <path d="M80 130c16-8 30-22 32-42-18 4-30 20-32 42Z" />
    <path d="M82 92c-16-6-26-18-28-34 16 2 26 14 28 34Z" />
    <path d="M84 58c12-6 20-16 22-30-14 3-21 14-22 30Z" />
    <circle cx="86" cy="18" r="5" />
  </svg>
);

export default function LoginForm({
  google,
  password: hasPassword,
  next,
  initialError,
}: {
  google: boolean;
  password: boolean;
  next: string;
  initialError: string;
}) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);
  const [ver, setVer] = useState(false);
  const [info, setInfo] = useState(false);

  useEffect(() => {
    if (!info) return;
    const fechar = (e: KeyboardEvent) => e.key === "Escape" && setInfo(false);
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [info]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const r = await fetch("/api/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setBusy(false);
    if (r.ok) window.location.href = next;
    else
      setError(
        (await r.json().catch(() => ({}))).error || "Não foi possível entrar.",
      );
  }

  return (
    <>
      <div className="lg-tela">
        <svg
          className="lg-arcos"
          viewBox="0 0 1400 900"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <circle cx="1320" cy="40" r="300" />
          <circle cx="1320" cy="40" r="380" />
          <circle cx="60" cy="900" r="260" />
          <circle cx="60" cy="900" r="330" />
        </svg>
        <Ramo className="r1" />
        <Ramo className="r2" />
        <Brilho className="b1" />
        <Brilho className="b2" />
        <Brilho className="b3" />
        <Brilho className="b4" />

        <main className="lg-centro">
          <div className="lg-foto">
            <span className="lg-anel" aria-hidden="true" />
            <img src={foto.src} alt="Aline" />
            <span className="lg-selo" aria-hidden="true">
              <svg viewBox="0 0 32 32">
                <path
                  d="M16 29.2C9.6 24.6 1.6 18.6 1.6 10.9 1.6 6.4 5 3 9.2 3c2.9 0 5.4 1.6 6.8 4 1.4-2.4 3.9-4 6.8-4 4.2 0 7.6 3.4 7.6 7.9 0 7.7-8 13.7-14.4 18.3z"
                  fill="#16215E"
                />
                <path
                  d="M11.6 19.6 16 9.4l4.4 10.2M13.2 16h5.6"
                  stroke="#FBF7EA"
                  strokeWidth="2.3"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </div>

          <h1 className="lg-marca">
            Sielskis <em>Workspace</em>
          </h1>
          <div className="lg-enfeite" aria-hidden="true">
            <span /> <Brilho className="mini" /> <span />
          </div>

          <div className="lg-cartao">
            {hasPassword && (
              <form onSubmit={submit} className="lg-form">
                <label className="lg-campo">
                  <span>Senha</span>
                  <div className={`lg-input${error ? " tem-erro" : ""}`}>
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="lg-ic"
                    >
                      <rect x="5" y="11" width="14" height="9" rx="2.5" />
                      <path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" />
                    </svg>
                    <input
                      type={ver ? "text" : "password"}
                      autoFocus={!google}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Sua senha"
                    />
                    <button
                      type="button"
                      className="lg-olho"
                      onClick={() => setVer((v) => !v)}
                      aria-label={ver ? "Esconder senha" : "Mostrar senha"}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" />
                        <circle cx="12" cy="12" r="2.8" />
                        {ver && <path d="M4 4l16 16" />}
                      </svg>
                    </button>
                  </div>
                </label>
                {error && (
                  <p className="lg-erro" role="alert">
                    {error}
                  </p>
                )}
                <button
                  className="lg-btn"
                  disabled={busy || !password}
                  type="submit"
                >
                  {busy ? "Abrindo…" : "Entrar"}
                  {!busy && (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 12h13M13 6l6 6-6 6" />
                    </svg>
                  )}
                </button>
              </form>
            )}

            {google && hasPassword && (
              <div className="lg-ou">
                <span>ou</span>
              </div>
            )}
            {google && (
              <a
                className="lg-btn-sec"
                href={`/api/auth/google?next=${encodeURIComponent(next)}`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="lg-g">
                  <path
                    fill="#4285F4"
                    d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2L6.4 14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.7 9.4 6 12 6Z"
                  />
                </svg>
                Entrar com Google
              </a>
            )}

            {!google && !hasPassword && (
              <p className="lg-sub">
                Nenhuma forma de login configurada. Veja o guia de instalação.
              </p>
            )}
            {!hasPassword && error && (
              <p className="lg-erro" role="alert">
                {error}
              </p>
            )}
          </div>
        </main>
      </div>
      <Rodape info={info} setInfo={setInfo} />
    </>
  );
}
