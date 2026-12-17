"use client";

import { useEffect, useState } from "react";
import certificado from "./certificado.jpg";
import Contato from "./Contato";
import Marca from "./Marca";

// Certificado de registro e autenticidade do site no Copyrighted.com (plano Basic).
const REGISTRO = {
  servico: "Copyrighted.com",
  numero: "VZeOLSXvhHefvMkR",
  link: "https://app.copyrighted.com/work/VZeOLSXvhHefvMkR/",
};
const EMAIL = "alinesielskismelo@gmail.com";

const Ic = ({ d, className = "rd-ic" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <path d={d} />
  </svg>
);

const Seta = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="rd-seta">
    <path d="M8 16 16 8M9.5 8H16v6.5" />
  </svg>
);

function secoes(abrirCert: () => void): { t: string; ic: string; txt: React.ReactNode }[] {
  return [
    {
      t: "Idealização e criação",
      ic: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8c.8-3.4 3.6-5.5 7-5.5s6.2 2.1 7 5.5",
      txt: (
        <>
          Idealizado e criado por <b>Aline Sielskis</b>, estudante de Direito com certificação profissional em UX Design e
          formação em andamento em Engenharia de APIs e Dados. O projeto nasce do encontro entre o Direito e o gosto pela
          tecnologia.
        </>
      ),
    },
    {
      t: "Desenvolvimento",
      ic: "M12 3v3m0 12v3M3 12h3m12 0h3M6 6l2 2m8 8 2 2M6 18l2-2m8-8 2-2M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
      txt: (
        <>
          Construído com apoio de inteligência artificial, principalmente o <b>Claude</b>, da Anthropic, sob direção, curadoria e
          decisões da proprietária.
        </>
      ),
    },
    {
      t: "Registro e autenticidade",
      ic: "M12 3 4.5 6v5.5c0 4.6 3.2 8 7.5 9.5 4.3-1.5 7.5-4.9 7.5-9.5V6L12 3Zm-3 9 2 2 4-4",
      txt: (
        <>
          Certificado de registro e autenticidade nº <b>{REGISTRO.numero}</b>, emitido pelo {REGISTRO.servico}. Os direitos sobre o
          site são protegidos pela Lei nº 9.610/1998 (Direitos Autorais) e pela Lei nº 9.609/1998 (Software).
          <span className="rd-cert-links">
            <button onClick={abrirCert}>Ver certificado</button>
            <a href={REGISTRO.link} target="_blank" rel="noopener noreferrer">
              Conferir no {REGISTRO.servico} <Seta />
            </a>
          </span>
        </>
      ),
    },
    {
      t: "Uso",
      ic: "M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9.5h-13z",
      txt: <>Espaço de uso pessoal e restrito da proprietária. Não é aberto ao público nem a cadastro de terceiros.</>,
    },
    {
      t: "Segurança",
      ic: "M12 3 4.5 6v5.5c0 4.6 3.2 8 7.5 9.5 4.3-1.5 7.5-4.9 7.5-9.5V6L12 3Z",
      txt: (
        <>
          Entrada somente com senha, com limite de tentativas, sessão protegida por assinatura criptográfica e conexão segura
          (HTTPS). Tentativas de acesso indevido podem ser apuradas nos termos da Lei nº 12.737/2012.
        </>
      ),
    },
  ];
}

export default function Rodape({ info, setInfo }: { info: boolean; setInfo: (v: boolean) => void }) {
  const ano = new Date().getFullYear();
  const [cert, setCert] = useState(false);
  const [fale, setFale] = useState(false);
  const algum = info || cert || fale;

  const fecharTudo = () => {
    setInfo(false);
    setCert(false);
    setFale(false);
  };

  useEffect(() => {
    if (!cert && !fale) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCert(false);
        setFale(false);
      }
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [cert, fale]);

  return (
    <>
      {algum && <button className="rd-veu" aria-label="Fechar" onClick={fecharTudo} />}

      <section id="rd-info" className={`rd-quadro${info ? " aberto" : ""}`} aria-hidden={!info} role="dialog" aria-label="Sobre o site">
        <div className="rd-quadro-topo">
          <div>
            <p className="rd-eyebrow">Sobre o site</p>
            <h2>
              Sielskis <em>Workspace</em>
            </h2>
          </div>
          <button className="rd-fechar" onClick={() => setInfo(false)} aria-label="Fechar">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <div className="rd-secoes">
          {secoes(() => {
            setInfo(false);
            setCert(true);
          }).map((s) => (
            <div className="rd-secao" key={s.t}>
              <span className="rd-bolha">
                <Ic d={s.ic} />
              </span>
              <div>
                <h3>{s.t}</h3>
                <p>{s.txt}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={`rd-certq${cert ? " aberto" : ""}`} aria-hidden={!cert} role="dialog" aria-label="Certificado de registro e autenticidade">
        <button className="rd-fechar" onClick={() => setCert(false)} aria-label="Fechar">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <img src={certificado.src} width={1600} height={1131} alt={`Certificado de registro e autenticidade nº ${REGISTRO.numero}`} />
        <div className="rd-certq-pe">
          <span>
            Registro nº <b>{REGISTRO.numero}</b>. O certificado oficial pode ser conferido no {REGISTRO.servico}.
          </span>
          <a href={REGISTRO.link} target="_blank" rel="noopener noreferrer">
            Conferir registro oficial <Seta />
          </a>
        </div>
      </section>

      <Contato aberto={fale} fechar={() => setFale(false)} />

      <footer className="rd" id="rodape">
        <div className="rd-corpo">
          <div className="rd-marca">
            <p className="rd-logo">
              <Marca claro className="rd-logo-ic" />
              <span>
                Sielskis <em>Workspace</em>
              </span>
            </p>
            <p className="rd-dona">
              Proprietária <b>Aline Sielskis</b>
            </p>
            <a className="rd-email" href={`mailto:${EMAIL}`}>
              <Ic d="M3.5 6h17v12.5h-17zM4.5 7.5l7.5 6 7.5-6" className="rd-ic" />
              {EMAIL}
            </a>
          </div>

          <div className="rd-acoes">
            <button className={`rd-acao principal${info ? " ativo" : ""}`} onClick={() => setInfo(!info)} aria-expanded={info} aria-controls="rd-info">
              <span className="rd-i" aria-hidden="true">
                i
              </span>
              <span>
                <b>Sobre o site</b>
                <small>Criação, registro, uso e segurança</small>
              </span>
            </button>
            <button className="rd-acao" onClick={() => setFale(true)}>
              <Ic d="M4.5 5.5h15v10.5h-9l-4.5 3.5V16h-1.5z" className="rd-acao-ic" />
              <span>
                <b>Fale comigo</b>
                <small>Mensagem direto para a proprietária</small>
              </span>
            </button>
          </div>

          <div className="rd-reg">
            <div className="rd-reg-txt">
              <b>Certificado de registro e autenticidade</b>
              <span className="rd-num">nº {REGISTRO.numero}</span>
              <a href={REGISTRO.link} target="_blank" rel="noopener noreferrer">
                Conferir no {REGISTRO.servico} <Seta />
              </a>
            </div>
            <button className="rd-mini" onClick={() => setCert(true)} title="Abrir certificado">
              <img src={certificado.src} width={1600} height={1131} alt="Certificado de registro e autenticidade" />
            </button>
          </div>
        </div>
        <div className="rd-base">
          <span>© {ano} Sielskis Workspace. Todos os direitos reservados.</span>
          <span>Uso pessoal e restrito</span>
        </div>
      </footer>
    </>
  );
}
