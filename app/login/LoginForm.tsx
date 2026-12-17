"use client";

import { useEffect, useState } from "react";
import foto from "./perfil.jpg";
import Marca from "./Marca";
import Rodape from "./Rodape";

/* Ícones de traço fino das áreas do Workspace, em volta da foto. */
const AREAS: { nome: string; cor: string; d: string }[] = [
  { nome: "Direito", cor: "#e7f0fb", d: "M12 4v16M7 20h10M5 7h14M7.5 7 5 13h5L7.5 7Zm9 0L14 13h5l-2.5-6ZM12 4l-1.5 3h3L12 4Z" },
  { nome: "Estudos", cor: "#fde3ef", d: "M12 7c-2-1.6-4.6-2-8-1.6v12c3.4-.4 6 0 8 1.6 2-1.6 4.6-2 8-1.6v-12c-3.4-.4-6 0-8 1.6Zm0 0v12" },
  { nome: "Fototeca", cor: "#e3f4f3", d: "M4.5 8.5h3l1.5-2h6l1.5 2h3v10h-15v-10ZM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" },
  { nome: "Música", cor: "#fde6e3", d: "M9.5 17.5V6l9-2v11.5M9.5 17.5a2.5 2 0 1 1-5 0 2.5 2 0 0 1 5 0Zm9-2a2.5 2 0 1 1-5 0 2.5 2 0 0 1 5 0Z" },
  { nome: "Saúde", cor: "#e7f0fb", d: "M12 19.5c-4.5-3-8-6-8-9.6A4 4 0 0 1 12 8a4 4 0 0 1 8 1.9c0 3.6-3.5 6.6-8 9.6ZM5.5 12.5h3l1.5-2.5 2 5 1.5-2.5h5" },
  { nome: "Espiritualidade", cor: "#fde3ef", d: "M14.5 4.5a7.5 7.5 0 1 0 5 12.6A6 6 0 0 1 14.5 4.5ZM18 4l.6 1.4L20 6l-1.4.6L18 8l-.6-1.4L16 6l1.4-.6L18 4Z" },
  { nome: "Agenda", cor: "#e3f4f3", d: "M5 7h14v12H5V7Zm0 4h14M9 5v4m6-4v4M8.5 14.5h2m3 0h2m-7 2.5h2" },
  { nome: "Ideias", cor: "#fde6e3", d: "M9.5 17.5h5M10 20h4M12 4a5.5 5.5 0 0 0-3.2 10c.5.4.7.9.7 1.5v.5h5v-.5c0-.6.2-1.1.7-1.5A5.5 5.5 0 0 0 12 4Z" },
];

const Brilho = ({ className }: { className: string }) => (
  <svg className={`lg-brilho ${className}`} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2c.6 4.8 2.2 6.9 7 7.6v.8c-4.8.7-6.4 2.8-7 7.6h-.8c-.6-4.8-2.2-6.9-7-7.6v-.8c4.8-.7 6.4-2.8 7-7.6Z" />
  </svg>
);

const Ramo = ({ className }: { className: string }) => (
  <svg className={`lg-ramo ${className}`} viewBox="0 0 160 220" aria-hidden="true">
    <path d="M80 215C78 160 74 110 86 20" />
    <path d="M82 170c-18-6-30-20-34-38 18 2 30 16 34 38Z" />
    <path d="M80 130c16-8 30-22 32-42-18 4-30 20-32 42Z" />
    <path d="M82 92c-16-6-26-18-28-34 16 2 26 14 28 34Z" />
    <path d="M84 58c12-6 20-16 22-30-14 3-21 14-22 30Z" />
    <circle cx="86" cy="18" r="5" />
  </svg>
);

/* Capa marinho: foto no centro, órbitas finas e as áreas do Workspace em volta. */
function Capa() {
  return (
    <section className="lg-capa" aria-hidden="true">
      <svg className="lg-capa-arcos" viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice">
        <circle cx="600" cy="0" r="230" />
        <circle cx="600" cy="0" r="300" />
        <circle cx="0" cy="800" r="200" />
      </svg>
      <div className="lg-orbita">
        <span className="lg-o o1" />
        <span className="lg-o o2" />
        <span className="lg-o o3" />
        {AREAS.map((a, i) => {
          const ang = ((-90 + 22.5 + i * 45) * Math.PI) / 180;
          return (
            <span
              key={a.nome}
              className="lg-area"
              style={{ left: `${(50 + 37 * Math.cos(ang)).toFixed(3)}%`, top: `${(50 + 37 * Math.sin(ang)).toFixed(3)}%`, background: a.cor }}
            >
              <svg viewBox="0 0 24 24">
                <path d={a.d} />
              </svg>
            </span>
          );
        })}
        {[0, 90, 180, 270].map((g) => {
          const ang = ((g - 90) * Math.PI) / 180;
          return (
            <span
              key={g}
              className="lg-ponto"
              style={{ left: `${(50 + 49 * Math.cos(ang)).toFixed(3)}%`, top: `${(50 + 49 * Math.sin(ang)).toFixed(3)}%` }}
            />
          );
        })}
        <div className="lg-foto">
          <img src={foto.src} alt="" />
        </div>
      </div>
      <Brilho className="c1" />
      <Brilho className="c2" />
      <Brilho className="c3" />
    </section>
  );
}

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
    if (!password) return;
    setBusy(true);
    setError("");
    const r = await fetch("/api/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setBusy(false);
    if (r.ok) window.location.href = next;
    else setError((await r.json().catch(() => ({}))).error || "Não foi possível entrar.");
  }

  return (
    <>
      <div className="lg-tela">
        <Capa />

        <main className="lg-lado">
          <Ramo className="r1" />
          <Brilho className="b1" />
          <Brilho className="b2" />

          <div className="lg-centro">
            <Marca className="lg-marca-ic" />
            <h1 className="lg-marca">
              Sielskis <em>Workspace</em>
            </h1>
            <div className="lg-enfeite" aria-hidden="true">
              <span />
              <Brilho className="mini" />
              <span />
            </div>

            {hasPassword && (
              <form onSubmit={submit} className="lg-form">
                <label className="lg-campo">
                  <span>Senha</span>
                  <div className={`lg-input${error ? " tem-erro" : ""}`}>
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="lg-ic">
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
                <button className="lg-btn" disabled={busy} type="submit">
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
              <a className="lg-btn-sec" href={`/api/auth/google?next=${encodeURIComponent(next)}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true" className="lg-g">
                  <path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3Z" />
                  <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22Z" />
                  <path fill="#FBBC05" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2L6.4 14Z" />
                  <path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.7 9.4 6 12 6Z" />
                </svg>
                Entrar com Google
              </a>
            )}

            {!google && !hasPassword && <p className="lg-sub">Nenhuma forma de login configurada. Veja o guia de instalação.</p>}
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
