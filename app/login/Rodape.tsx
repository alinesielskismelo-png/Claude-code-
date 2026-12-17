"use client";

import { useEffect, useState } from "react";
import certificado from "./certificado.jpg";
import seloImg from "./selo.png";

// Como o registro aparece no canto do rodapé: miniatura do certificado ou selo.
const VARIANTE: "certificado" | "selo" = "certificado";

// Registro de autoria do site no Copyrighted.com (plano Basic), feito em 17/12/2026.
const REGISTRO = {
  servico: "Copyrighted.com",
  numero: "VZeOLSXvhHefvMkR",
  data: "17/12/2026",
  link: "https://app.copyrighted.com/work/VZeOLSXvhHefvMkR/",
  selo: "https://static.copyrighted.com/badges/125x25/01_1.png",
  selo2x: "https://static.copyrighted.com/badges/125x25/01_1_2x.png",
};
const EMAIL = "alinesielskismelo@gmail.com";

const Ic = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="rd-ic">
    <path d={d} />
  </svg>
);

const SECOES: { t: string; ic: string; txt: React.ReactNode }[] = [
  {
    t: "Idealização e autoria",
    ic: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8c.8-3.4 3.6-5.5 7-5.5s6.2 2.1 7 5.5",
    txt: (
      <>
        Idealizado e criado por <b>Aline Sielskis</b>, estudante de Direito com certificação profissional em
        UX Design e formação em andamento em Engenharia de APIs e Dados. O projeto nasce do encontro entre o
        Direito e o gosto pela tecnologia.
      </>
    ),
  },
  {
    t: "Desenvolvimento",
    ic: "M12 3v3m0 12v3M3 12h3m12 0h3M6 6l2 2m8 8 2 2M6 18l2-2m8-8 2-2M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
    txt: (
      <>
        Construído com apoio de inteligência artificial, principalmente o <b>Claude</b>, da Anthropic, sob
        direção, curadoria e decisões da autora.
      </>
    ),
  },
  {
    t: "Registro e direitos",
    ic: "M12 3 4.5 6v5.5c0 4.6 3.2 8 7.5 9.5 4.3-1.5 7.5-4.9 7.5-9.5V6L12 3Zm-3 9 2 2 4-4",
    txt: (
      <>
        Obra registrada com certificado de autenticidade no {REGISTRO.servico}, registro nº{" "}
        <b>{REGISTRO.numero}</b>, de {REGISTRO.data}. A autoria é protegida pela Lei nº 9.610/1998 (Direitos
        Autorais) e pela Lei nº 9.609/1998 (Software), que não dependem de registro para valer.
        <span className="rd-cert">
          <SeloOficial />
          <a href={REGISTRO.link} target="_blank" rel="noopener noreferrer">
            Ver certificado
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
        Entrada somente com senha, com limite de tentativas, sessão protegida por assinatura criptográfica e
        conexão segura (HTTPS). Tentativas de acesso indevido podem ser apuradas nos termos da Lei nº
        12.737/2012.
      </>
    ),
  },
];

function SeloOficial() {
  return (
    <a className="rd-oficial" href={REGISTRO.link} target="_blank" rel="noopener noreferrer" title="Ver certificado de registro">
      <img
        src={REGISTRO.selo}
        srcSet={`${REGISTRO.selo2x} 2x`}
        width={125}
        height={25}
        alt={`${REGISTRO.servico} Registered & Protected`}
      />
    </a>
  );
}

const Seta = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="rd-seta">
    <path d="M8 16 16 8M9.5 8H16v6.5" />
  </svg>
);

export default function Rodape({ info, setInfo }: { info: boolean; setInfo: (v: boolean) => void }) {
  const ano = new Date().getFullYear();
  const [cert, setCert] = useState(false);

  useEffect(() => {
    if (!cert) return;
    const fechar = (e: KeyboardEvent) => e.key === "Escape" && setCert(false);
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [cert]);

  return (
    <>
      {(info || cert) && (
        <button
          className="rd-veu"
          aria-label="Fechar"
          onClick={() => {
            setInfo(false);
            setCert(false);
          }}
        />
      )}

      <section id="rd-info" className={`rd-quadro${info ? " aberto" : ""}`} aria-hidden={!info} role="dialog" aria-label="Sobre o Sielskis Workspace">
        <div className="rd-quadro-topo">
          <div>
            <p className="rd-eyebrow">Informações do site</p>
            <h2>
              Sobre o Sielskis <em>Workspace</em>
            </h2>
          </div>
          <button className="rd-fechar" onClick={() => setInfo(false)} aria-label="Fechar">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <div className="rd-secoes">
          {SECOES.map((s) => (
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
        <p className="rd-contato">
          Contato com a proprietária: <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </p>
      </section>

      {VARIANTE === "certificado" && (
        <section className={`rd-certq${cert ? " aberto" : ""}`} aria-hidden={!cert} role="dialog" aria-label="Certificado de registro">
          <button className="rd-fechar claro" onClick={() => setCert(false)} aria-label="Fechar">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          <img src={certificado.src} width={1600} height={1131} alt={`Certificado de registro de autoria do Sielskis Workspace, nº ${REGISTRO.numero}`} />
          <div className="rd-certq-pe">
            <span>
              Apresentação do registro nº <b>{REGISTRO.numero}</b>. O certificado oficial fica no {REGISTRO.servico}.
            </span>
            <a href={REGISTRO.link} target="_blank" rel="noopener noreferrer">
              Conferir registro oficial <Seta />
            </a>
          </div>
        </section>
      )}

      <footer className="rd" id="rodape">
        <div className="rd-corpo">
          <div className="rd-col rd-marca">
            <p className="rd-logo">
              <svg viewBox="0 0 32 32" aria-hidden="true">
                <path d="M16 29.2C9.6 24.6 1.6 18.6 1.6 10.9 1.6 6.4 5 3 9.2 3c2.9 0 5.4 1.6 6.8 4 1.4-2.4 3.9-4 6.8-4 4.2 0 7.6 3.4 7.6 7.9 0 7.7-8 13.7-14.4 18.3z" fill="#FBF7EA" />
                <path d="M11.6 19.6 16 9.4l4.4 10.2M13.2 16h5.6" stroke="#16215E" strokeWidth="2.3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Sielskis <em>Workspace</em>
            </p>
            <dl className="rd-dona">
              <dt>Proprietária</dt>
              <dd>Aline Sielskis</dd>
            </dl>
            <a className="rd-email" href={`mailto:${EMAIL}`}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3.5" y="6" width="17" height="12.5" rx="2.5" />
                <path d="m4.5 7.5 7.5 6 7.5-6" />
              </svg>
              {EMAIL}
            </a>
          </div>

          <nav className="rd-col" aria-label="Informações">
            <h4>Informações</h4>
            <ul className="rd-links">
              <li>
                <button className={`rd-link${info ? " ativo" : ""}`} onClick={() => setInfo(!info)} aria-expanded={info} aria-controls="rd-info">
                  <span className="rd-i" aria-hidden="true">i</span>
                  Sobre o site
                </button>
              </li>
              <li>
                {VARIANTE === "certificado" ? (
                  <button className="rd-link" onClick={() => setCert(true)}>
                    <Ic d="M5 4.5h14v15H5zM8.5 9h7M8.5 12.5h7M8.5 16h4" />
                    Certificado de registro
                  </button>
                ) : (
                  <a className="rd-link" href={REGISTRO.link} target="_blank" rel="noopener noreferrer">
                    <Ic d="M5 4.5h14v15H5zM8.5 9h7M8.5 12.5h7M8.5 16h4" />
                    Certificado de registro
                  </a>
                )}
              </li>
              <li>
                <a className="rd-link" href={`mailto:${EMAIL}`}>
                  <Ic d="M4.5 6.5h15v10h-9l-4 3v-3h-2z" />
                  Falar com a proprietária
                </a>
              </li>
            </ul>
          </nav>

          <div className="rd-col rd-registro">
            <h4>Registro de autoria</h4>
            <div className="rd-reg">
              {VARIANTE === "certificado" ? (
                <button className="rd-mini" onClick={() => setCert(true)} title="Abrir certificado">
                  <img src={certificado.src} width={1600} height={1131} alt="Miniatura do certificado de registro" />
                </button>
              ) : (
                <a className="rd-selo" href={REGISTRO.link} target="_blank" rel="noopener noreferrer" title="Conferir registro oficial">
                  <img src={seloImg.src} width={240} height={240} alt="Selo de obra registrada" />
                </a>
              )}
              <div className="rd-reg-txt">
                <b>Obra registrada e protegida</b>
                <span className="rd-num">nº {REGISTRO.numero}</span>
                <a href={REGISTRO.link} target="_blank" rel="noopener noreferrer">
                  Conferir no {REGISTRO.servico} <Seta />
                </a>
              </div>
            </div>
          </div>
        </div>
        <div className="rd-base">
          <span>© {ano} Sielskis Workspace. Todos os direitos reservados.</span>
          <span>Uso pessoal e restrito · Lei nº 9.610/1998</span>
        </div>
      </footer>
    </>
  );
}
