import type { KvMap } from "./types";

/** Resposta de GET /api/artifacts/<id>/kv. */
export interface KvResponse {
  kv: KvMap;
  at?: string;
  /** true: kv traz só o que mudou e keys lista todas as chaves que existem agora. */
  partial?: boolean;
  keys?: string[];
}

/** Margem para relógios diferentes entre servidores: pede um pouco antes da última leitura. */
export const SINCE_MARGIN_MS = 2 * 60 * 1000;

/** Junta a cópia guardada no navegador com a resposta do servidor. */
export function mergeKv(cached: KvMap | null, res: KvResponse): KvMap {
  if (!res.partial || !cached || !Array.isArray(res.keys)) return { ...(res.kv || {}) };
  const out: KvMap = {};
  for (const k of res.keys) {
    if (k in res.kv) out[k] = res.kv[k];
    else if (k in cached) out[k] = cached[k];
  }
  for (const k of Object.keys(res.kv)) out[k] = res.kv[k];
  return out;
}

/** Se alguma chave existe no servidor mas não está nem na cópia nem no que veio, a cópia não serve. */
export function kvIncomplete(cached: KvMap, res: KvResponse): boolean {
  if (!res.partial || !Array.isArray(res.keys)) return false;
  return res.keys.some((k) => !(k in res.kv) && !(k in cached));
}

/** Data a pedir no próximo ?since=. */
export function nextSince(at: string | undefined): string | null {
  const t = at ? Date.parse(at) : NaN;
  return Number.isNaN(t) ? null : new Date(t - SINCE_MARGIN_MS).toISOString();
}
