"use client";

import Ceu from "@/app/login/Ceu";
import { PONTOS } from "@/app/login/ceu";

/** Registro próprio do app no Copyrighted, separado dos registros do site (app/login/Rodape.tsx). */
const REGISTRO: string | null = null;
/** Sem o registro próprio, vale o do site, que inclui este endereço: o selo nunca aponta para um número que não existe. */
const SELO = REGISTRO ? `https://app.copyrighted.com/work/${REGISTRO}/` : "https://app.copyrighted.com/website/Q6gRm2FPjH9tH4bc/";

/** Rodapé da entrada do app: uma faixa fina, e o resto aparece ao rolar um pouco. */
export default function Rodape() {
  return (
    <footer className="lr ap-rodape">
      <Ceu tipo="rodape" className="lr-ceu" />
      <div className="lr-faixa" aria-hidden="true"><i className="lr-alca" /></div>
      <div className="lr-in">
        <div className="lr-topo">
          <div className="lr-wm"><Logo /></div>
          <div className="lr-fio" aria-hidden="true">
            <i />
            {PONTOS.map((c) => <b key={c} style={{ background: c }} />)}
          </div>
        </div>
        <div className="lr-base">
          <span className="lr-copy">
            <span>© {new Date().getFullYear()} AS PDF</span>
            <span className="lr-sep">·</span>
            <span>Todos os direitos reservados</span>
          </span>
          <span className="lr-selo">
            {REGISTRO ? <span>Registro <b>{REGISTRO}</b></span> : <span>Site registrado</span>}
            <span className="lr-placa">
              {/* Selo oficial do Copyrighted (imagem e link do serviço, sem alteração e sem o script deles). */}
              <a className="copyrighted-badge" title="Copyrighted.com Registered &amp; Protected" target="_blank" rel="noopener noreferrer" href={SELO}>
                <img alt="Copyrighted.com Registered &amp; Protected" width="125" height="25"
                  srcSet="https://static.copyrighted.com/badges/125x25/01_1_2x.png 2x" src="https://static.copyrighted.com/badges/125x25/01_1.png" />
              </a>
            </span>
          </span>
        </div>
      </div>
    </footer>
  );
}

/** A logo do AS PDF (artefatos/as-pdf/marca/rodada-10/logo13-1.svg). */
const Logo = () => (
  <svg viewBox="0 -5 604.0 113" role="img" aria-label="AS PDF">
    <g transform="translate(0 -4)"><path d="M60.00 17.00C66.00 6.00 77.00 0.00 88.00 0.00C107.00 0.00 120.00 14.50 120.00 33.00C120.00 66.00 88.00 90.00 60.00 111.00C32.00 90.00 0.00 66.00 0.00 33.00C0.00 14.50 13.00 0.00 32.00 0.00C43.00 0.00 54.00 6.00 60.00 17.00ZM29.50 31.50C27.01 31.50 25.00 33.51 25.00 36.00C25.00 38.49 27.01 40.50 29.50 40.50H90.50C92.99 40.50 95.00 38.49 95.00 36.00C95.00 33.51 92.99 31.50 90.50 31.50ZM29.50 50.00C27.01 50.00 25.00 52.01 25.00 54.50C25.00 56.99 27.01 59.00 29.50 59.00H90.50C92.99 59.00 95.00 56.99 95.00 54.50C95.00 52.01 92.99 50.00 90.50 50.00ZM45.50 68.50C43.01 68.50 41.00 70.51 41.00 73.00C41.00 75.49 43.01 77.50 45.50 77.50H74.50C76.99 77.50 79.00 75.49 79.00 73.00C79.00 70.51 76.99 68.50 74.50 68.50Z" fill="#EEE6DB" fillRule="nonzero"/><path d="M29.50 50.00H90.50C92.99 50.00 95.00 52.01 95.00 54.50C95.00 56.99 92.99 59.00 90.50 59.00H29.50C27.01 59.00 25.00 56.99 25.00 54.50C25.00 52.01 27.01 50.00 29.50 50.00Z" fill="#D6246E" fillRule="nonzero"/></g><path d="M142.00 100.00 183.07 0.00H208.70L233.62 61.44Q231.75 66.22 231.75 71.61Q231.75 76.36 233.21 80.65L233.14 80.73L233.49 81.45Q236.09 88.35 242.55 94.01Q244.19 95.46 246.05 96.80V100.00H225.14L215.42 74.63H175.05L165.18 100.00ZM181.87 56.77H208.72L195.41 21.90Z" fill="#EEE6DB" fillRule="nonzero"/><path d="M281.84 101.43Q281.42 101.43 281.01 101.42V101.42C281.00 101.42 280.99 101.42 280.98 101.42Q269.33 101.27 258.06 96.94Q255.89 96.11 253.82 95.16C247.35 91.65 242.36 86.89 239.61 81.39L249.88 68.28Q258.78 75.86 266.68 79.23Q274.57 82.60 283.46 82.60Q289.53 82.60 293.88 81.23Q298.23 79.85 300.59 77.25Q302.95 74.65 302.95 71.19Q302.95 66.45 299.44 63.85Q295.92 61.25 287.55 59.84L266.83 56.25Q254.30 54.06 247.68 47.08Q241.06 40.11 241.06 29.18Q241.06 19.71 245.91 12.83Q250.75 5.95 259.75 2.27Q268.74 -1.40 281.07 -1.40Q292.12 -1.40 303.22 2.32Q314.33 6.05 322.64 12.71L310.77 29.24Q295.18 17.28 279.58 17.28Q274.21 17.28 270.27 18.55Q266.32 19.81 264.21 22.08Q262.10 24.35 262.10 27.49Q262.10 31.76 265.22 34.05Q268.33 36.34 275.39 37.58L295.01 40.82Q309.78 43.18 317.27 50.33Q324.76 57.48 324.76 69.08Q324.76 78.98 319.54 86.24Q314.33 93.50 304.68 97.46Q295.03 101.43 281.84 101.43Z" fill="#EEE6DB" fillRule="nonzero"/><path d="M340.76 100.00 362.04 0.00H407.43Q416.76 0.00 423.71 3.66Q430.66 7.33 434.58 13.79Q438.50 20.25 438.50 28.80Q438.50 38.37 433.51 46.15Q428.52 53.94 420.05 58.51Q411.57 63.08 401.05 63.08H370.32L362.51 100.00ZM374.34 44.61H400.67Q405.22 44.61 408.73 42.76Q412.24 40.91 414.25 37.74Q416.27 34.57 416.27 30.61Q416.27 25.29 412.84 22.20Q409.42 19.12 403.60 19.12H379.75Z" fill="#D6246E" fillRule="nonzero"/><path d="M420.00 100.00 428.61 59.50Q434.27 55.16 438.14 49.12Q444.00 39.98 444.00 28.80Q444.00 18.72 439.28 10.94Q439.16 10.74 439.04 10.54L441.28 0.00H474.67Q484.70 0.00 493.17 3.32Q501.65 6.64 507.94 12.68Q514.24 18.71 517.69 26.86Q521.14 35.00 521.14 44.62Q521.14 55.95 516.58 65.98Q512.03 76.00 504.07 83.64Q496.12 91.29 485.73 95.64Q475.33 100.00 463.57 100.00ZM445.91 80.27H465.24Q472.20 80.27 478.17 77.66Q484.14 75.05 488.70 70.36Q493.27 65.68 495.83 59.53Q498.39 53.38 498.39 46.33Q498.39 38.54 494.98 32.53Q491.58 26.53 485.68 23.13Q479.78 19.73 472.08 19.73H458.87Z" fill="#D6246E" fillRule="nonzero"/><path d="M506.14 100.00 509.02 86.49Q516.93 78.51 521.59 68.25Q526.64 57.14 526.64 44.62Q526.64 33.88 522.76 24.71Q522.56 24.25 522.36 23.80L527.43 0.00H603.98L599.82 19.33H545.05L540.42 40.92H576.81L572.91 59.63H536.52L527.90 100.00Z" fill="#D6246E" fillRule="nonzero"/>
  </svg>
);
