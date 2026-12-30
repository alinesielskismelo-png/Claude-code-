import type {
  Artifact,
  ArtifactPatch,
  KvMap,
  NewArtifactInput,
  SaveVersionInput,
  Version,
  VersionWithCode,
} from "../types";

export interface AssetInfo {
  id: string;
  contentType: string;
  size: number;
}

export interface ListQuery {
  q?: string;
  tag?: string;
}

/** Contrato de persistência. Há duas implementações: arquivos locais e Supabase. */
export interface Store {
  readonly name: "local" | "supabase" | "d1";
  listArtifacts(query?: ListQuery): Promise<Artifact[]>;
  listTags(): Promise<{ tag: string; count: number }[]>;
  getArtifact(id: string): Promise<Artifact | null>;
  createArtifact(input: NewArtifactInput): Promise<{ artifact: Artifact; version: Version }>;
  updateArtifact(id: string, patch: ArtifactPatch): Promise<Artifact | null>;
  deleteArtifact(id: string): Promise<boolean>;
  listVersions(artifactId: string): Promise<Version[]>;
  getVersion(artifactId: string, versionId: string): Promise<VersionWithCode | null>;
  /** Cria uma nova versão e a torna a atual. Lança VersaoMudou se `base` não for mais a versão atual. */
  saveVersion(artifactId: string, input: SaveVersionInput): Promise<Version | null>;
  getKv(artifactId: string): Promise<KvMap>;
  /**
   * Só o que mudou desde `since` (ISO), mais a lista de todas as chaves atuais (para saber o que foi apagado).
   * Opcional: quem não tiver devolve tudo por getKv.
   */
  getKvChangedSince?(artifactId: string, since: string): Promise<{ keys: string[]; changed: KvMap }>;
  /** Só as chaves que começam com `prefix`. Opcional: quem não tiver filtra o getKv. */
  getKvPrefix?(artifactId: string, prefix: string): Promise<KvMap>;
  /** value === null apaga a chave. */
  setKv(artifactId: string, key: string, value: unknown): Promise<void>;
  /**
   * Grava só se a chave não existir ou se a versão atual (`_v` dentro do valor) for uma de `se` ou a do próprio valor.
   * A conferência e a gravação são um passo só. false: outro aparelho gravou antes, nada mudou.
   */
  setKvSe(artifactId: string, key: string, value: { _v: string }, se: string[]): Promise<boolean>;
  /** Configurações do site (ex.: conexão com o Google). value === null apaga. */
  getSetting(key: string): Promise<string | null>;
  setSetting(key: string, value: string | null): Promise<void>;
  /** Nomes das configurações que começam com `prefix`. */
  listSettingKeys(prefix: string): Promise<string[]>;
  deleteSettings(keys: string[]): Promise<void>;
  /** Arquivos enviados pelos artefatos (fotos, PDFs). id é aleatório e longo. */
  putAsset(id: string, data: Uint8Array, contentType: string): Promise<void>;
  getAsset(id: string): Promise<{ data: Uint8Array; contentType: string } | null>;
  /** Apaga o arquivo de vez. Não dá erro se ele já não existir. */
  deleteAsset(id: string): Promise<void>;
  /** Quais arquivos existem, sem o conteúdo (cópia de segurança). */
  listAssets?(): Promise<AssetInfo[]>;
}
