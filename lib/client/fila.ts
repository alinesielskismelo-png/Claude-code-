/**
 * Fila do que o artefato pediu para salvar.
 * Cada alteração é gravada no navegador assim que acontece e só sai dali quando o servidor confirma.
 * Sessão vencida, internet fora ou página fechada: o que faltou é enviado depois, sem perder nada.
 */
export const MAX_VALOR = 1024 * 1024; // o mesmo limite da rota /kv
const MAX_LOTE = 900_000;
const MAX_KEEPALIVE = 60_000; // o navegador recusa mais de 64 KB ao fechar a página
const ESPERA_MS = 500;
const TENTATIVAS_MS = [2_000, 5_000, 10_000, 30_000];

export interface Item {
  key: string;
  value: unknown;
  /** Muda a cada alteração: a confirmação de um valor antigo não apaga o novo. */
  marca: string;
  /** Hora do servidor na última leitura ou gravação confirmada antes desta alteração. */
  base: string | null;
  /** Só grava se o servidor estiver numa destas versões (`_v` do valor). Sem isto, grava sempre. */
  se?: string[];
}

/** O servidor recusou porque outro aparelho gravou antes. */
export interface Conflito {
  key: string;
  meu: unknown;
  atual: unknown;
}
const MAX_SE = 30;
const versao = (v: unknown) => String((v as { _v?: unknown } | null)?._v ?? "");

/** salvo; salvando; reenviando (sem conexão ou servidor fora); sessao (precisa entrar); recusado (item grande ou inválido). */
export type Estado = "salvo" | "salvando" | "reenviando" | "sessao" | "recusado";

/** Onde a fila fica guardada no aparelho. */
export interface Deposito {
  ler(id: string): Promise<Item[]>;
  guardar(id: string, item: Item): Promise<void>;
  /** Apaga só se a marca ainda for a mesma. */
  tirar(id: string, key: string, marca: string): Promise<void>;
}

interface Resposta {
  at?: string;
  conflitos?: { key: string; value: unknown }[];
}

type Pedido = (url: string, init: RequestInit) => Promise<Response>;

const tamanho = (v: unknown) => JSON.stringify(v ?? null).length;

export class Fila {
  readonly id: string;
  private deposito: Deposito;
  private pedir: Pedido;
  private itens = new Map<string, Item>();
  private recusados = new Set<string>();
  private antigos = new Set<string>();
  private foraDoDeposito = new Set<string>();
  /** Recusados por conflito: ficam guardados até o artefato somar os dois lados e gravar de novo. */
  private emConflito = new Set<string>();
  /** Marcas que já saíram daqui: podem ter chegado ao servidor mesmo sem resposta. */
  private sairam = new Set<string>();
  /** Quem soma os dois lados (o artefato, pela página). */
  aoConflitar: ((c: Conflito) => void) | null = null;
  private base: string | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private enviando: Promise<void> | null = null;
  private falhas = 0;
  private semSessao = false;
  private n = 0;
  private parada = false;
  private ouvintes = new Set<(e: Estado) => void>();

  constructor(id: string, deposito: Deposito, pedir: Pedido = (u, i) => fetch(u, i)) {
    this.id = id;
    this.deposito = deposito;
    this.pedir = pedir;
  }

  get estado(): Estado {
    if (this.semSessao && this.aEnviar().length) return "sessao";
    if (this.aEnviar().length || this.emConflito.size) return this.falhas ? "reenviando" : "salvando";
    return this.recusados.size ? "recusado" : "salvo";
  }

  ouvir(f: (e: Estado) => void): () => void {
    this.ouvintes.add(f);
    f(this.estado);
    return () => void this.ouvintes.delete(f);
  }

  private avisar() {
    const e = this.estado;
    for (const f of this.ouvintes) f(e);
  }

  private aEnviar(): Item[] {
    return [...this.itens.values()].filter((i) => !this.recusados.has(i.key) && !this.emConflito.has(i.key));
  }

  /** Há alteração que só existe na memória desta página (o navegador não deixou guardar). */
  get emRisco(): boolean {
    return this.foraDoDeposito.size > 0;
  }

  /** Hora do servidor em que esta página ficou em dia. */
  sincronizado(at: string | undefined) {
    if (at && (!this.base || at > this.base)) this.base = at;
  }

  /** O que ficou guardado no aparelho e não pertence a esta página (aba fechada, sessão que venceu). */
  async guardados(): Promise<Item[]> {
    const l = await this.deposito.ler(this.id).catch(() => []);
    return l.filter((i) => !this.itens.has(i.key));
  }

  /** Põe de volta na fila o que tinha ficado guardado. */
  retomarGuardados(itens: Item[]) {
    for (const i of itens) {
      if (this.itens.has(i.key)) continue;
      this.itens.set(i.key, i);
      this.sairam.add(i.marca);
      this.antigos.add(i.key);
    }
    this.agendar(0);
  }

  async descartar(itens: Item[]) {
    for (const i of itens) await this.deposito.tirar(this.id, i.key, i.marca).catch(() => {});
  }

  /** A página abriu de novo: o que estava em conflito volta a ser enviado, para o artefato novo receber os dois lados. */
  retomarConflitos() {
    if (!this.emConflito.size) return;
    this.emConflito.clear();
    this.agendar(0);
  }

  pendente(key: string): boolean {
    return this.itens.has(key);
  }

  /** Tudo o que ainda não foi confirmado, também o que vai ser apagado. */
  naFila(): string[] {
    return [...this.itens.keys()];
  }

  /** O que existe aqui e ainda não chegou (os que vão ser apagados ficam de fora). */
  chavesPendentes(): string[] {
    return [...this.itens.values()].filter((i) => i.value !== null).map((i) => i.key);
  }

  /** Alterações ainda não confirmadas, por cima dos dados lidos do servidor. */
  aplicar(kv: Record<string, unknown>): Record<string, unknown> {
    const out = { ...kv };
    for (const i of this.itens.values()) {
      if (i.value === null) delete out[i.key];
      else out[i.key] = i.value;
    }
    return out;
  }

  /** `se`: versão que o artefato tinha em mãos ao gravar; undefined grava sem conferir. */
  mudar(key: string, value: unknown, se?: string) {
    const item: Item = { key, value: value ?? null, marca: `${Date.now().toString(36)}-${++this.n}-${Math.random().toString(36).slice(2, 8)}`, base: this.base };
    const antes = this.itens.get(key);
    // Ainda há um "apagar" na fila: a gravação nova substitui tudo, como ele faria.
    if (se !== undefined && !(antes && antes.value === null)) {
      // O que não foi confirmado pode ter chegado ou não: vale qualquer uma das duas versões.
      const l = [...(antes?.se ?? []), ...(antes && this.sairam.has(antes.marca) ? [versao(antes.value)] : []), ...(antes && versao(antes.value) === se ? [] : [se])];
      const u = [...new Set(l)];
      item.se = u.length > MAX_SE ? [u[0], ...u.slice(1 - MAX_SE)] : u;
    }
    if (antes) this.sairam.delete(antes.marca);
    this.itens.set(key, item);
    this.emConflito.delete(key);
    this.antigos.delete(key);
    this.recusados.delete(key);
    if (tamanho(item.value) > MAX_VALOR) this.recusados.add(key);
    this.foraDoDeposito.add(key);
    this.deposito.guardar(this.id, item).then(
      () => { if (this.itens.get(key)?.marca === item.marca || !this.itens.has(key)) { this.foraDoDeposito.delete(key); this.avisar(); } },
      () => {},
    );
    if (!this.falhas && !this.semSessao) this.agendar(ESPERA_MS);
    this.avisar();
  }

  private agendar(ms: number) {
    if (this.timer || this.parada) return;
    this.timer = setTimeout(() => {
      this.timer = null;
      void this.enviar();
    }, ms);
  }

  /** Tenta já (voltou a internet, entrou de novo, clicou em "Tentar agora"). */
  tentarAgora(): Promise<void> {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.semSessao = false;
    return this.enviar();
  }

  private enviar(): Promise<void> {
    this.enviando ??= this.esvaziar().finally(() => {
      this.enviando = null;
      if (this.aEnviar().length && !this.semSessao) this.agendar(this.falhas ? TENTATIVAS_MS[Math.min(this.falhas, TENTATIVAS_MS.length) - 1] : 0);
      this.avisar();
    });
    return this.enviando;
  }

  private async esvaziar() {
    this.avisar();
    await this.conferirAntigos();
    for (let lote = this.lote(); lote.length; lote = this.lote()) {
      const r = await this.gravar(lote);
      if (r === "ok") continue;
      if (r === "recusado") {
        // Um item ruim derruba o lote inteiro: manda um por um para separar qual é.
        if (lote.length === 1) this.recusados.add(lote[0].key);
        else {
          for (const i of lote) {
            const um = await this.gravar([i]);
            if (um === "recusado") this.recusados.add(i.key);
            else if (um !== "ok") return;
          }
        }
        continue;
      }
      return;
    }
  }

  /** Outra aba pode já ter enviado, ou trocado por algo mais novo, o que estava guardado no aparelho. */
  private async conferirAntigos() {
    if (!this.antigos.size) return;
    const agora = new Map((await this.deposito.ler(this.id).catch(() => [])).map((i) => [i.key, i.marca]));
    for (const k of this.antigos) if (agora.get(k) !== this.itens.get(k)?.marca) this.itens.delete(k);
    this.antigos.clear();
  }

  private lote(): Item[] {
    const out: Item[] = [];
    let soma = 0;
    for (const i of this.aEnviar()) {
      soma += tamanho(i.value) + i.key.length + 30;
      if (out.length && soma > MAX_LOTE) break;
      out.push(i);
    }
    return out;
  }

  private init(lote: Item[], keepalive = false): RequestInit {
    return {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ entries: lote.map(({ key, value, se }) => ({ key, value, se })) }),
      keepalive,
    };
  }

  private async gravar(lote: Item[]): Promise<"ok" | "recusado" | "sessao" | "falhou"> {
    let r: Response;
    for (const i of lote) this.sairam.add(i.marca);
    try {
      r = await this.pedir(`/api/artifacts/${this.id}/kv`, this.init(lote));
    } catch {
      this.falhas++;
      return "falhou";
    }
    if (r.ok) {
      this.falhas = 0;
      this.confirmar(lote, (await r.json().catch(() => ({}))) as Resposta);
      return "ok";
    }
    if (r.status === 401) {
      this.semSessao = true;
      return "sessao";
    }
    if (r.status === 400 || r.status === 404 || r.status === 413) return "recusado";
    this.falhas++;
    return "falhou";
  }

  private confirmar(lote: Item[], resposta: Resposta) {
    this.sincronizado(resposta.at);
    const conflitos = new Map((resposta.conflitos ?? []).map((c) => [c.key, c.value]));
    for (const i of lote) {
      if (conflitos.has(i.key)) {
        // Se já mudou de novo aqui, a gravação mais nova é que vai conferir.
        if (this.itens.get(i.key)?.marca !== i.marca) continue;
        this.emConflito.add(i.key);
        this.aoConflitar?.({ key: i.key, meu: i.value, atual: conflitos.get(i.key) });
        continue;
      }
      this.sairam.delete(i.marca);
      if (this.itens.get(i.key)?.marca === i.marca) {
        this.itens.delete(i.key);
        this.foraDoDeposito.delete(i.key);
      }
      void this.deposito.tirar(this.id, i.key, i.marca).catch(() => {});
    }
  }

  /** Não tenta mais nada sozinha. O que falta está guardado no aparelho. */
  parar() {
    this.parada = true;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  /** Página fechando: manda o que cabe. O resto já está guardado no aparelho. */
  aoFechar() {
    if (this.semSessao) return;
    const lote: Item[] = [];
    let soma = 0;
    for (const i of this.aEnviar()) {
      const t = new TextEncoder().encode(JSON.stringify(i.value) + i.key).length + 30;
      if (soma + t > MAX_KEEPALIVE) continue;
      soma += t;
      lote.push(i);
    }
    if (!lote.length) return;
    for (const i of lote) this.sairam.add(i.marca);
    this.pedir(`/api/artifacts/${this.id}/kv`, this.init(lote, true)).then(async (r) => { if (r.ok) this.confirmar(lote, (await r.json().catch(() => ({}))) as Resposta); }, () => {});
  }
}

/* ---------- no navegador ---------- */

const BANCO = "sielskis-fila";
let aberto: Promise<IDBDatabase> | null = null;

function banco(): Promise<IDBDatabase> {
  aberto ??= new Promise<IDBDatabase>((ok, erro) => {
    const r = indexedDB.open(BANCO, 1);
    r.onupgradeneeded = () => r.result.createObjectStore("itens", { keyPath: ["id", "key"] });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => erro(r.error);
  }).catch((e) => {
    aberto = null;
    throw e;
  });
  return aberto;
}

async function comBanco(modo: IDBTransactionMode, f: (s: IDBObjectStore) => void): Promise<void> {
  const db = await banco();
  await new Promise<void>((ok, erro) => {
    const t = db.transaction("itens", modo);
    t.oncomplete = () => ok();
    t.onerror = t.onabort = () => erro(t.error);
    f(t.objectStore("itens"));
  });
}

export const noAparelho: Deposito = {
  async ler(id) {
    let l: Item[] = [];
    await comBanco("readonly", (s) => {
      const r = s.getAll(IDBKeyRange.bound([id, ""], [id, "\uffff"]));
      r.onsuccess = () => { l = r.result as Item[]; };
    });
    return l;
  },
  guardar: (id, item) => comBanco("readwrite", (s) => void s.put({ id, ...item })),
  tirar: (id, key, marca) =>
    comBanco("readwrite", (s) => {
      const r = s.get([id, key]);
      r.onsuccess = () => { if ((r.result as Item | undefined)?.marca === marca) s.delete([id, key]); };
    }),
};

/** O app do AS PDF tem a fila dele: uma aba do site não envia uma marcação antes de o app enviar o arquivo dela. */
export const noApp: Deposito = {
  ler: (id) => noAparelho.ler(`app:${id}`),
  guardar: (id, item) => noAparelho.guardar(`app:${id}`, item),
  tirar: (id, key, marca) => noAparelho.tirar(`app:${id}`, key, marca),
};

const filas = new Map<string, Fila>();

/** A fila de um artefato nesta página: continua a mesma quando ele é aberto de novo sem recarregar. */
export function filaDe(id: string): Fila {
  let f = filas.get(id);
  if (!f) filas.set(id, (f = new Fila(id, noAparelho)));
  return f;
}

/**
 * Envia tudo o que falta, por até `ms`. Chame antes de encerrar a sessão ou sair da página.
 * O que não der tempo fica guardado no aparelho e vai na próxima abertura do artefato.
 */
export async function esvaziarFilas(ms = 3_000): Promise<void> {
  await Promise.race([
    Promise.all([...filas.values()].filter((f) => f.estado !== "salvo").map((f) => f.tentarAgora())),
    new Promise<void>((r) => setTimeout(r, ms)),
  ]);
}
