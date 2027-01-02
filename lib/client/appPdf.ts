import type { KvMap } from "../types";
import { kvIncomplete, mergeKv, nextSince, type KvResponse } from "../kvSync.ts";
import type { Aparelho, Meta } from "./aparelho.ts";
import { Fila, type Conflito, type Deposito } from "./fila.ts";

/**
 * App do AS PDF: o computador tem a cópia de trabalho e o site recebe o que mudou.
 * Tudo é gravado aqui primeiro. Com internet e sessão aberta, sobem os arquivos, depois as marcações, e desce o que
 * mudou nos outros aparelhos. Sem internet ou sem senha, o leitor funciona igual e nada se perde.
 */
export type Rede = "conferindo" | "ligado" | "sem-internet" | "sem-senha";
export interface Situacao {
  rede: Rede;
  /** Algo ainda vai para o site. */
  enviando: boolean;
  /** Um arquivo está vindo do site para o computador. */
  baixando: boolean;
  /** Arquivos dela que ainda não abrem sem internet. */
  faltam: string[];
  semEspaco: boolean;
  /** Um arquivo que o site recusou (continua guardado aqui). */
  recusou: boolean;
  emDia?: number;
  /** Mudou algo no site que o leitor ainda não recebeu. */
  novas: boolean;
  /** O navegador não deixou guardar a última alteração: ela só existe na janela aberta. */
  emRisco: boolean;
}

type Pedir = (url: string, init?: RequestInit) => Promise<Response>;
const ARQ = "arq:";
/** Um pedido que nunca termina não pode segurar a sincronização; arquivo grande em internet lenta tem mais tempo. */
const ARQUIVO = /^\/(api\/assets|_blob\/)/;
const ID = /^[A-Za-z0-9_-]{32}$/;
/** Sobra mínima para continuar guardando arquivos sozinho. */
const FOLGA = 500 * 1024 * 1024;

export class SemAcesso extends Error {
  rede: Rede;
  constructor(rede: Rede) {
    super(rede);
    this.rede = rede;
  }
}

interface ItemDaEstante { id: string; nome?: string; nuv?: string; lixo?: unknown; aberto?: number; em?: number }

export class AppPdf {
  readonly id: string;
  readonly fila: Fila;
  private aparelho: Aparelho;
  private pedirRede: Pedir;
  private espaco: () => Promise<number>;
  private kv: KvMap = {};
  private meta: Meta = { desde: null };
  private rede: Rede = "conferindo";
  private tem = new Set<string>();
  private subir: string[] = [];
  private apagados = new Set<string>();
  private aEntregar = new Set<string>();
  private subindo: Promise<void> | null = null;
  private descendo: Promise<void> | null = null;
  private deNovo = false;
  private puxando: Promise<void> | null = null;
  private baixando = false;
  /** Chegaram do leitor nesta janela: ele pode ainda não ter anotado o arquivo nos dados, então a faxina não mexe neles. */
  private novos = new Set<string>();
  /** O que foi gravado aqui enquanto uma leitura do site estava a caminho: a resposta dela pode ser mais velha. */
  private durante = new Set<string>();
  private semEspaco = false;
  private recusou = false;
  private ouvintes = new Set<(s: Situacao) => void>();
  private encerrado = false;

  constructor(id: string, aparelho: Aparelho, deposito: Deposito, pedir: Pedir = (u, i) => fetch(u, i), espaco = sobraNoNavegador) {
    this.id = id;
    this.aparelho = aparelho;
    this.pedirRede = (u, i) => pedir(u, { ...i, signal: i?.signal ?? AbortSignal.timeout(ARQUIVO.test(u) ? 300_000 : 60_000) });
    this.espaco = espaco;
    this.fila = new Fila(id, deposito, (u, i) => this.portao(u, i));
    this.fila.ouvir((e) => {
      if (e === "sessao") this.mudarRede("sem-senha");
      if (e === "salvo") this.marcarEmDia();
      this.avisar();
    });
  }

  /* ---------- situação ---------- */

  get situacao(): Situacao {
    return {
      rede: this.rede,
      enviando: this.subir.length > 0 || (this.fila.estado !== "salvo" && this.fila.estado !== "recusado"),
      baixando: this.baixando,
      faltam: this.estante().filter((i) => i.nuv && !partes(i.nuv).every((p) => this.tem.has(p))).map((i) => i.nome || "Sem nome"),
      semEspaco: this.semEspaco,
      recusou: this.recusou || this.fila.estado === "recusado",
      emDia: this.meta.emDia,
      novas: this.aEntregar.size > 0,
      emRisco: this.fila.emRisco,
    };
  }

  ouvir(f: (s: Situacao) => void): () => void {
    this.ouvintes.add(f);
    f(this.situacao);
    return () => void this.ouvintes.delete(f);
  }

  private avisar() {
    if (!this.ouvintes?.size) return;
    const s = this.situacao;
    for (const f of this.ouvintes) f(s);
  }

  mudarRede(r: Rede) {
    if (this.rede === r) return;
    this.rede = r;
    this.avisar();
  }

  private marcarEmDia() {
    if (this.rede !== "ligado" || this.subir.length) return;
    this.meta.emDia = Date.now();
    void this.aparelho.guardarMeta({ emDia: this.meta.emDia }).catch(() => {});
  }

  /* ---------- abrir ---------- */

  /** Lê o que está no computador. false: ainda não há cópia, a primeira abertura precisa de internet. */
  async abrir(): Promise<boolean> {
    const a = await this.aparelho.abrir();
    this.kv = a.kv;
    this.meta = a.meta;
    this.tem = await this.aparelho.arquivos();
    this.subir = await this.aparelho.aSubir();
    this.fila.retomarGuardados(await this.fila.guardados());
    this.kv = this.fila.aplicar(this.kv) as KvMap;
    this.avisar();
    return a.temDados;
  }

  get codigo(): string | null {
    return this.meta.codigo?.html ?? null;
  }

  get dados(): KvMap {
    this.aEntregar.clear();
    return this.kv;
  }

  /** Confere a conexão e a sessão. Quem chama decide o que fazer com a resposta. */
  async conferir(conectado = typeof navigator === "undefined" || navigator.onLine): Promise<{ rede: Rede; expira?: number }> {
    if (!conectado) return { rede: "sem-internet" };
    const r = await this.pedirRede("/api/login/app", { cache: "no-store", signal: AbortSignal.timeout(6_000) }).catch(() => null);
    if (r?.status === 401) return { rede: "sem-senha" };
    if (!r?.ok) return { rede: "sem-internet" };
    const j = (await r.json().catch(() => null)) as { expira?: number } | null;
    return j ? { rede: "ligado", expira: j.expira } : { rede: "sem-internet" }; // rede de hotel ou café que responde no lugar do site
  }

  /** Entrou (ou a internet voltou com a sessão aberta): manda o que ficou aqui e traz o que mudou lá. */
  async ligar(): Promise<void> {
    this.mudarRede("ligado");
    await this.sincronizar();
  }

  async sincronizar(): Promise<void> {
    if (this.rede !== "ligado") return;
    await this.subirArquivos();
    if (!this.acessivel) return;
    await this.fila.tentarAgora();
    await Promise.all([this.puxar(), this.atualizarCodigo()]).catch((e) => this.caiu(e));
    this.avisar();
    void this.descerArquivos();
  }

  /** Ainda ligado? A situação pode mudar durante uma espera. */
  private get acessivel(): boolean {
    return this.rede === "ligado";
  }

  private caiu(e: unknown) {
    if (e instanceof SemAcesso) this.mudarRede(e.rede);
    else if (e instanceof TypeError || (e as Error)?.name === "TimeoutError") this.mudarRede("sem-internet");
    else console.error(e);
  }

  private async pedir(url: string, init?: RequestInit): Promise<Response> {
    const r = await this.pedirRede(url, init);
    if (r.status === 401) throw new SemAcesso("sem-senha");
    if (r.status === 429 || r.status >= 500) throw new TypeError("o site não respondeu"); // como sem internet: tenta de novo daqui a pouco
    return r;
  }

  /* ---------- dados ---------- */

  /** O leitor gravou algo. */
  mudar(key: string, value: unknown, se?: string) {
    if (value === null || value === undefined) delete this.kv[key];
    else this.kv[key] = value;
    this.aEntregar.delete(key);
    this.durante.add(key);
    this.fila.mudar(key, value ?? null, se);
    // Se a cópia falhar, a próxima leitura traz tudo do site de novo em vez de confiar nela.
    void this.aparelho.mudar({ [key]: value ?? null }).catch(() => this.aparelho.guardarMeta({ desde: null }).catch(() => {}));
    if (value === null && key.startsWith(ARQ)) void this.apagarArquivo(key.slice(ARQ.length));
  }

  private async lerKv(desde: string | null): Promise<KvResponse> {
    const q = desde ? `?since=${encodeURIComponent(desde)}` : "";
    const r = await this.pedir(`/api/artifacts/${this.id}/kv${q}`, { cache: "no-store" });
    if (!r.ok) throw new Error(`kv ${r.status}`);
    const j = (await r.json()) as KvResponse;
    if (!j || typeof j.kv !== "object" || !j.kv) throw new Error("kv sem dados");
    return j;
  }

  /** Traz o que mudou no site. O que mudou aqui e ainda não foi confirmado fica como está: a gravação com versão resolve. */
  puxar(): Promise<void> {
    return (this.puxando ??= (async () => {
      this.durante = new Set(this.fila.naFila());
      let r = await this.lerKv(this.meta.desde);
      if (kvIncomplete(this.kv, r)) r = await this.lerKv(null);
      const novo = this.fila.aplicar(mergeKv(this.kv, r)) as KvMap;
      for (const k of this.durante) {
        if (k in this.kv) novo[k] = this.kv[k];
        else delete novo[k];
      }
      // Uma resposta sem nenhum dado do leitor é defeito, não faxina: a cópia daqui não é apagada por causa dela.
      if (temEstante(this.kv) && !temEstante(novo)) throw new Error("o site respondeu sem os dados do leitor");
      const mudou: Record<string, unknown> = {};
      for (const k of Object.keys(novo)) if (!this.durante.has(k) && JSON.stringify(novo[k]) !== JSON.stringify(this.kv[k])) mudou[k] = novo[k];
      for (const k of Object.keys(this.kv)) if (!(k in novo)) mudou[k] = null;
      for (const [k, v] of Object.entries(mudou)) {
        if (v === null) delete this.kv[k];
        else this.kv[k] = v;
        if (!k.startsWith(ARQ)) this.aEntregar.add(k);
      }
      const desde = nextSince(r.at);
      this.meta.desde = desde;
      this.fila.sincronizado(r.at);
      try {
        await this.aparelho.mudar(mudou, { desde });
      } catch {
        // Não coube: a cópia ficou para trás, então a próxima leitura traz tudo de novo.
        this.meta.desde = null;
        this.semEspaco = true;
        return;
      }
      if (this.fila.estado === "salvo") this.marcarEmDia();
    })().finally(() => { this.puxando = null; }));
  }

  /** Resposta a db.renovar: o que mudou desde a última entrega e as chaves que existem agora em `prefixo`. */
  async renovar(prefixo: string): Promise<{ kv: KvMap; chaves: string[] }> {
    if (this.rede !== "ligado" && !this.aEntregar.size) throw new SemAcesso(this.rede);
    if (this.rede === "ligado") {
      try {
        await this.puxar();
      } catch (e) {
        this.caiu(e);
        if (!this.aEntregar.size) throw e;
      }
    }
    const kv: KvMap = {};
    for (const k of this.aEntregar) if (k.startsWith(prefixo) && k in this.kv && !this.fila.pendente(k)) kv[k] = this.kv[k];
    this.aEntregar.clear();
    this.avisar();
    void this.descerArquivos();
    return { kv, chaves: Object.keys(this.kv).filter((k) => k.startsWith(prefixo)) };
  }

  set aoConflitar(f: ((c: Conflito) => void) | null) {
    this.fila.aoConflitar = f;
  }

  /** As marcações só vão depois dos arquivos: outro aparelho nunca recebe o nome de um arquivo que ainda não chegou. */
  private portao(url: string, init: RequestInit): Promise<Response> {
    if (this.rede === "sem-senha") return Promise.resolve(new Response("{}", { status: 401 }));
    if (this.rede !== "ligado") return Promise.reject(new TypeError("sem internet"));
    const ir = () => this.pedirRede(url, init).catch((e) => { this.caiu(e); throw e; });
    if (!this.subir.length) return ir();
    if (init.keepalive) return Promise.reject(new TypeError("faltam arquivos"));
    return this.subirArquivos().then(() => {
      if (this.subir.length) throw new TypeError("faltam arquivos");
      return ir();
    });
  }

  /* ---------- arquivos ---------- */

  async guardarArquivo(dados: Blob): Promise<{ id: string; url: string; size: number; contentType: string }> {
    const id = novoId();
    await this.aparelho.porArquivo(id, dados, true);
    this.tem.add(id);
    this.novos.add(id);
    this.subir.push(id);
    this.avisar();
    void this.subirArquivos();
    return { id, url: `/_blob/${id}`, size: dados.size, contentType: dados.type };
  }

  /** null: não existe mais. Lança erro se só existe no site e não há conexão. */
  async lerArquivo(id: string): Promise<Blob | null> {
    if (this.tem.has(id)) {
      const b = await this.aparelho.lerArquivo(id);
      if (b) return b;
      this.tem.delete(id);
    }
    const b = await this.buscar(id);
    if (b) await this.manter(id, b);
    return b;
  }

  private async buscar(id: string): Promise<Blob | null> {
    const r = await this.pedir(`/_blob/${id}`);
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(`arquivo ${r.status}`);
    return r.blob();
  }

  private async manter(id: string, b: Blob): Promise<boolean> {
    if (this.apagados.has(id)) return true;
    try {
      await this.aparelho.porArquivo(id, b);
      this.tem.add(id);
      return true;
    } catch {
      this.semEspaco = true;
      return false;
    }
  }

  private async apagarArquivo(id: string) {
    this.apagados.add(id);
    this.tem.delete(id);
    this.subir = this.subir.filter((x) => x !== id);
    await this.aparelho.tirarArquivo(id).catch(() => {});
    this.avisar();
  }

  subirArquivos(): Promise<void> {
    if (this.rede !== "ligado" || !this.subir.length) return this.subindo ?? Promise.resolve();
    return (this.subindo ??= (async () => {
      while (this.subir.length && this.rede === "ligado") {
        const id = this.subir[0];
        const b = await this.aparelho.lerArquivo(id);
        if (b) {
          const r = await this.pedir("/api/assets", {
            method: "POST",
            headers: { "content-type": b.type || "application/octet-stream", "x-artefato": this.id, "x-id": id },
            body: b,
          });
          if ([400, 409, 413].includes(r.status)) this.recusou = true; // não adianta repetir: o arquivo continua guardado aqui
          else if (!r.ok) throw new TypeError("o site não aceitou agora");
        }
        this.subir = this.subir.filter((x) => x !== id);
        await this.aparelho.subiu(id);
        // Foi excluído enquanto subia: o site precisa apagar também.
        if (this.apagados.has(id)) this.fila.mudar(ARQ + id, null);
        this.avisar();
      }
    })()
      .catch((e) => this.caiu(e))
      .finally(() => { this.subindo = null; }));
  }

  private estante(): ItemDaEstante[] {
    return Object.entries(this.kv)
      .filter(([k]) => /^db:aspdf\/e-\d+$/.test(k))
      .flatMap(([, v]) => ((v as { itens?: ItemDaEstante[] } | null)?.itens ?? []).filter((i) => i && !i.lixo))
      .sort((a, b) => Math.max(b.aberto || 0, b.em || 0) - Math.max(a.aberto || 0, a.em || 0));
  }

  /** O que precisa estar no computador: arquivos, do mais recente ao mais antigo, e as imagens coladas neles. */
  private precisos(): string[] {
    const l = this.estante().flatMap((i) => partes(i.nuv));
    for (const [k, v] of Object.entries(this.kv)) {
      if (!k.startsWith("db:aspdf/m-")) continue;
      for (const a of (v as { a?: { nuv?: string }[] } | null)?.a ?? []) l.push(...partes(a?.nuv));
    }
    return [...new Set(l)];
  }

  /** Guarda no computador, aos poucos, o que ainda não está; e tira o que foi excluído em outro aparelho. */
  descerArquivos(): Promise<void> {
    this.deNovo = true;
    return (this.descendo ??= (async () => {
      while (this.deNovo && !this.encerrado) {
        this.deNovo = false;
        await this.faxina();
        for (const id of this.precisos()) {
          if (this.encerrado || this.rede === "sem-internet") return;
          if (this.tem.has(id)) continue;
          if ((await this.espaco()) < FOLGA) { this.semEspaco = true; return; }
          this.semEspaco = false;
          if (!this.baixando) { this.baixando = true; this.avisar(); }
          const b = await this.buscar(id);
          if (b && !(await this.manter(id, b))) return;
          this.avisar();
        }
      }
    })()
      .catch((e) => this.caiu(e))
      .finally(() => { this.descendo = null; this.baixando = false; this.avisar(); }));
  }

  /** Um arquivo sai do computador só quando nada nos dados dela cita mais o código dele e ele já não espera para subir. */
  private async faxina() {
    if (this.rede !== "ligado" || this.fila.estado !== "salvo" || this.subir.length) return;
    const precisos = new Set([...this.precisos(), ...this.novos]);
    const sobra = [...this.tem].filter((id) => !precisos.has(id));
    if (!sobra.length) return;
    const citados = new Set(Object.values(this.kv).flatMap((v) => JSON.stringify(v ?? "").match(/[A-Za-z0-9_-]{32,}/g) ?? []));
    for (const k of Object.keys(this.kv)) if (k.startsWith(ARQ)) citados.add(k.slice(ARQ.length));
    for (const id of sobra) {
      if (citados.has(id)) continue;
      this.tem.delete(id);
      await this.aparelho.tirarArquivo(id).catch(() => {});
    }
  }

  /* ---------- código do leitor ---------- */

  /** Traz a versão do leitor que está no site. Ela passa a valer na próxima vez em que o app abrir. */
  async atualizarCodigo(): Promise<void> {
    const r = await this.pedir(`/api/artifacts/${this.id}?code=0`, { cache: "no-store" });
    if (!r.ok) throw new Error(`leitor ${r.status}`);
    const versao = ((await r.json()) as { artifact?: { currentVersionId?: string } }).artifact?.currentVersionId;
    if (!versao || versao === this.meta.codigo?.versao) return;
    const c = await this.pedir(`/api/artifacts/${this.id}/versions/${versao}?raw=1`);
    if (!c.ok) throw new Error(`leitor ${c.status}`);
    const html = await c.text();
    if (!/<title>AS PDF<\/title>/.test(html) || !/<\/html>\s*$/i.test(html)) throw new Error("leitor incompleto");
    await this.aparelho.guardarMeta({ codigo: { versao, html } });
    this.meta.codigo = { versao, html };
  }

  fechar() {
    this.encerrado = true;
    this.fila.aoFechar();
    this.fila.parar();
  }
}

const temEstante = (kv: KvMap) => Object.keys(kv).some((k) => k.startsWith("db:aspdf/"));
const partes = (nuv: unknown): string[] => (typeof nuv === "string" ? nuv.split(".").filter((p) => ID.test(p)) : []);

function novoId(): string {
  let s = "";
  for (const b of crypto.getRandomValues(new Uint8Array(24))) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_");
}

async function sobraNoNavegador(): Promise<number> {
  const e = await navigator.storage?.estimate?.().catch(() => null);
  return e?.quota ? e.quota - (e.usage || 0) : Infinity;
}
