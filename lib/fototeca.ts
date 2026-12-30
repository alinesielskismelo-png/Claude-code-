import type { KvMap } from "./types.ts";
import { ASSET_ID_RE } from "./assets.ts";

/** O que sai da Fototeca do Painel para o leitor de PDF: o mínimo para escolher uma foto. */
export interface FotoDaFototeca {
  id: string;
  url: string;
  legenda: string;
  /** Só quando foi ela que pôs a data; a do envio fica escondida, como na Fototeca. */
  data: string;
  fav: boolean;
  pastas: string[];
}

const FOTOS = "db:fotos/";
const PASTAS = "db:ftpastas/";
const OCULTAS = "db:painel/ocultas";
/** Pedaços dos dados do Painel que esta porta lê. Nada além deles. */
export const PREFIXOS = [FOTOS, PASTAS, OCULTAS];

type Doc = Record<string, unknown>;
const doc = (v: unknown): Doc | null => (v && typeof v === "object" && !Array.isArray(v) ? (v as Doc) : null);
const texto = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Aba Fototeca guardada no Arquivo do Painel: a porta também fica fechada. */
export function estaGuardada(kv: KvMap): boolean {
  const abas = doc(kv[OCULTAS])?.abas;
  return Array.isArray(abas) && (abas.includes("fototeca") || abas.includes("pessoal"));
}

/** Fotos da mais nova para a mais antiga, na mesma ordem da Fototeca. */
export function fotosDoPainel(kv: KvMap): FotoDaFototeca[] {
  const nomes = new Map<string, string>();
  const fotos: { f: FotoDaFototeca; quando: string }[] = [];
  for (const [k, v] of Object.entries(kv)) {
    const d = doc(v);
    if (d && k.startsWith(PASTAS)) nomes.set(k.slice(PASTAS.length), texto(d.nome, 80));
  }
  for (const [k, v] of Object.entries(kv)) {
    const d = doc(v);
    if (!d || !k.startsWith(FOTOS) || typeof d.assetId !== "string" || !ASSET_ID_RE.test(d.assetId)) continue;
    const criada = typeof d.criada === "number" && Number.isFinite(d.criada) ? d.criada : 0;
    const pastas = [d.pasta, ...(Array.isArray(d.outrasPastas) ? d.outrasPastas : [])].map((p) => nomes.get(String(p)) || "").filter(Boolean);
    fotos.push({
      quando: texto(d.data, 10) || (criada > 0 && criada < 8.64e15 ? new Date(criada).toISOString().slice(0, 10) : ""),
      f: {
        id: k.slice(FOTOS.length),
        url: `/_blob/${d.assetId}`,
        legenda: texto(d.legenda, 200),
        data: d.dataSua ? texto(d.data, 10) : "",
        fav: d.fav === true,
        pastas: [...new Set(pastas)],
      },
    });
  }
  return fotos.sort((a, b) => b.quando.localeCompare(a.quando)).map((x) => x.f);
}
