"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import LoginForm from "@/app/login/LoginForm";
import "@/app/login/login.css";
import { esvaziarFilas } from "@/lib/client/fila";

/** Avisos na janela. Vencida: um salvamento recebeu 401. Aberta: a sessão voltou e o que ficou esperando pode ser gravado. */
export const SESSAO_VENCIDA = "sessao-vencida";
export const SESSAO_ABERTA = "sessao-aberta";
export const CADEADO = "site-aberto";
export const SAIDA = "site-saida";
const RECARGA_MS = 30_000;
/** Pouco antes de a sessão vencer, envia o que ainda não foi salvo. */
const ANTES_MS = 20_000;

/**
 * Esta aba continua uma visita aberta? Vale se outra aba do site está aberta, se acabou de entrar com a senha
 * ou se a própria aba só recarregou. Aba fechada e aberta de novo não passa.
 */
export async function continuaAberto(): Promise<boolean> {
  if (/(^|; )art_entrou=1/.test(document.cookie)) {
    document.cookie = "art_entrou=; path=/; max-age=0";
    return true;
  }
  const abas = await navigator.locks?.query().catch(() => null);
  if (abas?.held?.some((l) => l.name === CADEADO)) return true;
  const marca = sessionStorage.getItem(SAIDA);
  if (marca === null) return false; // aba nova
  // O Chrome descarta abas paradas para poupar memória; e a conexão com o Google sai do site por alguns minutos.
  if ((document as Document & { wasDiscarded?: boolean }).wasDiscarded) return true;
  const prazo = new URLSearchParams(location.search).has("google") ? 10 * 60_000 : RECARGA_MS;
  return Date.now() - Number(marca) < prazo;
}

/**
 * Fecha o site quando a última aba é fechada e tranca a tela quando a sessão vence (1h30 depois da senha).
 * Trancada, a página continua viva por trás: cronômetros seguem e nada do que foi escrito se perde.
 * `expira` (ms) é null quando não há sessão, como na tela de entrada.
 */
export default function Guarda({ expira, children }: { expira: number | null; children: React.ReactNode }) {
  const caminho = usePathname();
  // O app do AS PDF (/as-pdf) cuida da própria sessão: sem internet ele abre só com o que está no computador.
  const ativa = expira !== null && caminho !== "/login" && caminho !== "/as-pdf";
  const [estado, setEstado] = useState<"conferindo" | "aberto" | "trancado">("conferindo");
  const ate = useRef(expira ?? 0);

  const conferir = useCallback(async () => {
    const r = await fetch("/api/sessao", { cache: "no-store" }).catch(() => null);
    const j = r?.ok ? await r.json().catch(() => null) : null;
    if (typeof j?.expira === "number") ate.current = j.expira; // pode ter sido renovada em outra aba
    const valida = r?.status !== 401 && Date.now() < ate.current;
    setEstado(valida ? "aberto" : "trancado");
    if (valida) window.dispatchEvent(new Event(SESSAO_ABERTA));
  }, []);

  useEffect(() => {
    if (!ativa) return;
    let fim = false;
    let soltar = () => {};
    continuaAberto().then(async (ok) => {
      if (fim) return;
      if (!ok) {
        await fetch("/api/logout", { method: "POST" }).catch(() => null);
        location.replace(`/login?next=${encodeURIComponent(location.pathname + location.search)}`);
        return;
      }
      sessionStorage.setItem(SAIDA, "0");
      navigator.locks?.request(CADEADO, { mode: "shared" }, () => new Promise<void>((r) => (fim ? r() : (soltar = r)))).catch(() => {});
      setEstado("aberto");
    });
    const saindo = () => sessionStorage.setItem(SAIDA, String(Date.now()));
    addEventListener("pagehide", saindo);
    return () => {
      fim = true;
      soltar();
      removeEventListener("pagehide", saindo);
    };
  }, [ativa]);

  useEffect(() => {
    if (!ativa || estado === "conferindo") return;
    // Conferir a hora de tempos em tempos funciona mesmo depois de o computador dormir.
    const t = setInterval(() => {
      if (estado !== "aberto") return;
      if (Date.now() >= ate.current) void conferir();
      else if (Date.now() >= ate.current - ANTES_MS) void esvaziarFilas();
    }, 5_000);
    const voltou = () => {
      if (document.visibilityState === "visible" && (estado === "trancado" || Date.now() >= ate.current)) conferir();
    };
    document.addEventListener("visibilitychange", voltou);
    window.addEventListener(SESSAO_VENCIDA, conferir);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", voltou);
      window.removeEventListener(SESSAO_VENCIDA, conferir);
    };
  }, [ativa, estado, conferir]);

  if (!ativa) return children;
  if (estado === "conferindo") return null;
  return (
    <>
      <div style={{ display: "contents" }} inert={estado === "trancado"}>
        {children}
      </div>
      {estado === "trancado" && (
        <div className="lg guarda" role="dialog" aria-modal="true" aria-label="Site fechado. Digite a senha para continuar.">
          <LoginForm google={false} password next="" pendente={false} initialError="" entrou={conferir} />
        </div>
      )}
    </>
  );
}
