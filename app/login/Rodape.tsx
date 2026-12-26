"use client";

import Script from "next/script";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import certificado from "./certificado.jpg";
import Ceu from "./Ceu";
import Contato from "./Contato";
import Marca from "./Marca";
import { PONTOS } from "./ceu";

/* Registros do Sielskis Workspace no Copyrighted (conteúdo e site). */
const CONTEUDO = "VZeOLSXvhHefvMkR";
const SITE = "Q6gRm2FPjH9tH4bc";
const LINK_CONTEUDO = `https://app.copyrighted.com/work/${CONTEUDO}/`;
const EMAIL = "alinesielskismelo@gmail.com";
const grupos = (n: string) => n.match(/.{1,4}/g)!.join(" ");

const P = {
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8c.8-3.4 3.6-5.5 7-5.5s6.2 2.1 7 5.5",
  mail: "M3.5 6h17v12.5h-17zM4.5 7.5l7.5 6 7.5-6",
  key: "M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9.5h-13z",
  info: "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 11v5.2M12 7.8v.1",
  chat: "M4.5 5.5h15v10.5h-9l-4.5 3.5V16h-1.5z",
  shield: "M12 3 4.5 6v5.5c0 4.6 3.2 8 7.5 9.5 4.3-1.5 7.5-4.9 7.5-9.5V6L12 3Zm-3 9 2 2 4-4",
  cert: "M4.1 4h15.8c.9 0 1.6.7 1.6 1.6v10.3c0 .9-.7 1.6-1.6 1.6H4.1c-.9 0-1.6-.7-1.6-1.6V5.6C2.5 4.7 3.2 4 4.1 4ZM6.5 8.5h7M6.5 11.5h4.5M16.6 14.9a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6ZM15.3 14.6l-.7 4.4 2-1.1 2 1.1-.7-4.4",
  expandir: "M14 4h6v6M10 20H4v-6M20 4l-6.5 6.5M4 20l6.5-6.5",
  chev: "m9 6 6 6-6 6",
  ext: "M8 16 16 8M9.5 8H16v6.5",
  x: "M6 6l12 12M18 6 6 18",
  zoom: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM20 20l-4.8-4.8M10.5 8v5M8 10.5h5",
  spark: "M12 3v3m0 12v3M3 12h3m12 0h3M6 6l2 2m8 8 2 2M6 18l2-2m8-8 2-2M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
};
const Ic = ({ d, className = "lr-i" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <path d={d} />
  </svg>
);

function Linha({ ic, t, sub, fim, onClick, href, num }: { ic: string; t: string; sub: string; fim?: string; onClick?: () => void; href?: string; num?: boolean }) {
  const corpo = (
    <>
      <span className="lr-ic">
        <Ic d={ic} />
      </span>
      <span className="lr-tx">
        <b>{t}</b>
        <small className={num ? "lr-num" : undefined}>{sub}</small>
      </span>
      {fim && (
        <span className="lr-ch">
          <Ic d={fim} />
        </span>
      )}
    </>
  );
  if (href)
    return (
      <a className="lr-li a" href={href} target="_blank" rel="noopener noreferrer">
        {corpo}
      </a>
    );
  if (onClick)
    return (
      <button type="button" className="lr-li a" onClick={onClick}>
        {corpo}
      </button>
    );
  return <div className="lr-li">{corpo}</div>;
}

type Janela = "" | "cert" | "sobre" | "fale";

const SECOES: { cor: string; ic: string; t: string; txt: React.ReactNode; links?: boolean }[] = [
  {
    cor: "#FDE3EF",
    ic: P.user,
    t: "Idealização e criação",
    txt: (
      <>
        Idealizado e criado por <b>Aline Sielskis</b>, estudante de Direito com certificação profissional em UX Design e formação em
        andamento em Engenharia de APIs e Dados. O projeto nasce do encontro entre o Direito e o gosto pela tecnologia.
      </>
    ),
  },
  {
    cor: "#E7F0FB",
    ic: P.spark,
    t: "Desenvolvimento",
    txt: (
      <>
        Construído com apoio de inteligência artificial, principalmente o <b>Claude</b>, da Anthropic, sob direção, curadoria e decisões
        da proprietária.
      </>
    ),
  },
  {
    cor: "#E3F4F3",
    ic: P.shield,
    t: "Registro e autenticidade",
    txt: (
      <>
        Registrado no Copyrighted sob os nºs <b>{CONTEUDO}</b> (conteúdo) e <b>{SITE}</b> (site). A proteção decorre da Lei nº 9.610/1998
        (Direitos Autorais) e da Lei nº 9.609/1998 (Programa de Computador).
      </>
    ),
    links: true,
  },
  {
    cor: "#FDE6E3",
    ic: P.key,
    t: "Uso",
    txt: <>Espaço de uso pessoal e restrito da proprietária. Não é aberto ao público nem a cadastro de terceiros.</>,
  },
  {
    cor: "#EDE7FB",
    ic: P.shield,
    t: "Segurança",
    txt: (
      <>
        Entrada somente com senha, com limite de tentativas, sessão protegida por assinatura criptográfica e conexão segura (HTTPS).
        Tentativas de acesso indevido podem ser apuradas nos termos da Lei nº 12.737/2012.
      </>
    ),
  },
];

const Fechar = ({ onClick }: { onClick: () => void }) => (
  <button type="button" className="lp-fechar" onClick={onClick} aria-label="Fechar">
    <Ic d={P.x} />
  </button>
);

export default function Rodape() {
  const ano = new Date().getFullYear();
  const [aberta, setAberta] = useState<Janela>("");
  const colInfo = useRef<HTMLDivElement>(null);
  const colReg = useRef<HTMLDivElement>(null);
  const popCert = useRef<HTMLDivElement>(null);
  const popSobre = useRef<HTMLDivElement>(null);
  const corpoSobre = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<React.CSSProperties>({ visibility: "hidden" });
  const [maxSobre, setMaxSobre] = useState<number | undefined>(undefined);

  const fechar = useCallback(() => setAberta(""), []);

  /* Certificado: abre a partir do canto da coluna Registro (direita e base alinhadas a ela).
     Sobre o site: abre logo acima da coluna Informações, alinhado à esquerda dela. */
  const posicionar = useCallback(() => {
    const mg = innerWidth < 600 ? 12 : 24;
    if (aberta === "cert" && popCert.current && colReg.current) {
      const a = colReg.current.getBoundingClientRect();
      const p = popCert.current.getBoundingClientRect();
      const left = Math.max(mg, Math.min(a.right, innerWidth - mg) - p.width);
      const top = Math.max(mg, Math.min(a.bottom, innerHeight - mg) - p.height);
      setPos({ left, top });
    }
    if (aberta === "sobre" && popSobre.current && colInfo.current && corpoSobre.current) {
      const a = colInfo.current.getBoundingClientRect();
      const p = popSobre.current.getBoundingClientRect();
      const cabeca = p.height - corpoSobre.current.getBoundingClientRect().height;
      const espaco = a.top - 14 - mg;
      const cabe = espaco - cabeca >= 260;
      const max = Math.min(430, (cabe ? espaco : innerHeight - 2 * mg) - cabeca);
      setMaxSobre(max);
      const h = cabeca + Math.min(max, corpoSobre.current.scrollHeight);
      const left = Math.max(mg, Math.min(a.left, innerWidth - mg - p.width));
      const top = cabe ? a.top - 14 - h : Math.max(mg, (innerHeight - h) / 2);
      setPos({ left, top });
    }
  }, [aberta]);

  useLayoutEffect(() => {
    setPos({ visibility: "hidden" });
    setMaxSobre(undefined);
    if (aberta === "cert" || aberta === "sobre") requestAnimationFrame(posicionar);
  }, [aberta, posicionar]);

  useEffect(() => {
    if (!aberta) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && fechar();
    window.addEventListener("keydown", esc);
    window.addEventListener("resize", posicionar);
    document.documentElement.classList.add("lp-trava");
    return () => {
      window.removeEventListener("keydown", esc);
      window.removeEventListener("resize", posicionar);
      document.documentElement.classList.remove("lp-trava");
    };
  }, [aberta, fechar, posicionar]);

  return (
    <>
      {aberta && <button type="button" className="lp-veu" aria-label="Fechar" onClick={fechar} />}

      {aberta === "cert" && (
        <div ref={popCert} className="lp lp-cert" style={pos} role="dialog" aria-label="Certificado de Registro e Autenticidade">
          <div className="lp-topo">
            <div>
              <small>Registro nº {grupos(CONTEUDO)}</small>
              <h2>Certificado de Registro e Autenticidade</h2>
            </div>
            <Fechar onClick={fechar} />
          </div>
          <div className="lp-img">
            <img
              src={certificado.src}
              width={certificado.width}
              height={certificado.height}
              alt={`Certificado de Registro e Autenticidade do Sielskis Workspace, registro nº ${CONTEUDO}`}
              onLoad={posicionar}
            />
          </div>
          <div className="lp-pe">
            <span>O certificado oficial está no Copyrighted.</span>
            <span className="lp-lks">
              <a className="lp-bt o ic" href={certificado.src} target="_blank" rel="noopener noreferrer" title="Tamanho real" aria-label="Tamanho real">
                <Ic d={P.zoom} />
              </a>
              <a className="lp-bt n" href={LINK_CONTEUDO} target="_blank" rel="noopener noreferrer">
                Conferir registro oficial <Ic d={P.ext} />
              </a>
            </span>
          </div>
        </div>
      )}

      {aberta === "sobre" && (
        <div ref={popSobre} className="lp lp-sobre" style={pos} role="dialog" aria-label="Sobre o site">
          <div className="lp-topo">
            <div>
              <small>Sobre o site</small>
              <h2>
                Sielskis <em>Workspace</em>
              </h2>
            </div>
            <Fechar onClick={fechar} />
          </div>
          <div ref={corpoSobre} className="lp-corpo" style={maxSobre ? { maxHeight: maxSobre } : undefined}>
            {SECOES.map((s) => (
              <div className="lp-sec" key={s.t}>
                <span className="lp-bo" style={{ background: s.cor }}>
                  <Ic d={s.ic} />
                </span>
                <div>
                  <h3>{s.t}</h3>
                  <p>{s.txt}</p>
                  {s.links && (
                    <span className="lp-sec-lks">
                      <button type="button" onClick={() => setAberta("cert")}>
                        Ver certificado
                      </button>
                      <a href={LINK_CONTEUDO} target="_blank" rel="noopener noreferrer">
                        Conferir no Copyrighted <Ic d={P.ext} />
                      </a>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Contato aberto={aberta === "fale"} fechar={fechar} />

      <footer className="lr" id="rodape">
        <Ceu tipo="rodape" className="lr-ceu" />
        <div className="lr-faixa">
          <span className="lr-alca" />
        </div>
        <div className="lr-in">
          <div className="lr-topo">
            <div className="lr-wm">
              <Marca claro />
              <p>
                Sielskis <em>Workspace</em>
              </p>
            </div>
            <div className="lr-fio" aria-hidden="true">
              <i />
              {PONTOS.map((c) => (
                <b key={c} style={{ background: c }} />
              ))}
            </div>
          </div>

          <div className="lr-grade">
            <div className="lr-col">
              <span className="lr-rot">Proprietária</span>
              <div className="lr-lista">
                <Linha ic={P.user} t="Aline Sielskis" sub="Idealização e criação" />
                <a className="lr-li a" href={`mailto:${EMAIL}`}>
                  <span className="lr-ic">
                    <Ic d={P.mail} />
                  </span>
                  <span className="lr-tx">
                    <b>{EMAIL}</b>
                    <small>Contato</small>
                  </span>
                </a>
                <Linha ic={P.key} t="Uso pessoal e restrito" sub="Acesso exclusivo da proprietária" />
              </div>
            </div>

            <div className="lr-col" ref={colInfo}>
              <span className="lr-rot">Informações</span>
              <div className="lr-lista">
                <Linha ic={P.info} t="Sobre o site" sub="Criação, registro, uso e segurança" fim={P.chev} onClick={() => setAberta("sobre")} />
                <Linha ic={P.chat} t="Fale comigo" sub="Mensagem direta para a proprietária" fim={P.chev} onClick={() => setAberta("fale")} />
                <Linha ic={P.shield} t="Registro oficial" sub="Conferir no Copyrighted" fim={P.ext} href={LINK_CONTEUDO} />
              </div>
            </div>

            <div className="lr-col" ref={colReg}>
              <span className="lr-rot">Registro</span>
              <div className="lr-lista">
                <Linha ic={P.cert} t="Registro do conteúdo" sub={grupos(CONTEUDO)} num />
                <Linha ic={P.cert} t="Registro do site" sub={grupos(SITE)} num />
                <Linha ic={P.expandir} t="Ver certificado" sub="Certificado de Registro e Autenticidade" fim={P.chev} onClick={() => setAberta("cert")} />
              </div>
            </div>
          </div>

          <div className="lr-base">
            <span className="lr-copy">
              <span>© {ano} Sielskis Workspace</span>
              <span className="lr-sep">·</span>
              <span>Todos os direitos reservados</span>
            </span>
            <span className="lr-selo">
              <span>Site registrado</span>
              <span className="lr-placa">
                {/* Selo oficial do Copyrighted (código fornecido pelo serviço, sem alteração). */}
                <a
                  className="copyrighted-badge"
                  title="Copyrighted.com Registered &amp; Protected"
                  target="_blank"
                  href="https://app.copyrighted.com/website/Q6gRm2FPjH9tH4bc/"
                >
                  <img
                    alt="Copyrighted.com Registered &amp; Protected"
                    {...{ border: "0" }}
                    width="125"
                    height="25"
                    srcSet="https://static.copyrighted.com/badges/125x25/01_1_2x.png 2x"
                    src="https://static.copyrighted.com/badges/125x25/01_1.png"
                  />
                </a>
              </span>
            </span>
          </div>
        </div>
        <Script src="https://static.copyrighted.com/badges/helper.js" strategy="afterInteractive" />
      </footer>
    </>
  );
}
