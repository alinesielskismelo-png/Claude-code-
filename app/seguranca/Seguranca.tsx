"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import Digitos from "../login/Digitos";
import Marca from "../login/Marca";
import Acessos from "./Acessos";
import CodigoApp from "./CodigoApp";
import Google from "./Google";
import { PONTOS } from "../login/ceu";

type Situacao = { ativo: boolean; legivel: boolean; desde: string | null; reservas: number; senha: boolean; emergencia: boolean };
type Novo = { chave: string; uri: string; qr: string };
type Tela = "inicio" | "senha" | "qr" | "reservas" | "gerar" | "desligar";

const ETAPAS = ["Confirmar a senha", "Ler o QR code", "Guardar os códigos"];

async function pedir(corpo?: Record<string, unknown>) {
  const r = await fetch("/api/2fa", corpo && { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(corpo) });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) window.location.href = "/login?next=/seguranca";
  if (!r.ok) throw new Error(j.error || "Não foi possível agora. Tente de novo.");
  return j;
}

export default function Seguranca() {
  const [sit, setSit] = useState<Situacao | null>(null);
  const [tela, setTela] = useState<Tela>("inicio");
  const [ativando, setAtivando] = useState(false);
  const [senha, setSenha] = useState("");
  const [codigo, setCodigo] = useState("");
  const [novo, setNovo] = useState<Novo | null>(null);
  const [reservas, setReservas] = useState<string[]>([]);
  const [guardei, setGuardei] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [busy, setBusy] = useState(false);

  const carregar = useCallback(() => pedir().then(setSit).catch((e) => setErro(e.message)), []);
  useEffect(() => {
    carregar();
  }, [carregar]);

  function ir(t: Tela) {
    setTela(t);
    setErro("");
    setAviso("");
    setCodigo("");
    setSenha("");
  }

  async function fazer(acao: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setErro("");
    setAviso("");
    try {
      await acao();
    } catch (e) {
      setCodigo("");
      setErro((e as Error).message);
    }
    setBusy(false);
  }

  const comecar = () =>
    fazer(async () => {
      const j = await pedir({ acao: "iniciar", senha });
      setNovo(j);
      setAtivando(true);
      ir("qr");
    });
  const confirmar = (v: string) =>
    fazer(async () => {
      const j = await pedir({ acao: "confirmar", codigo: v });
      setNovo(null);
      setReservas(j.reservas);
      setGuardei(false);
      ir("reservas");
      carregar();
    });
  const comCodigo = (acao: "novas-reservas" | "desligar", v: string) =>
    fazer(async () => {
      const j = await pedir({ acao, codigo: v });
      if (acao === "novas-reservas") {
        setReservas(j.reservas);
        setGuardei(false);
        setAtivando(false);
        ir("reservas");
      } else ir("inicio");
      await carregar();
    });
  const esquecer = () =>
    fazer(async () => {
      await pedir({ acao: "esquecer-aparelhos" });
      setAviso("Pronto. Todos os aparelhos vão pedir o código na próxima entrada.");
    });
  const copiar = (texto: string, ok: string) =>
    navigator.clipboard.writeText(texto).then(
      () => setAviso(ok),
      () => setErro("O navegador não deixou copiar. Selecione o texto e copie."),
    );

  function baixar() {
    const texto = `Sielskis Workspace: códigos de reserva\r\nCada código serve uma única vez, no lugar do código do aplicativo.\r\n\r\n${reservas.join("\r\n")}\r\n`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([texto], { type: "text/plain;charset=utf-8" }));
    a.download = "codigos-de-reserva-sielskis-workspace.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const etapa = tela === "senha" ? 0 : tela === "qr" ? 1 : tela === "reservas" && ativando ? 2 : -1;

  return (
    <>
      <header className="sg-topo">
        <div className="sg-larg">
          <Link href="/" className="sg-marca">
            <span>
              <Marca />
            </span>
            <b>
              Sielskis <em>Workspace</em>
            </b>
          </Link>
          <Link href="/" className="sg-voltar">
            Voltar ao site
          </Link>
        </div>
      </header>

      <main className="sg-larg sg-meio">
        <h1>Segurança da entrada</h1>
        <div className="lt-fio" aria-hidden="true">
          {PONTOS.map((c) => (
            <i key={c} style={{ background: c }} />
          ))}
        </div>

        <section className="sg-card" aria-busy={busy}>
          {etapa >= 0 && (
            <ol className="sg-etapas">
              {ETAPAS.map((t, i) => (
                <li key={t} className={i < etapa ? "feita" : i === etapa ? "agora" : ""} aria-current={i === etapa ? "step" : undefined}>
                  <i>{i < etapa ? "✓" : i + 1}</i>
                  <span>{t}</span>
                </li>
              ))}
            </ol>
          )}

          {!sit && !erro && <p className="sg-txt">Carregando…</p>}

          {sit && tela === "inicio" && !sit.ativo && (
            <>
              <div className="sg-cab">
                <h2>Google Authenticator</h2>
                <span className="sg-chip">Desligado</span>
              </div>
              <p className="sg-txt">
                Além da senha, o site passa a pedir um código de 6 dígitos que só aparece no seu celular e muda a cada 30 segundos. Quem descobrir a
                senha continua do lado de fora.
              </p>
              <p className="sg-txt">Antes de começar, instale o Google Authenticator no celular.</p>
              <div className="sg-acoes">
                <button type="button" className="lt-btn" onClick={() => ir("senha")}>
                  Ativar
                </button>
              </div>
            </>
          )}

          {sit && tela === "inicio" && sit.ativo && (
            <>
              <div className="sg-cab">
                <h2>Google Authenticator</h2>
                <span className="sg-chip on">Ativo</span>
              </div>
              {sit.legivel ? (
                <p className="sg-txt">
                  A entrada pede a senha e o código do aplicativo
                  {sit.desde && <> desde {new Date(sit.desde).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" })}</>}.
                </p>
              ) : (
                <p className="sg-txt">
                  A senha do site mudou, então a ligação com o aplicativo precisa ser refeita. Desative usando um código de reserva e ative de novo.
                </p>
              )}
              <ul className="sg-lista">
                <li>
                  <div>
                    <b>Códigos de reserva</b>
                    <span>{sit.reservas === 1 ? "Resta 1 código" : `Restam ${sit.reservas} códigos`} para entrar sem o celular.</span>
                  </div>
                  <button type="button" className="sg-btn" onClick={() => ir("gerar")}>
                    Gerar novos
                  </button>
                </li>
                {sit.legivel && (
                  <li>
                    <div>
                      <b>Aparelhos confiáveis</b>
                      <span>Aparelhos que ficam 30 dias sem pedir o código.</span>
                    </div>
                    <button type="button" className="sg-btn" onClick={esquecer} disabled={busy}>
                      Esquecer todos
                    </button>
                  </li>
                )}
                <li>
                  <div>
                    <b>Desativar</b>
                    <span>A entrada volta a pedir só a senha.</span>
                  </div>
                  <button type="button" className="sg-btn" onClick={() => ir("desligar")}>
                    Desativar
                  </button>
                </li>
              </ul>
            </>
          )}

          {tela === "senha" && (
            <form
              className="sg-form"
              onSubmit={(e) => {
                e.preventDefault();
                comecar();
              }}
            >
              <h2>Confirme que é você</h2>
              {sit?.senha && (
                <>
                  <label className="lt-rot" htmlFor="sg-senha">
                    Senha do site
                  </label>
                  <div className={`lt-in${erro ? " erro" : ""}`}>
                    <input
                      id="sg-senha"
                      type="password"
                      autoFocus
                      autoComplete="current-password"
                      placeholder="Digite sua senha"
                      value={senha}
                      onChange={(e) => setSenha(e.target.value)}
                    />
                  </div>
                </>
              )}
              <div className="sg-acoes">
                <button type="submit" className="lt-btn" disabled={busy || (sit?.senha && !senha)}>
                  Continuar
                </button>
                <button type="button" className="sg-btn" onClick={() => ir("inicio")}>
                  Cancelar
                </button>
              </div>
            </form>
          )}

          {tela === "qr" && novo && (
            <div className="sg-qr">
              <div className="sg-qr-img" role="img" aria-label="QR code para o Google Authenticator" dangerouslySetInnerHTML={{ __html: novo.qr }} />
              <form
                className="sg-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  confirmar(codigo);
                }}
              >
                <h2>Leia o QR code com o aplicativo</h2>
                <p className="sg-txt">No Google Authenticator, toque no botão + e em “Ler código QR”. Depois, digite aqui o código que aparecer.</p>
                <label className="lt-rot" htmlFor="sg-codigo">
                  Código de 6 dígitos
                </label>
                <Digitos id="sg-codigo" valor={codigo} mudar={setCodigo} completo={confirmar} erro={Boolean(erro)} ocupado={busy} />
                <div className="sg-acoes">
                  <button type="submit" className="lt-btn" disabled={busy || codigo.length < 6}>
                    Confirmar
                  </button>
                  <button
                    type="button"
                    className="sg-btn"
                    onClick={() => {
                      setNovo(null);
                      ir("inicio");
                    }}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
              <details className="sg-mao">
                <summary>Está no celular ou não consegue ler o QR code?</summary>
                <p className="sg-txt">
                  <a href={novo.uri}>Abra direto no aplicativo</a> ou, no aplicativo, escolha “Inserir chave de configuração”, use o nome Sielskis
                  Workspace e cole esta chave:
                </p>
                <div className="sg-chave">
                  <code>{novo.chave.match(/.{1,4}/g)?.join(" ")}</code>
                  <button type="button" className="sg-btn" onClick={() => copiar(novo.chave, "Chave copiada.")}>
                    Copiar
                  </button>
                </div>
              </details>
            </div>
          )}

          {tela === "reservas" && (
            <div className="sg-form">
              <h2>{ativando ? "Ativado. Agora guarde os códigos de reserva" : "Seus novos códigos de reserva"}</h2>
              <p className="sg-txt">
                Se perder o celular, use um destes no lugar do código. Cada um serve uma vez, e eles não aparecem de novo depois que você sair desta tela.
              </p>
              <ul className="sg-cods">
                {reservas.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              <div className="sg-acoes">
                <button type="button" className="sg-btn" onClick={baixar}>
                  Baixar arquivo
                </button>
                <button type="button" className="sg-btn" onClick={() => copiar(reservas.join("\n"), "Códigos copiados.")}>
                  Copiar todos
                </button>
              </div>
              <label className="lt-conf">
                <input type="checkbox" checked={guardei} onChange={(e) => setGuardei(e.target.checked)} />
                <span>Guardei os códigos em um lugar seguro</span>
              </label>
              <div className="sg-acoes">
                <button
                  type="button"
                  className="lt-btn"
                  disabled={!guardei}
                  onClick={() => {
                    setReservas([]);
                    ir("inicio");
                  }}
                >
                  Concluir
                </button>
              </div>
            </div>
          )}

          {(tela === "gerar" || tela === "desligar") && (
            <CodigoOuReserva
              titulo={tela === "gerar" ? "Gerar novos códigos de reserva" : "Desativar o Google Authenticator"}
              texto={tela === "gerar" ? "Os códigos antigos deixam de valer." : "A entrada volta a pedir só a senha."}
              botao={tela === "gerar" ? "Gerar" : "Desativar"}
              soReserva={!sit?.legivel}
              semCodigo={Boolean(sit?.emergencia)}
              erro={Boolean(erro)}
              busy={busy}
              enviar={(v) => comCodigo(tela === "gerar" ? "novas-reservas" : "desligar", v)}
              cancelar={() => ir("inicio")}
            />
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

        {tela === "inicio" && (
          <>
            <CodigoApp />
            <Google />
            <Acessos />
          </>
        )}
      </main>
    </>
  );
}

function CodigoOuReserva({
  titulo,
  texto,
  botao,
  soReserva,
  semCodigo,
  erro,
  busy,
  enviar,
  cancelar,
}: {
  titulo: string;
  texto: string;
  botao: string;
  soReserva: boolean;
  semCodigo: boolean;
  erro: boolean;
  busy: boolean;
  enviar: (v: string) => void;
  cancelar: () => void;
}) {
  const [v, setV] = useState("");
  return (
    <form
      className="sg-form"
      onSubmit={(e) => {
        e.preventDefault();
        enviar(v);
        setV("");
      }}
    >
      <h2>{titulo}</h2>
      <p className="sg-txt">{texto}</p>
      {!semCodigo && (
        <>
          <label className="lt-rot" htmlFor="sg-conf">
            {soReserva ? "Código de reserva" : "Código do aplicativo ou de reserva"}
          </label>
          <div className={`lt-in${erro ? " erro" : ""}`}>
            <input id="sg-conf" autoFocus autoComplete="one-time-code" spellCheck={false} maxLength={14} value={v} onChange={(e) => setV(e.target.value.toUpperCase())} />
          </div>
        </>
      )}
      <div className="sg-acoes">
        <button type="submit" className="lt-btn" disabled={busy || (!semCodigo && v.replace(/[\s-]/g, "").length < 6)}>
          {botao}
        </button>
        <button type="button" className="sg-btn" onClick={cancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
