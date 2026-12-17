"use client";

import { useEffect, useRef, useState } from "react";
import { LIMITE, MOTIVO_TEXTO, verificar } from "@/lib/contatoFiltro";

/** Janela "Fale comigo": regras, advertência legal e mensagem de até 500 caracteres. */
export default function Contato({ aberto, fechar }: { aberto: boolean; fechar: () => void }) {
  const [nome, setNome] = useState("");
  const [contato, setContato] = useState("");
  const [msg, setMsg] = useState("");
  const [aceite, setAceite] = useState(false);
  const [site, setSite] = useState("");
  const [estado, setEstado] = useState<"" | "enviando" | "ok">("");
  const [erro, setErro] = useState("");
  const t0 = useRef(0);

  useEffect(() => {
    if (aberto) t0.current = Date.now();
  }, [aberto]);

  const motivos = [...new Set([...verificar(msg), ...verificar(nome), ...verificar(contato, { permitirEmail: true })])];
  const pode = nome.trim().length >= 2 && msg.trim().length >= 10 && msg.length <= LIMITE && aceite && !motivos.length && estado !== "enviando";

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!pode) return;
    setEstado("enviando");
    setErro("");
    const r = await fetch("/api/contato", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ nome, contato, mensagem: msg, aceite, site, t: t0.current }),
    }).catch(() => null);
    if (r?.ok) {
      setEstado("ok");
      setNome("");
      setContato("");
      setMsg("");
      setAceite(false);
      return;
    }
    setEstado("");
    setErro((r && (await r.json().catch(() => ({}))).error) || "Não foi possível enviar agora. Tente mais tarde.");
  }

  return (
    <section className={`ct${aberto ? " aberto" : ""}`} aria-hidden={!aberto} role="dialog" aria-label="Fale comigo">
      <header className="ct-topo">
        <div>
          <p className="ct-eyebrow">Contato com a proprietária</p>
          <h2>
            Fale <em>comigo</em>
          </h2>
        </div>
        <button className="rd-fechar" onClick={fechar} aria-label="Fechar">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </header>

      <div className="ct-rolagem">
        {estado === "ok" ? (
          <div className="ct-ok">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="m8 12.5 2.8 2.8L16.5 9.5" />
            </svg>
            <h3>Mensagem enviada</h3>
            <p>Ela chegou direto para a proprietária. Se você deixou um contato, a resposta vem por ele.</p>
            <button className="ct-sec" onClick={() => setEstado("")}>
              Escrever outra
            </button>
          </div>
        ) : (
          <>
            <div className="ct-regras">
              <h3>Regras deste canal</h3>
              <ul>
                <li>Reservado a comunicações pertinentes, respeitosas e cordiais.</li>
                <li>Não são aceitos palavrões, ofensas, assédio, conteúdo sexual, ameaças, discriminação, golpes ou links.</li>
                <li>Mensagens fora dessas regras são barradas automaticamente e não chegam à proprietária.</li>
                <li>Até 3 mensagens por hora. Deixe um contato se quiser resposta.</li>
              </ul>
            </div>

            <div className="ct-aviso" role="note">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3 2.5 20h19L12 3Zm0 6v5m0 3v.1" />
              </svg>
              <p>
                <b>Advertência.</b> O endereço IP, a data e a hora de cada envio, inclusive dos barrados, ficam registrados. Quem
                usar este canal para ofender, assediar, ameaçar ou discriminar responde civil e criminalmente, sob pena dos crimes
                contra a honra (arts. 138 a 140 do Código Penal), ameaça (art. 147), perseguição (art. 147-A), violência
                psicológica contra a mulher (art. 147-B) e dos crimes de discriminação e preconceito (Lei nº 7.716/1989). Conteúdo
                misógino na internet é investigado pela Polícia Federal (Lei nº 13.642/2018).
              </p>
            </div>

            <form className="ct-form" onSubmit={enviar}>
              <div className="ct-linha">
                <label>
                  <span>Seu nome</span>
                  <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={80} autoComplete="name" />
                </label>
                <label>
                  <span>
                    Contato para resposta <i>(opcional)</i>
                  </span>
                  <input
                    value={contato}
                    onChange={(e) => setContato(e.target.value)}
                    maxLength={120}
                    placeholder="E-mail ou telefone"
                    autoComplete="email"
                  />
                </label>
              </div>
              <label className="ct-oculto" aria-hidden="true">
                Site
                <input tabIndex={-1} value={site} onChange={(e) => setSite(e.target.value)} autoComplete="off" />
              </label>
              <label className="ct-msg">
                <span>Mensagem</span>
                <textarea
                  value={msg}
                  onChange={(e) => setMsg(e.target.value.slice(0, LIMITE))}
                  maxLength={LIMITE}
                  placeholder={`Escreva aqui, em até ${LIMITE} caracteres, o seu contato com a proprietária.`}
                />
                <small className={msg.length > LIMITE - 50 ? "quase" : ""}>
                  {msg.length}/{LIMITE}
                </small>
              </label>

              {motivos.length > 0 && (
                <p className="ct-barrado" role="alert">
                  Não é possível enviar: o texto contém {motivos.map((m) => MOTIVO_TEXTO[m]).join(", ")}.
                </p>
              )}
              {erro && (
                <p className="ct-barrado" role="alert">
                  {erro}
                </p>
              )}

              <label className="ct-aceite">
                <input type="checkbox" checked={aceite} onChange={(e) => setAceite(e.target.checked)} />
                <span>Li as regras e a advertência e concordo com elas.</span>
              </label>

              <button className="ct-btn" disabled={!pode}>
                {estado === "enviando" ? "Enviando…" : "Enviar mensagem"}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 12 20 4l-4 16-4-7-8-1Z" />
                </svg>
              </button>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
