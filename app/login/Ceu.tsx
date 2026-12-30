"use client";

import { useEffect, useRef, useState } from "react";
import { type Caixa, ceuRodape, fundoTopo } from "./ceu";

/**
 * Fundo desenhado no tamanho real da área.
 * tipo "topo": faixa marinho com céu e órbita; tipo "rodape": céu discreto que desvia dos textos.
 */
export default function Ceu({ tipo, className }: { tipo: "topo" | "rodape"; className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState("");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let ultimo = "";
    const desenhar = () => {
      const r = el.getBoundingClientRect();
      const W = Math.round(r.width);
      const H = Math.round(r.height);
      if (!W || !H) return;
      let ev: Caixa[] = [];
      if (tipo === "rodape" && el.parentElement) {
        ev = [...el.parentElement.querySelectorAll(".lr-li, .lr-rot, .lr-wm, .lr-copy, .lr-selo, .lr-fio")].map((e) => {
          const q = e.getBoundingClientRect();
          return { l: q.left - r.left, r: q.right - r.left, t: q.top - r.top, b: q.bottom - r.top };
        });
      }
      const chave = `${W}x${H}:${ev.length}`;
      if (chave === ultimo) return;
      ultimo = chave;
      setSvg(tipo === "topo" ? fundoTopo(W, H) : ceuRodape(W, H, ev));
    };
    desenhar();
    document.fonts?.ready.then(() => {
      ultimo = "";
      desenhar();
    });
    const ro = new ResizeObserver(desenhar);
    ro.observe(el);
    return () => ro.disconnect();
  }, [tipo]);

  return <div ref={ref} className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />;
}
