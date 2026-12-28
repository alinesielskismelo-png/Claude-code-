import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { D1 } from "./d1";
import type { Store } from "./types";

let cached: Store | null = null;

function d1(): D1 | null {
  try {
    return (getCloudflareContext().env as unknown as { BANCO?: D1 }).BANCO ?? null;
  } catch {
    return null; // fora do Cloudflare (Vercel, computador)
  }
}

function temSupabase(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

/** O banco antigo. Serve de origem para trazer o que ainda não veio para o D1. */
export async function supabaseStore(): Promise<Store | null> {
  if (!temSupabase()) return null;
  const { SupabaseStore } = await import("./supabase");
  return new SupabaseStore(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
}

/** Usa o banco D1 no Cloudflare; senão, o Supabase quando configurado; senão, arquivos em ./data. */
export async function getStore(): Promise<Store> {
  if (cached) return cached;
  const banco = d1();
  if (banco) {
    const { D1Store } = await import("./d1");
    cached = new D1Store(banco, async (id) => (await (await supabaseStore())?.getAsset(id)) ?? null);
  } else if (temSupabase()) {
    cached = (await supabaseStore())!;
  } else {
    const { LocalStore } = await import("./local");
    cached = new LocalStore(process.env.DATA_DIR || "data");
  }
  return cached;
}

export async function saveVersion(...args: Parameters<Store["saveVersion"]>) {
  return (await getStore()).saveVersion(...args);
}

export type { Store, ListQuery } from "./types";
