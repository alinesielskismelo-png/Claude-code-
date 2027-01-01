import type { KvMap } from "../types";

/** O que o app do AS PDF guarda no computador: os dados do leitor, o código dele e os arquivos. */
export interface Meta {
  /** Hora a pedir na próxima leitura do site; null obriga a ler tudo. */
  desde: string | null;
  /** Última vez em que este computador e o site ficaram iguais (ms). */
  emDia?: number;
  codigo?: { versao: string; html: string };
}

export interface Aparelho {
  abrir(): Promise<{ kv: KvMap; meta: Meta; temDados: boolean }>;
  /** Grava junto: ou entra tudo, ou nada. null apaga a chave. */
  mudar(kv: Record<string, unknown>, meta?: Partial<Meta>): Promise<void>;
  guardarMeta(meta: Partial<Meta>): Promise<void>;
  arquivos(): Promise<Set<string>>;
  lerArquivo(id: string): Promise<Blob | null>;
  /** subir: também entra na lista do que ainda vai para o site. */
  porArquivo(id: string, dados: Blob, subir?: boolean): Promise<void>;
  tirarArquivo(id: string): Promise<void>;
  aSubir(): Promise<string[]>;
  subiu(id: string): Promise<void>;
}

const BANCO = "as-pdf-app";
const LOJAS = ["kv", "meta", "arq", "subir"] as const;
type Loja = (typeof LOJAS)[number];

export function noNavegador(): Aparelho {
  let aberto: Promise<IDBDatabase> | null = null;
  const banco = () =>
    (aberto ??= new Promise<IDBDatabase>((ok, erro) => {
      const r = indexedDB.open(BANCO, 1);
      r.onupgradeneeded = () => { for (const l of LOJAS) r.result.createObjectStore(l, l === "subir" ? { autoIncrement: true } : undefined); };
      r.onsuccess = () => {
        // O Chrome pode fechar o banco sozinho (disco cheio, limpeza): a próxima operação abre de novo.
        r.result.onclose = () => { aberto = null; };
        r.result.onversionchange = () => { r.result.close(); aberto = null; };
        ok(r.result);
      };
      r.onerror = () => erro(r.error);
    }).catch((e) => { aberto = null; throw e; }));

  async function em<T>(lojas: Loja[], modo: IDBTransactionMode, f: (t: IDBTransaction) => IDBRequest<T> | void): Promise<T | undefined> {
    const db = await banco();
    return new Promise((ok, erro) => {
      const t = db.transaction(lojas, modo, { durability: modo === "readwrite" ? "strict" : "default" });
      const r = f(t);
      t.oncomplete = () => ok(r ? r.result : undefined);
      t.onerror = t.onabort = () => erro(t.error ?? new Error("o navegador não deixou guardar"));
    });
  }
  const porMeta = (t: IDBTransaction, meta: Partial<Meta>) => { for (const [k, v] of Object.entries(meta)) t.objectStore("meta").put(v, k); };

  return {
    async abrir() {
      const db = await banco();
      const t = db.transaction(["kv", "meta"], "readonly");
      const par = async (l: "kv" | "meta") => {
        const s = t.objectStore(l), ks = s.getAllKeys(), vs = s.getAll();
        await new Promise<void>((ok, erro) => { vs.onsuccess = () => ok(); vs.onerror = () => erro(vs.error); });
        return Object.fromEntries(ks.result.map((k, i) => [String(k), vs.result[i]]));
      };
      const [kv, meta] = await Promise.all([par("kv"), par("meta")]);
      return { kv: kv as KvMap, meta: { desde: null, ...meta } as Meta, temDados: meta.emDia !== undefined && !!meta.codigo };
    },
    async mudar(kv, meta) {
      await em(["kv", "meta"], "readwrite", (t) => {
        const s = t.objectStore("kv");
        for (const [k, v] of Object.entries(kv)) { if (v === null || v === undefined) s.delete(k); else s.put(v, k); }
        if (meta) porMeta(t, meta);
      });
    },
    async guardarMeta(meta) { await em(["meta"], "readwrite", (t) => porMeta(t, meta)); },
    async arquivos() { return new Set(((await em(["arq"], "readonly", (t) => t.objectStore("arq").getAllKeys())) ?? []).map(String)); },
    async lerArquivo(id) { return ((await em(["arq"], "readonly", (t) => t.objectStore("arq").get(id))) as Blob | undefined) ?? null; },
    async porArquivo(id, dados, subir) {
      await em(subir ? ["arq", "subir"] : ["arq"], "readwrite", (t) => { t.objectStore("arq").put(dados, id); if (subir) t.objectStore("subir").put(id); });
    },
    async tirarArquivo(id) { await em(["arq", "subir"], "readwrite", (t) => { t.objectStore("arq").delete(id); tirarDaFila(t, id); }); },
    async aSubir() { return ((await em(["subir"], "readonly", (t) => t.objectStore("subir").getAll())) ?? []) as string[]; },
    async subiu(id) { await em(["subir"], "readwrite", (t) => tirarDaFila(t, id)); },
  };
}

function tirarDaFila(t: IDBTransaction, id: string) {
  const c = t.objectStore("subir").openCursor();
  c.onsuccess = () => { if (!c.result) return; if (c.result.value === id) c.result.delete(); c.result.continue(); };
}
