import type {
  Artifact,
  ArtifactPatch,
  KvMap,
  NewArtifactInput,
  SaveVersionInput,
  Version,
  VersionWithCode,
} from "../types";
import { conferirBase } from "./conflito.ts";
import { countTags, matches } from "./filter.ts";
import type { ListQuery, Store } from "./types";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

/** O pedaço da API do D1 (Cloudflare) que o site usa. */
export interface D1Stmt {
  bind(...v: unknown[]): D1Stmt;
  all<T = Row>(): Promise<{ results: T[] }>;
  first<T = Row>(): Promise<T | null>;
  run(): Promise<{ meta?: { changes?: number } }>;
}
export interface D1 {
  prepare(sql: string): D1Stmt;
  batch(stmts: D1Stmt[]): Promise<{ results?: Row[] }[]>;
}

/** De onde buscar uma foto que ainda não foi copiada para o D1. */
export type AssetFallback = (id: string) => Promise<{ data: Uint8Array; contentType: string } | null>;

const TABELAS = [
  `create table if not exists artifacts (id text primary key, title text not null, description text not null default '',
    tags text not null default '[]', kind text not null, current_version_id text, version_count integer not null default 0,
    created_at text not null, updated_at text not null)`,
  `create table if not exists artifact_versions (id text primary key, artifact_id text not null, number integer not null,
    message text not null default '', source text not null, size integer not null, created_at text not null,
    unique (artifact_id, number))`,
  `create table if not exists artifact_kv (artifact_id text not null, key text not null, value text not null,
    updated_at text not null, primary key (artifact_id, key)) without rowid`,
  `create table if not exists app_settings (key text primary key, value text not null, updated_at text not null)`,
  `create table if not exists assets (id text primary key, content_type text not null, size integer not null, created_at text not null)`,
  // O D1 aceita até 2 MB por linha: código e fotos vão em pedaços, na ordem de n.
  `create table if not exists pedacos (dono text not null, n integer not null, dado text not null, primary key (dono, n))`,
];

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PEDACO_BYTES = 1_200_000; // múltiplo de 3: cada pedaço em base64 fica com 1,6 MB
const PEDACO_LETRAS = 450_000; // até 4 bytes por letra: no máximo 1,8 MB

function toArtifact(r: Row): Artifact {
  return {
    id: r.id,
    title: r.title,
    description: r.description ?? "",
    tags: JSON.parse(r.tags || "[]"),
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

/** Corta o texto sem separar os dois meios de um emoji. */
export function cortarTexto(s: string, max = PEDACO_LETRAS): string[] {
  const out: string[] = [];
  for (let i = 0; i < s.length; ) {
    let fim = Math.min(i + max, s.length);
    const c = s.charCodeAt(fim - 1);
    if (fim < s.length && c >= 0xd800 && c <= 0xdbff) fim--;
    out.push(s.slice(i, fim));
    i = fim;
  }
  return out.length ? out : [""];
}

/** Banco D1 do Cloudflare: não cobra tráfego e fica junto do site. */
export class D1Store implements Store {
  readonly name = "d1" as const;
  private db: D1;
  private fallback?: AssetFallback;
  private pronto: Promise<void> | null = null;

  constructor(db: D1, fallback?: AssetFallback) {
    this.db = db;
    this.fallback = fallback;
  }

  private tabelas() {
    if (!this.pronto) {
      this.pronto = this.db.batch(TABELAS.map((t) => this.db.prepare(t))).then(() => undefined, (e) => {
        this.pronto = null;
        throw e;
      });
    }
    return this.pronto;
  }

  private async q(sql: string, ...v: unknown[]): Promise<Row[]> {
    await this.tabelas();
    return (await this.db.prepare(sql).bind(...v).all()).results;
  }

  private async run(sql: string, ...v: unknown[]): Promise<number> {
    await this.tabelas();
    return (await this.db.prepare(sql).bind(...v).run()).meta?.changes ?? 0;
  }

  /** Lê um pedaço por vez: a resposta de uma consulta tem limite de tamanho. */
  private async juntar(dono: string): Promise<string[]> {
    const ns = await this.q("select n from pedacos where dono = ? order by n", dono);
    return Promise.all(
      ns.map(async (r) => String((await this.q("select dado from pedacos where dono = ? and n = ?", dono, r.n))[0].dado)),
    );
  }

  private async gravarPedacos(dono: string, partes: string[]) {
    await this.run("delete from pedacos where dono = ?", dono);
    for (let n = 0; n < partes.length; n++) await this.run("insert into pedacos (dono, n, dado) values (?, ?, ?)", dono, n, partes[n]);
  }

  async listArtifacts(query?: ListQuery) {
    return (await this.q("select * from artifacts order by updated_at desc")).map(toArtifact).filter((a) => matches(a, query));
  }

  async listTags() {
    return countTags(await this.listArtifacts());
  }

  async getArtifact(id: string) {
    if (!UUID_RE.test(id)) return null;
    const r = (await this.q("select * from artifacts where id = ?", id))[0];
    return r ? toArtifact(r) : null;
  }

  async createArtifact(input: NewArtifactInput) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await this.run(
      "insert into artifacts (id, title, description, tags, kind, created_at, updated_at) values (?, ?, ?, ?, ?, ?, ?)",
      id, input.title, input.description || "", JSON.stringify(input.tags || []), input.kind, now, now,
    );
    const version = await this.saveVersion(id, { code: input.code, message: "Importado", source: "import" });
    const artifact = await this.getArtifact(id);
    if (!artifact || !version) throw new Error("Falha ao criar o artefato");
    return { artifact, version };
  }

  async updateArtifact(id: string, patch: ArtifactPatch) {
    const a = await this.getArtifact(id);
    if (!a) return null;
    await this.run(
      "update artifacts set title = ?, description = ?, tags = ?, kind = ?, updated_at = ? where id = ?",
      patch.title ?? a.title, patch.description ?? a.description, JSON.stringify(patch.tags ?? a.tags), patch.kind ?? a.kind,
      new Date().toISOString(), id,
    );
    return this.getArtifact(id);
  }

  async deleteArtifact(id: string) {
    if (!(await this.getArtifact(id))) return false;
    await this.db.batch([
      this.db.prepare("delete from pedacos where dono in (select 'v:' || id from artifact_versions where artifact_id = ?)").bind(id),
      this.db.prepare("delete from artifact_versions where artifact_id = ?").bind(id),
      this.db.prepare("delete from artifact_kv where artifact_id = ?").bind(id),
      this.db.prepare("delete from artifacts where id = ?").bind(id),
    ]);
    return true;
  }

  async listVersions(artifactId: string) {
    return (await this.q("select * from artifact_versions where artifact_id = ? order by number desc", artifactId)).map(toVersion);
  }

  async getVersion(artifactId: string, versionId: string): Promise<VersionWithCode | null> {
    const r = (await this.q("select * from artifact_versions where artifact_id = ? and id = ?", artifactId, versionId))[0];
    return r ? { ...toVersion(r), code: (await this.juntar(`v:${versionId}`)).join("") } : null;
  }

  async saveVersion(artifactId: string, input: SaveVersionInput) {
    const antes = await this.getArtifact(artifactId);
    if (!antes) return null;
    const { base } = input;
    conferirBase(base, antes.versionCount);
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    // O código entra antes; a versão só passa a existir (e a valer) quando ele já está inteiro.
    await this.gravarPedacos(`v:${id}`, cortarTexto(input.code));
    await this.db.batch([
      this.db
        .prepare(
          `insert into artifact_versions (id, artifact_id, number, message, source, size, created_at)
           select ?, id, version_count + 1, ?, ?, ?, ? from artifacts where id = ? and version_count = coalesce(?, version_count)`,
        )
        .bind(id, (input.message || "").slice(0, 500), input.source || "manual", new TextEncoder().encode(input.code).length, now, artifactId, base ?? null),
      this.db
        .prepare("update artifacts set version_count = version_count + 1, current_version_id = ?, updated_at = ? where id = ? and exists (select 1 from artifact_versions where id = ?)")
        .bind(id, now, artifactId, id),
    ]);
    const r = (await this.q("select * from artifact_versions where id = ?", id))[0];
    if (r) return toVersion(r);
    // Outra versão entrou enquanto o código era gravado: a conferência acima vale dentro do próprio banco.
    await this.run("delete from pedacos where dono = ?", `v:${id}`);
    const agora = await this.getArtifact(artifactId);
    if (agora) conferirBase(base, agora.versionCount);
    return null;
  }

  private async kvRows(artifactId: string, since = "", prefix = ""): Promise<KvMap> {
    const out: KvMap = {};
    const PAGINA = 200;
    // key >= prefix usa o índice; a última condição para no fim do prefixo.
    for (let depois = ""; ; ) {
      const rows = await this.q(
        `select key, value from artifact_kv where artifact_id = ? and updated_at > ? and key > ? and key >= ?
         and substr(key, 1, ?) = ? order by key limit ?`,
        artifactId, since, depois, prefix, prefix.length, prefix, PAGINA,
      );
      for (const r of rows) out[r.key] = JSON.parse(r.value);
      if (rows.length < PAGINA) return out;
      depois = rows[rows.length - 1].key;
    }
  }

  getKv(artifactId: string) {
    return this.kvRows(artifactId);
  }

  getKvPrefix(artifactId: string, prefix: string) {
    return this.kvRows(artifactId, "", prefix);
  }

  async getKvChangedSince(artifactId: string, since: string) {
    const [keys, changed] = await Promise.all([
      this.q("select key from artifact_kv where artifact_id = ? order by key", artifactId),
      this.kvRows(artifactId, new Date(since).toISOString()),
    ]);
    return { keys: keys.map((r) => r.key as string), changed };
  }

  async setKv(artifactId: string, key: string, value: unknown) {
    if (value === null || value === undefined) {
      await this.run("delete from artifact_kv where artifact_id = ? and key = ?", artifactId, key);
      return;
    }
    await this.run(
      `insert into artifact_kv (artifact_id, key, value, updated_at) values (?, ?, ?, ?)
       on conflict (artifact_id, key) do update set value = excluded.value, updated_at = excluded.updated_at`,
      artifactId, key, JSON.stringify(value), new Date().toISOString(),
    );
  }

  async setKvSe(artifactId: string, key: string, value: { _v: string }, se: string[]) {
    const mudou = await this.run(
      `insert into artifact_kv (artifact_id, key, value, updated_at) values (?, ?, ?, ?)
       on conflict (artifact_id, key) do update set value = excluded.value, updated_at = excluded.updated_at
       where coalesce(json_extract(artifact_kv.value, '$._v'), '') in (select value from json_each(?))`,
      artifactId, key, JSON.stringify(value), new Date().toISOString(), JSON.stringify([...se, value._v]),
    );
    return mudou > 0;
  }

  async getSetting(key: string) {
    const r = (await this.q("select value from app_settings where key = ?", key))[0];
    return r ? String(r.value) : null;
  }

  async setSetting(key: string, value: string | null) {
    if (value === null) {
      await this.run("delete from app_settings where key = ?", key);
      return;
    }
    await this.run(
      `insert into app_settings (key, value, updated_at) values (?, ?, ?)
       on conflict (key) do update set value = excluded.value, updated_at = excluded.updated_at`,
      key, value, new Date().toISOString(),
    );
  }

  async listSettingKeys(prefix: string) {
    return (await this.q("select key from app_settings where substr(key, 1, ?) = ? limit 1000", prefix.length, prefix)).map((r) => String(r.key));
  }

  async deleteSettings(keys: string[]) {
    if (keys.length) await this.run("delete from app_settings where key in (select value from json_each(?))", JSON.stringify(keys));
  }

  async putAsset(id: string, data: Uint8Array, contentType: string) {
    const partes: string[] = [];
    for (let i = 0; i < data.length; i += PEDACO_BYTES) partes.push(Buffer.from(data.subarray(i, i + PEDACO_BYTES)).toString("base64"));
    await this.gravarPedacos(`a:${id}`, partes);
    await this.run(
      "insert or replace into assets (id, content_type, size, created_at) values (?, ?, ?, ?)",
      id, contentType, data.length, new Date().toISOString(),
    );
  }

  async deleteAsset(id: string) {
    await this.run("delete from pedacos where dono = ?", `a:${id}`);
    await this.run("delete from assets where id = ?", id);
  }

  async listAssets() {
    return (await this.q("select id, content_type, size from assets order by id")).map((r) => ({
      id: r.id as string, contentType: r.content_type as string, size: r.size as number,
    }));
  }

  /** Foto antiga que ainda está só no Supabase: copia para cá na primeira vez que alguém abre. */
  async getAsset(id: string) {
    const r = (await this.q("select content_type from assets where id = ?", id))[0];
    if (r) return { data: new Uint8Array(Buffer.concat((await this.juntar(`a:${id}`)).map((p) => Buffer.from(p, "base64")))), contentType: r.content_type as string };
    const antiga = this.fallback ? await this.fallback(id).catch(() => null) : null;
    if (antiga) await this.putAsset(id, antiga.data, antiga.contentType).catch((e) => console.error(e));
    return antiga;
  }

  /**
   * Põe de volta um artefato com o mesmo id, versões e dados (cópia de segurança ou mudança de casa).
   * O que já existe aqui não é trocado: dá para repetir sem perder nada mais novo.
   */
  async restaurar(a: Artifact, versoes: VersionWithCode[], dados: KvMap) {
    await this.tabelas();
    for (const v of versoes) {
      if ((await this.q("select 1 as x from artifact_versions where id = ? or (artifact_id = ? and number = ?)", v.id, a.id, v.number)).length) continue;
      await this.gravarPedacos(`v:${v.id}`, cortarTexto(v.code));
      await this.run(
        "insert into artifact_versions (id, artifact_id, number, message, source, size, created_at) values (?, ?, ?, ?, ?, ?, ?)",
        v.id, a.id, v.number, v.message, v.source, v.size, v.createdAt,
      );
    }
    await this.run(
      `insert or ignore into artifacts (id, title, description, tags, kind, current_version_id, version_count, created_at, updated_at)
       values (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      a.id, a.title, a.description, JSON.stringify(a.tags), a.kind, a.currentVersionId, a.versionCount, a.createdAt, a.updatedAt,
    );
    const now = new Date().toISOString();
    const entradas = Object.entries(dados).filter(([, v]) => v !== null && v !== undefined);
    for (const [k, v] of entradas) {
      await this.run("insert or ignore into artifact_kv (artifact_id, key, value, updated_at) values (?, ?, ?, ?)", a.id, k, JSON.stringify(v), now);
    }
  }
}
