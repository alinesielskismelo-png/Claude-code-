import { abrirZip, ZipNovo } from "../zip.ts";
import type { Artifact, KvMap, Version } from "../types";

/** Avisa o andamento: quantas partes já foram e o que está sendo feito. */
export type Andamento = (feito: number, total: number, oque: string) => void;

interface Indice {
  itens: { artifact: Artifact; versions: Version[] }[];
  fotos: { id: string; contentType: string; size: number }[];
}
const FORMATO = "sielskis-copia";

const LEIA = `Cópia de segurança do Sielskis Workspace

- paginas/: cada página, com o código de todas as versões e os dados salvos nela (dados.json)
- fotos/: as fotos e os arquivos enviados
- indice.json: a lista de tudo, usada para restaurar

Para restaurar, abra o site, entre em Cópia de segurança e escolha este arquivo.
Este arquivo tem dados pessoais: guarde em um lugar privado.
Não estão aqui, por segurança: a senha, o Google Authenticator e a conexão com o Google.
`;

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Insiste em falha passageira e respeita o limite de pedidos por minuto do site. */
async function pedir(url: string, init?: RequestInit): Promise<Response> {
  for (let vez = 1; ; vez++) {
    const r = await fetch(url, init).catch(() => null);
    if (r?.ok || r?.status === 404) return r;
    if (r?.status === 401) throw new Error("Sua entrada no site venceu. Entre de novo e repita.");
    if (r && r.status !== 429 && r.status < 500) throw new Error((await r.json().catch(() => ({}))).error || `Erro ${r.status}`);
    if (vez === 4) throw new Error("O site não respondeu. Confira a internet e tente de novo.");
    await espera(r?.status === 429 ? 61_000 : 1500 * vez);
  }
}

async function emParalelo<T>(lista: T[], n: number, f: (x: T) => Promise<void>) {
  const fila = [...lista];
  await Promise.all(Array.from({ length: n }, async () => {
    for (let x = fila.shift(); x !== undefined; x = fila.shift()) await f(x).catch((e) => { fila.length = 0; throw e; });
  }));
}

const PEDACO = 8 * 1024 * 1024; // o Drive exige múltiplo de 256 KB

/** Manda a cópia pronta para o Google Drive, em pedaços. Se a internet falhar no meio, continua de onde parou. */
export async function guardarNoDrive(arquivo: Blob, nome: string, andamento: Andamento): Promise<string | undefined> {
  const r = await pedir("/api/copia/drive", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ nome, tamanho: arquivo.size }) });
  const { sessao } = (await r.json()) as { sessao: string };
  const mandar = async (de: number, dado: Blob | null) => {
    const x = await fetch("/api/copia/drive", {
      method: "PUT",
      headers: { "content-type": "application/octet-stream", "x-sessao": sessao, "x-de": String(de), "x-total": String(arquivo.size) },
      body: dado,
    });
    const j = await x.json().catch(() => ({}));
    if (x.status === 401) throw new Fatal("Sua entrada no site venceu. Entre de novo e repita.");
    if (x.status === 409) throw new Fatal(j.error);
    if (!x.ok) throw new Error(j.error);
    return j as { recebido: number; pronto: boolean; link?: string };
  };
  for (let de = 0, falhas = 0; ; ) {
    andamento(de, arquivo.size, "Google Drive");
    try {
      const j = await mandar(de, falhas ? null : arquivo.slice(de, de + PEDACO));
      if (j.pronto) return j.link;
      de = j.recebido;
      falhas = 0;
    } catch (e) {
      if (e instanceof Fatal || ++falhas === 6) throw e instanceof Fatal ? e : new Error("O envio ao Google Drive foi interrompido. Tente de novo.");
      await espera(2000 * falhas);
    }
  }
}

class Fatal extends Error {}

const pasta = (a: Pick<Artifact, "id">) => `paginas/${a.id}`;
const arquivoDa = (a: Artifact, v: Version) => `${pasta(a)}/v${String(v.number).padStart(3, "0")}.${a.kind === "react" ? "jsx" : "html"}`;

export async function baixarCopia(andamento: Andamento): Promise<{ arquivo: Blob; fotos: number; faltaram: string[] }> {
  const r = await pedir("/api/backup/indice");
  const indice = (await r.json()) as Indice;
  const zip = new ZipNovo();
  const conhecidas = new Set(indice.fotos.map((f) => f.id));
  const citadas = new Set<string>();
  const total = indice.itens.reduce((s, i) => s + i.versions.length + 1, 0) + indice.fotos.length;
  let feito = 0;

  zip.add("LEIA-ME.txt", LEIA);
  for (const { artifact: a, versions } of indice.itens) {
    andamento(feito, total, a.title);
    for (const v of versions) {
      const c = await pedir(`/api/artifacts/${a.id}/versions/${v.id}?raw=1`);
      if (!c.ok) throw new Error(`Não consegui ler a v${v.number} de "${a.title}".`);
      const codigo = await c.text();
      zip.add(arquivoDa(a, v), codigo);
      if (v.id === a.currentVersionId) for (const m of codigo.matchAll(/\/_blob\/([\w-]{32})/g)) citadas.add(m[1]);
      andamento(++feito, total, a.title);
    }
    const kv = ((await (await pedir(`/api/artifacts/${a.id}/kv`)).json()) as { kv: KvMap }).kv;
    const texto = JSON.stringify(kv);
    zip.add(`${pasta(a)}/dados.json`, texto);
    for (const m of texto.matchAll(/\/_blob\/([\w-]{32})/g)) citadas.add(m[1]);
    andamento(++feito, total, a.title);
  }

  // Fotos que uma página usa e que não estão na lista do banco: tenta mesmo assim e, se não vierem, avisa.
  const extras = [...citadas].filter((id) => !conhecidas.has(id)).map((id) => ({ id, contentType: "", size: 0 }));
  const fotos: Indice["fotos"] = [];
  const faltaram: string[] = [];
  await emParalelo([...indice.fotos, ...extras], 4, async (f) => {
    const x = await pedir(`/_blob/${f.id}`);
    if (x.ok) {
      const b = new Uint8Array(await x.arrayBuffer());
      zip.add(`fotos/${f.id}`, b);
      fotos.push({ id: f.id, contentType: f.contentType || x.headers.get("content-type") || "", size: b.length });
    } else faltaram.push(f.id);
    if (f.size) feito++;
    andamento(Math.min(feito, total), total, "Fotos");
  });
  zip.add("indice.json", JSON.stringify({ formato: FORMATO, versao: 1, feitaEm: new Date().toISOString(), itens: indice.itens, fotos }, null, 1));
  return { arquivo: zip.fim(), fotos: fotos.length, faltaram };
}

/** Põe de volta o que faltar no site. O que já existe nele não é trocado (ver D1Store.restaurar). */
export async function restaurarCopia(arquivo: Blob, andamento: Andamento): Promise<{ paginas: number; fotos: number }> {
  const zip = await abrirZip(arquivo);
  const ler = async (nome: string) => {
    const f = zip.get(nome);
    if (!f) throw new Error(`Falta ${nome} dentro da cópia.`);
    return f();
  };
  const texto = async (nome: string) => new TextDecoder().decode(await ler(nome));
  const indice = JSON.parse(await texto("indice.json")) as Indice & { formato?: string };
  if (indice.formato !== FORMATO) throw new Error("Este arquivo não é uma cópia do site.");
  const enviar = async (url: string, body: BodyInit, tipo: string) => {
    const r = await pedir(url, { method: "POST", headers: { "content-type": tipo }, body });
    if (!r.ok) throw new Error(`Erro ${r.status}`);
  };

  const jaTem = new Set(((await (await pedir("/api/backup/indice")).json()) as Indice).fotos.map((f) => f.id));
  const fotos = indice.fotos.filter((f) => !jaTem.has(f.id));
  const total = fotos.length + indice.itens.reduce((s, i) => s + i.versions.length + 1, 0);
  let feito = 0;
  // Fotos antes das páginas: quando uma página voltar, as fotos dela já estarão no lugar.
  await emParalelo(fotos, 3, async (f) => {
    await enviar(`/api/restaurar?foto=${f.id}`, (await ler(`fotos/${f.id}`)) as BodyInit, f.contentType || "application/octet-stream");
    andamento(++feito, total, "Fotos");
  });
  for (const { artifact, versions } of indice.itens) {
    const parte = (x: object) => enviar("/api/restaurar", JSON.stringify({ artifacts: [{ artifact, ...x }] }), "application/json");
    for (const v of versions) {
      await parte({ versions: [{ ...v, code: await texto(arquivoDa(artifact, v)) }] });
      andamento(++feito, total, artifact.title);
    }
    await parte({ data: JSON.parse(await texto(`${pasta(artifact)}/dados.json`)) });
    andamento(++feito, total, artifact.title);
  }
  return { paginas: indice.itens.length, fotos: fotos.length };
}
