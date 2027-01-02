"use client";

import { useEffect, useState } from "react";

/**
 * Tamanho de tudo no app do AS PDF: 110% de fábrica, de 100% a 150%. O zoom do Chrome é do site inteiro (mexer nele aqui
 * mudaria as abas do site, e o contrário também), então o app desconta o do Chrome e aplica o seu.
 */
export const TAMANHOS = [100, 110, 125, 150];
export const PADRAO = 110;
const GUARDADO = "as-pdf-tamanho";
/** Os degraus de zoom do Chrome. */
const DEGRAUS = [0.5, 0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3];

/** Zoom que o Chrome está aplicando à janela, ou null se a medida não bate com nenhum degrau (ferramentas abertas ao lado). */
export function zoomDoChrome(fora: number, dentro: number): number | null {
  if (!fora || !dentro) return null;
  const r = fora / dentro;
  const d = DEGRAUS.reduce((a, b) => (Math.abs(b - r) < Math.abs(a - r) ? b : a));
  return Math.abs(d - r) / d < 0.025 ? d : null;
}

/** passo: 1 aumenta, -1 diminui, 0 volta ao padrão. */
export function outroTamanho(atual: number, passo: number): number {
  if (!passo) return PADRAO;
  return TAMANHOS[Math.max(0, Math.min(TAMANHOS.length - 1, TAMANHOS.indexOf(atual) + Math.sign(passo)))];
}

function lido(): number {
  try {
    const n = Number(localStorage.getItem(GUARDADO));
    return TAMANHOS.includes(n) ? n : PADRAO;
  } catch {
    return PADRAO;
  }
}

/** Liga o tamanho à página inteira: --f e --fs (app.css) e data-alt, a altura que a tela da senha tem na medida do app. */
export function useTamanho(): number {
  const [tamanho, setTamanho] = useState(PADRAO);

  useEffect(() => {
    let t = lido();
    let chrome = zoomDoChrome(outerWidth, innerWidth) ?? 1;
    const raiz = document.documentElement;
    const por = () => {
      const f = t / 100 / chrome;
      raiz.style.setProperty("--f", String(Number(f.toFixed(4))));
      // A tela da senha precisa caber inteira: numa janela baixa ela cresce menos que o resto.
      const fs = Math.min(f, Math.max(0.8, innerHeight / 546));
      raiz.style.setProperty("--fs", String(Number(fs.toFixed(4))));
      const alt = innerHeight / fs - 40; // a faixa do rodapé
      raiz.dataset.alt = alt <= 520 ? "mini" : alt <= 760 ? "baixa" : "";
      setTamanho(t);
    };
    const guardar = (n: number) => {
      t = n;
      try {
        localStorage.setItem(GUARDADO, String(n));
      } catch {}
      por();
    };
    const mediu = () => {
      const z = zoomDoChrome(outerWidth, innerWidth) ?? chrome;
      const antes = chrome;
      chrome = z;
      // Mexeu no zoom pelo menu do Chrome com o app na frente: vale como um passo aqui. Numa aba do site, só desconta.
      if (z !== antes && document.hasFocus()) guardar(outroTamanho(t, z - antes));
      else por();
    };
    const tecla = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
      const p = e.key === "=" || e.key === "+" ? 1 : e.key === "-" ? -1 : e.key === "0" ? 0 : null;
      if (p === null) return;
      e.preventDefault();
      guardar(outroTamanho(t, p));
    };
    const pedido = (e: Event) => guardar((e as CustomEvent<number>).detail);
    const passou = (e: Event) => guardar(outroTamanho(t, (e as CustomEvent<number>).detail));
    por();
    addEventListener("resize", mediu);
    addEventListener("keydown", tecla);
    addEventListener("as-pdf:tamanho", pedido);
    addEventListener("as-pdf:passo", passou);
    return () => {
      removeEventListener("resize", mediu);
      removeEventListener("keydown", tecla);
      removeEventListener("as-pdf:tamanho", pedido);
      removeEventListener("as-pdf:passo", passou);
    };
  }, []);

  return tamanho;
}

export const mudarTamanho = (t: number) => void dispatchEvent(new CustomEvent("as-pdf:tamanho", { detail: t }));
export const passoDeTamanho = (p: number) => void dispatchEvent(new CustomEvent("as-pdf:passo", { detail: p }));
