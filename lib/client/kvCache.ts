import type { KvMap } from "../types";
import { kvIncomplete, mergeKv, nextSince, type KvResponse } from "../kvSync";

/**
 * Dados de cada artefato guardados no navegador (Cache Storage da plataforma).
 * A cada visita, o servidor manda só o que mudou desde a última leitura; fotos e textos antigos
 * não são baixados de novo. Sem cópia guardada (ou se algo não bate), baixa tudo, como antes.
 */
const CACHE = "sielskis-dados-v1";
const keyOf = (id: string) => `/__dados/${id}`;

interface Saved {
  since: string;
  kv: KvMap;
}

function available(): boolean {
  return typeof window !== "undefined" && "caches" in window && window.isSecureContext;
}

async function readSaved(id: string): Promise<Saved | null> {
  if (!available()) return null;
  try {
    const r = await (await caches.open(CACHE)).match(keyOf(id));
    if (!r) return null;
    const j = (await r.json()) as Saved;
    return j && typeof j.since === "string" && j.kv && typeof j.kv === "object" ? j : null;
  } catch {
    return null;
  }
}

async function writeSaved(id: string, saved: Saved): Promise<void> {
  if (!available()) return;
  try {
    await (await caches.open(CACHE)).put(keyOf(id), new Response(JSON.stringify(saved), { headers: { "content-type": "application/json" } }));
  } catch {
    /* sem espaço ou sem cache: na próxima visita baixa tudo */
  }
}

async function fetchKv(id: string, since?: string): Promise<KvResponse> {
  const q = since ? `?since=${encodeURIComponent(since)}` : "";
  const r = await fetch(`/api/artifacts/${id}/kv${q}`, { cache: "no-store" });
  if (!r.ok) throw new Error(`Erro ${r.status}`);
  return (await r.json()) as KvResponse;
}

/** Dados atuais do artefato, baixando só o que mudou quando possível. */
export async function loadKv(id: string): Promise<KvMap> {
  const saved = await readSaved(id);
  let res = await fetchKv(id, saved?.since);
  if (saved && kvIncomplete(saved.kv, res)) res = await fetchKv(id);
  const kv = mergeKv(saved?.kv ?? null, res);
  const since = nextSince(res.at);
  if (since) writeSaved(id, { since, kv });
  return kv;
}
