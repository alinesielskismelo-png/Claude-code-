import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { ARQUIVO, excluirArquivo, umKv } from "@/lib/arquivos";
import { HttpError, assertSameOrigin, fail, readJson } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };
const MAX_VALUE_BYTES = 1024 * 1024;

/**
 * Dados que o artefato salvou (localStorage, window.storage, db).
 * Com ?since=<data ISO>, devolve só o que mudou depois dela e a lista de chaves atuais
 * ({partial: true}); o navegador junta isso à cópia que já guardou. Sem since, devolve tudo.
 * "at" é a hora do servidor antes da leitura: o navegador usa como próximo since.
 */
export async function GET(req: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const store = await getStore();
    const at = new Date().toISOString();
    const since = new URL(req.url).searchParams.get("since");
    let body: string;
    if (since && validSince(since) && store.getKvChangedSince) {
      const { keys, changed } = await store.getKvChangedSince(id, since);
      body = JSON.stringify({ partial: true, kv: changed, keys, at });
    } else {
      body = JSON.stringify({ kv: await store.getKv(id), at });
    }
    return new Response(body, { headers: { "content-type": "application/json", "cache-control": "no-store" } });
  } catch (e) {
    return fail(e);
  }
}

function validSince(s: string): boolean {
  const t = Date.parse(s);
  return /^\d{4}-\d\d-\d\dT/.test(s) && !Number.isNaN(t) && t <= Date.now() + 60_000;
}

type Entrada = { key: string; value: unknown; se?: string[] };
const texto = (v: unknown): v is string => typeof v === "string" && /^[a-z0-9]{0,64}$/.test(v);
/** Versões aceitas: até 40 textos curtos, e o valor traz a própria versão em `_v`. */
const seValido = (e: { value: unknown; se?: unknown }) =>
  Array.isArray(e.se) && e.se.length <= 40 && e.se.every(texto) && !!e.value && texto((e.value as { _v?: unknown })._v);

/**
 * {key, value}; value null apaga. Aceita também {entries: [{key, value, se?}, ...]}.
 * Com `se`, só grava se a versão atual for uma da lista; senão volta em `conflitos` com o valor que está aqui.
 * Chaves "arq:<id>" são escritas pelo site quando o leitor de PDF envia um arquivo; apagar a chave apaga o arquivo.
 */
export async function PUT(req: Request, { params }: Ctx) {
  try {
    assertSameOrigin(req);
    const { id } = await params;
    const body = await readJson(req);
    const store = await getStore();
    if (!(await store.getArtifact(id))) throw new HttpError(404, "Artefato não encontrado.");
    const entries = Array.isArray(body.entries) ? body.entries : [{ key: body.key, value: body.value }];
    for (const e of entries as { key: unknown; value: unknown }[]) {
      if (typeof e.key !== "string" || !e.key || e.key.length > 500) throw new HttpError(400, "Chave inválida.");
      if (e.key.startsWith(ARQUIVO) && e.value !== null) throw new HttpError(400, "Chave reservada.");
      if ((e as Entrada).se !== undefined && !seValido(e as Entrada)) throw new HttpError(400, "Versão inválida.");
      if (e.value !== null && JSON.stringify(e.value ?? null).length > MAX_VALUE_BYTES) {
        throw new HttpError(413, "Valor maior que 1 MB.");
      }
    }
    const conflitos: { key: string; value: unknown }[] = [];
    for (const e of entries as Entrada[]) {
      if (e.key.startsWith(ARQUIVO)) await excluirArquivo(store, id, e.key);
      else if (!e.se) await store.setKv(id, e.key, e.value ?? null);
      else if (!(await store.setKvSe(id, e.key, e.value as { _v: string }, e.se))) conflitos.push({ key: e.key, value: (await umKv(store, id, e.key)) ?? null });
    }
    // Hora do servidor depois da gravação: a fila do navegador usa para saber se outro aparelho mudou o mesmo item.
    return NextResponse.json({ ok: true, at: new Date().toISOString(), ...(conflitos.length && { conflitos }) });
  } catch (e) {
    return fail(e);
  }
}

/** Apaga todos os dados salvos do artefato. */
export async function DELETE(req: Request, { params }: Ctx) {
  try {
    assertSameOrigin(req);
    const { id } = await params;
    const store = await getStore();
    const kv = await store.getKv(id);
    for (const k of Object.keys(kv)) await store.setKv(id, k, null);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
