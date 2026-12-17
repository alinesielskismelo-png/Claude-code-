"use client";

// Registro de autoria do site. Preencher quando o registro sair (Copyrighted.com, plano Basic).
const REGISTRO = {
  servico: "Copyrighted.com",
  numero: "", // ex.: "1234-5678-9012"
  link: "", // página pública do certificado
  selo: "", // endereço da imagem do selo, se o serviço der um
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
        Obra registrada com certificado de autenticidade no {REGISTRO.servico}
        {REGISTRO.numero ? <> (registro nº {REGISTRO.numero})</> : null}. A autoria é protegida pela Lei nº
        9.610/1998 (Direitos Autorais) e pela Lei nº 9.609/1998 (Software), que não dependem de registro para
        valer.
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

function Selo() {
  if (REGISTRO.selo) {
    const img = <img src={REGISTRO.selo} alt={`Registrado no ${REGISTRO.servico}`} className="rd-selo-img" />;
    return REGISTRO.link ? (
      <a href={REGISTRO.link} target="_blank" rel="noopener noreferrer">
        {img}
      </a>
    ) : (
      img
    );
  }
  return (
    <svg viewBox="0 0 48 48" className="rd-selo-svg" aria-hidden="true">
      <circle cx="24" cy="24" r="21" />
      <circle cx="24" cy="24" r="16.5" className="fino" />
      <path d="M17 24.5l4.5 4.5L31 19.5" className="check" />
    </svg>
  );
}

export default function Rodape({ info, setInfo }: { info: boolean; setInfo: (v: boolean) => void }) {
  const ano = new Date().getFullYear();
  const reg = (
    <>
      <span className="rd-reg-t">Registro de autoria</span>
      <span className="rd-reg-s">
        {REGISTRO.servico} · {REGISTRO.numero ? `nº ${REGISTRO.numero}` : "nº em emissão"}
      </span>
    </>
  );
  return (
    <>
      {info && <button className="rd-veu" aria-label="Fechar informações" onClick={() => setInfo(false)} />}
      <section id="rd-info" className={`rd-quadro${info ? " aberto" : ""}`} aria-hidden={!info}>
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

      <footer className="rd">
        <div className="rd-esq">
          <button
            className={`rd-info${info ? " ativo" : ""}`}
            onClick={() => setInfo(!info)}
            aria-expanded={info}
            aria-controls="rd-info"
            title="Informações do site"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 11v5.5M12 7.6v.1" />
            </svg>
          </button>
          <div className="rd-dona">
            <span className="rd-rot">Proprietária</span>
            <span className="rd-nome">Aline Sielskis</span>
          </div>
          <span className="rd-sep" aria-hidden="true" />
          <a className="rd-email" href={`mailto:${EMAIL}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3.5" y="6" width="17" height="12.5" rx="2.5" />
              <path d="m4.5 7.5 7.5 6 7.5-6" />
            </svg>
            {EMAIL}
          </a>
        </div>
        <div className="rd-dir">
          <span className="rd-copy">© {ano} Sielskis Workspace</span>
          <div className="rd-reg">
            <Selo />
            <div className="rd-reg-txt">{reg}</div>
          </div>
        </div>
      </footer>
    </>
  );
}
