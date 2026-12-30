import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {
  Artifact,
  ArtifactPatch,
  KvMap,
  NewArtifactInput,
  SaveVersionInput,
  Version,
  VersionWithCode,
} from "../types";
import { conferirBase, versaoDe } from "./conflito";
import { countTags, matches } from "./filter";
import type { ListQuery, Store } from "./types";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

const ARTIFACT_COLS =
  "id,title,description,tags,kind,current_version_id,version_count,created_at,updated_at";
const VERSION_COLS = "id,artifact_id,number,message,source,size,created_at";

function toArtifact(r: Row): Artifact {
  return {
    id: r.id,
    title: r.title,
    description: r.description ?? "",
    tags: r.tags ?? [],
    kind: r.kind,
    currentVersionId: r.current_version_id,
    versionCount: r.version_count,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

function toVersion(r: Row): Version {
  return {
    id: r.id,
    artifactId: r.artifact_id,
    number: r.number,
    message: r.message ?? "",
    source: r.source,
    size: r.size,
    createdAt: r.created_at,
  };
}

const ASSET_BUCKET = "assets";
const KV_PAGE = 1000;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(`Supabase: ${res.error.message}`);
  return res.data;
}

/** Postgres no Supabase, acessado só pelo servidor com a service role key. */
export class SupabaseStore implements Store {
  readonly name = "supabase" as const;
  private db: SupabaseClient;

  constructor(url: string, serviceKey: string) {
    this.db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  }

  async listArtifacts(query?: ListQuery) {
    // Biblioteca pessoal: dá para filtrar no servidor da aplicação, com busca sem acentos.
    const rows = check(await this.db.from("artifacts").select(ARTIFACT_COLS).order("updated_at", { ascending: false }));
    return (rows as Row[]).map(toArtifact).filter((a) => matches(a, query));
  }

  async listTags() {
    return countTags(await this.listArtifacts());
  }

  async getArtifact(id: string) {
    if (!UUID_RE.test(id)) return null;
    const row = check(await this.db.from("artifacts").select(ARTIFACT_COLS).eq("id", id).maybeSingle());
    return row ? toArtifact(row as Row) : null;
  }

  async createArtifact(input: NewArtifactInput) {
    const row = check(
      await this.db
        .from("artifacts")
        .insert({ title: input.title, description: input.description || "", tags: input.tags || [], kind: input.kind })
        .select("id")
        .single(),
    ) as Row;
    const version = await this.saveVersion(row.id, { code: input.code, message: "Importado", source: "import" });
    const artifact = await this.getArtifact(row.id);
    if (!artifact || !version) throw new Error("Falha ao criar o artefato");
    return { artifact, version };
  }

  async updateArtifact(id: string, patch: ArtifactPatch) {
    if (!UUID_RE.test(id)) return null;
    const upd: Row = { updated_at: new Date().toISOString() };
    if (patch.title !== undefined) upd.title = patch.title;
    if (patch.description !== undefined) upd.description = patch.description;
    if (patch.tags !== undefined) upd.tags = patch.tags;
    if (patch.kind !== undefined) upd.kind = patch.kind;
    const row = check(await this.db.from("artifacts").update(upd).eq("id", id).select(ARTIFACT_COLS).maybeSingle());
    return row ? toArtifact(row as Row) : null;
  }

  async deleteArtifact(id: string) {
    if (!UUID_RE.test(id)) return false;
    const rows = check(await this.db.from("artifacts").delete().eq("id", id).select("id")) as Row[];
    return rows.length > 0;
  }

  async listVersions(artifactId: string) {
    if (!UUID_RE.test(artifactId)) return [];
    const rows = check(
      await this.db
        .from("artifact_versions")
        .select(VERSION_COLS)
        .eq("artifact_id", artifactId)
        .order("number", { ascending: false }),
    );
    return (rows as Row[]).map(toVersion);
  }

  async getVersion(artifactId: string, versionId: string): Promise<VersionWithCode | null> {
    if (!UUID_RE.test(artifactId) || !UUID_RE.test(versionId)) return null;
    const row = check(
      await this.db
        .from("artifact_versions")
        .select(`${VERSION_COLS},code`)
        .eq("artifact_id", artifactId)
        .eq("id", versionId)
        .maybeSingle(),
    ) as Row | null;
    return row ? { ...toVersion(row), code: row.code } : null;
  }

  async saveVersion(artifactId: string, input: SaveVersionInput) {
    if (!UUID_RE.test(artifactId)) return null;
    if (input.base !== undefined) {
      // Banco de reserva: aqui a conferência é feita antes de salvar, não dentro do banco como no D1.
      const a = await this.getArtifact(artifactId);
      if (!a) return null;
      conferirBase(input.base, a.versionCount);
    }
    const row = check(
      await this.db.rpc("save_artifact_version", {
        p_artifact_id: artifactId,
        p_code: input.code,
        p_message: (input.message || "").slice(0, 500),
        p_source: input.source || "manual",
      }),
    ) as Row | null;
    return row && row.id ? toVersion(row) : null;
  }

  /** O Supabase devolve no máximo 1000 linhas por pedido: busca em páginas, em ordem de chave. */
  private async kvRows(artifactId: string, cols: string, since?: string): Promise<Row[]> {
    const out: Row[] = [];
    for (let from = 0; ; from += KV_PAGE) {
      let q = this.db.from("artifact_kv").select(cols).eq("artifact_id", artifactId);
      if (since) q = q.gt("updated_at", since);
      const rows = check(await q.order("key").range(from, from + KV_PAGE - 1)) as unknown as Row[];
      out.push(...rows);
      if (rows.length < KV_PAGE) return out;
    }
  }

  async getKv(artifactId: string): Promise<KvMap> {
    if (!UUID_RE.test(artifactId)) return {};
    const out: KvMap = {};
    for (const r of await this.kvRows(artifactId, "key,value")) out[r.key] = r.value;
    return out;
  }

  async getKvChangedSince(artifactId: string, since: string) {
    if (!UUID_RE.test(artifactId)) return { keys: [], changed: {} };
    const [keys, rows] = await Promise.all([
      this.kvRows(artifactId, "key"),
      this.kvRows(artifactId, "key,value", since),
    ]);
    const changed: KvMap = {};
    for (const r of rows) changed[r.key] = r.value;
    return { keys: keys.map((r) => r.key as string), changed };
  }

  async setKvSe(artifactId: string, key: string, value: { _v: string }, se: string[]) {
    if (!UUID_RE.test(artifactId)) return false;
    const linha = { value, updated_at: new Date().toISOString() };
    const nova = await this.db.from("artifact_kv").upsert({ artifact_id: artifactId, key, ...linha }, { onConflict: "artifact_id,key", ignoreDuplicates: true }).select("key");
    check(nova);
    if (nova.data?.length) return true;
    // Uma alteração por versão aceita: a conferência e a gravação ficam no mesmo comando do banco.
    for (const v of new Set([...se, versaoDe(value)])) {
      const q = this.db.from("artifact_kv").update(linha).eq("artifact_id", artifactId).eq("key", key);
      const r = await (v ? q.eq("value->>_v", v) : q.is("value->>_v", null)).select("key");
      check(r);
      if (r.data?.length) return true;
    }
    return false;
  }

  async setKv(artifactId: string, key: string, value: unknown) {
    if (!UUID_RE.test(artifactId)) return;
    if (value === null || value === undefined) {
      check(await this.db.from("artifact_kv").delete().eq("artifact_id", artifactId).eq("key", key));
    } else {
      check(
        await this.db
          .from("artifact_kv")
          .upsert({ artifact_id: artifactId, key, value, updated_at: new Date().toISOString() }),
      );
    }
  }

  async getSetting(key: string): Promise<string | null> {
    const row = check(await this.db.from("app_settings").select("value").eq("key", key).maybeSingle()) as Row | null;
    return row ? String(row.value) : null;
  }

  async setSetting(key: string, value: string | null) {
    if (value === null) {
      check(await this.db.from("app_settings").delete().eq("key", key));
      return;
    }
    check(await this.db.from("app_settings").upsert({ key, value, updated_at: new Date().toISOString() }));
  }

  async listSettingKeys(prefix: string): Promise<string[]> {
    const like = prefix.replace(/[\\%_]/g, "\\$&") + "%";
    const rows = (check(await this.db.from("app_settings").select("key").like("key", like).limit(1000)) || []) as Row[];
    return rows.map((r) => String(r.key));
  }

  async deleteSettings(keys: string[]) {
    if (keys.length) check(await this.db.from("app_settings").delete().in("key", keys));
  }

  private bucketReady: Promise<void> | null = null;

  /** Bucket privado "assets" no Supabase Storage; criado na primeira vez. */
  private ensureBucket() {
    if (!this.bucketReady) {
      this.bucketReady = (async () => {
        const { data } = await this.db.storage.getBucket(ASSET_BUCKET);
        if (data) return;
        const r = await this.db.storage.createBucket(ASSET_BUCKET, { public: false });
        if (r.error && !/already exists/i.test(r.error.message)) throw new Error(`Supabase: ${r.error.message}`);
      })().catch((e) => {
        this.bucketReady = null;
        throw e;
      });
    }
    return this.bucketReady;
  }

  async putAsset(id: string, data: Uint8Array, contentType: string) {
    await this.ensureBucket();
    const r = await this.db.storage.from(ASSET_BUCKET).upload(id, data, { contentType, upsert: false });
    if (r.error) throw new Error(`Supabase: ${r.error.message}`);
  }

  async deleteAsset(id: string) {
    const r = await this.db.storage.from(ASSET_BUCKET).remove([id]);
    if (r.error) throw new Error(`Supabase: ${r.error.message}`);
  }

  async getAsset(id: string) {
    const r = await this.db.storage.from(ASSET_BUCKET).download(id);
    if (r.error || !r.data) return null;
    return { data: new Uint8Array(await r.data.arrayBuffer()), contentType: r.data.type || "application/octet-stream" };
  }
}
