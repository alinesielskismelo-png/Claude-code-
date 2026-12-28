/**
 * Lê os dados da Pesquisa e os devolve do jeito que a tela mostra.
 * base = conteúdo de partida que vem no código do Painel (window.PZ_DADOS);
 * estado = o que a pessoa mudou (documento pesquisaesp/estado, contrato em paineis/pesquisa/LEIAME.md).
 * As contas repetem as de paineis/pesquisa/pesquisa.js: se mudar lá, mudar aqui.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import * as z from "zod/v4";

export const AREAS = ["ic", "congresso", "fdrp"] as const;
export type Area = (typeof AREAS)[number];
export const NOME_AREA: Record<Area, string> = { ic: "Iniciação Científica", congresso: "Congresso", fdrp: "FDRP/USP" };
export const LEITURA = ["quero_ler", "lendo", "lida", "citada"] as const;
export const DECISAO = ["a_decidir", "vou_usar", "talvez", "nao_vou_usar"] as const;
export const SITUACAO_PARTE = ["a_escrever", "escrevendo", "com_a_orientadora", "pronta"] as const;
export const TIPO_CITACAO = ["direta", "indireta", "citacao_de_citacao"] as const;

const AREA_DA_SIGLA: Record<string, Area> = { ic: "ic", cg: "congresso", us: "fdrp" };
const TIPO_DA_SIGLA: Record<string, (typeof TIPO_CITACAO)[number]> = { d: "direta", i: "indireta", a: "citacao_de_citacao" };

// Um campo estranho vira vazio em vez de derrubar a leitura inteira: o estado tem dados de várias versões da tela.
const txt = z.union([z.string(), z.number().transform(String)]).catch("").default("");
// Campo da ficha: ausente quer dizer "não mudou", e aí vale o texto de partida.
const mudou = z.union([z.string(), z.number().transform(String)]).optional().catch(undefined);
const lista = <T extends z.ZodType>(item: T) =>
  z.array(z.unknown()).catch([]).default([]).transform((l) => l.flatMap((x) => { const r = item.safeParse(x); return r.success ? [r.data as z.output<T>] : []; }));
const mapa = <T extends z.ZodType>(item: T) =>
  z.record(z.string(), z.unknown()).catch({}).default({}).transform((m) => {
    const o: Record<string, z.output<T>> = {};
    for (const [k, v] of Object.entries(m)) { const r = item.safeParse(v); if (r.success) o[k] = r.data as z.output<T>; }
    return o;
  });

const Fonte = z.object({ id: z.string(), e: z.array(z.string()).catch([]), k: txt, t: txt, a: txt, n: txt, i: txt, l: txt, r: txt });
const Prazo = z.object({ id: z.string(), e: z.string(), d: z.string(), t: txt });
const Tarefa = z.object({ id: z.string(), e: z.string(), t: txt, ok: z.unknown().optional() });
const Parte = z.object({ id: z.string(), t: txt, tem: txt, falta: txt });
const Citacao = z.object({ x: txt, p: txt, g: txt, ap: txt, v: txt });
const Destaque = z.object({ x: txt, p: txt, n: txt });
const Ficha = z.object({
  t: mudou, a: mudou, n: mudou, k: mudou, r: mudou, i: mudou, l: mudou, w: mudou, x: mudou, mot: mudou,
  e: z.array(z.string()).optional().catch(undefined),
  par: z.array(z.string()).optional().catch(undefined),
  dec: mapa(z.coerce.number()), cit: lista(Citacao), dst: lista(Destaque), com: lista(z.object({ d: txt, x: txt })),
});
const AreaBase = z.object({ titulo: txt, pergunta: txt, partes: lista(Parte), passosFicha: lista(z.string()) });

const Base = z.object({
  PZOK: z.string().optional(),
  PRAZOS: lista(Prazo), TAREFAS: lista(Tarefa), FONTES: lista(Fonte), FIC: mapa(Ficha),
  IC: AreaBase, CG: AreaBase, US: AreaBase,
});
const Estado = z.object({
  chk: mapa(z.unknown()), st: mapa(z.unknown()), apag: mapa(z.unknown()), txt: mapa(z.string()), meta: mapa(z.coerce.number()),
  fontes: lista(Fonte), prazos: lista(Prazo), tarefas: z.array(z.unknown()).nullish().catch(null), fic: mapa(Ficha),
});

export interface Trecho { fonte_id: string; fonte: string; tipo: "destaque" | (typeof TIPO_CITACAO)[number]; texto: string; pagina: string; nota: string; como_citar: string }
export interface FonteLida {
  id: string; titulo: string; autoria: string; ano: string; categoria: string; areas: Area[]; leitura: (typeof LEITURA)[number];
  decisao: Partial<Record<Area, (typeof DECISAO)[number]>>; ideia_central: string; conexao_com_o_tema: string; palavras_chave: string;
  motivo_da_decisao: string; onde_entra: { area: Area; parte_id: string; parte: string }[]; referencia_abnt: string; link: string;
  comentarios: string[]; trechos: Trecho[];
}
export interface ParteLida { area: Area; id: string; ordem: number; titulo: string; situacao: (typeof SITUACAO_PARTE)[number]; ja_tem: string; falta_escrever: string; palavras: number; meta_de_palavras: number | null; rascunho: string }
export interface Pesquisa {
  hoje: string;
  prazos: { id: string; area: Area; data: string; titulo: string; dias: number }[];
  tarefas: { id: string; area: Area; titulo: string; concluida: boolean }[];
  fontes: FonteLida[];
  partes: ParteLida[];
  titulos: Record<Area, string>;
}

const palavras = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);
const dias = (a: string, b: string) => Math.round((Date.parse(b + "T12:00Z") - Date.parse(a + "T12:00Z")) / 864e5);
export const hojeEmBrasilia = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());

const INSTITUICAO = /^(instituto|conselho|tribunal|minist|secretaria|universidade|funda|ag[êe]ncia|organiza|comiss|governo|prefeitura|associa)/i;
function sobrenomes(autoria: string): string[] {
  const a = autoria.trim();
  if (!a) return [];
  if (INSTITUICAO.test(a)) return [a.toUpperCase()];
  const outros = /\s+(e outr[oa]s|et al\.?)$/i;
  const limpo = a.replace(outros, "");
  const nomes = (limpo.includes(";") || /^[A-ZÀ-Ý' -]{2,},/.test(limpo)
    ? limpo.split(";").map((x) => x.split(",")[0].trim())
    : limpo.split(/\s*,\s*|\s+e\s+/).map((x) => /(\S+(\s+(júnior|jr\.?|filho|neto|sobrinho))?)$/i.exec(x.trim())?.[1] ?? x)
  ).filter(Boolean).map((x) => x.toUpperCase());
  return outros.test(a) && nomes.length ? [nomes[0] + " et al."] : nomes;
}
/** Chamada no texto, em ABNT: (SOBRENOME, 2018, p. 5). */
function chamada(f: { r: string; a: string; t: string; n: string }, pagina: string): string {
  let nomes: string[] = [];
  for (const x of f.r.split(";")) { const m = /^\s*([A-ZÀ-Ý’'\- ]{2,}),/.exec(x); if (!m) break; nomes.push(m[1].trim()); }
  if (!nomes.length) { const m = /^([A-ZÀ-Ý ]{3,})\./.exec(f.r); if (m) nomes = [m[1]]; }
  if (!nomes.length) nomes = sobrenomes(f.a);
  if (!nomes.length) nomes = [f.t.toUpperCase()];
  return `(${nomes.length > 3 ? nomes[0] + " et al." : nomes.join("; ")}${f.n ? ", " + f.n : ""}${pagina ? ", p. " + pagina : ""})`;
}

export function montar(baseCrua: unknown, estadoCru: unknown, hoje = hojeEmBrasilia()): Pesquisa {
  const b = Base.parse(baseCrua);
  const s = Estado.parse(estadoCru ?? {});
  const area = (sigla: string): Area | undefined => AREA_DA_SIGLA[sigla];
  const situacao = <T extends readonly string[]>(nomes: T, chave: string): T[number] => nomes[Number(s.st[chave] ?? 0)] ?? nomes[0];

  const partes: ParteLida[] = (["ic", "cg", "us"] as const).flatMap((sigla) =>
    b[sigla.toUpperCase() as "IC" | "CG" | "US"].partes.map((p, i) => ({
      area: AREA_DA_SIGLA[sigla], id: p.id, ordem: i + 1, titulo: p.t, situacao: situacao(SITUACAO_PARTE, p.id), ja_tem: p.tem, falta_escrever: p.falta,
      palavras: palavras(s.txt[p.id] ?? ""), meta_de_palavras: s.meta[p.id] || null, rascunho: s.txt[p.id] ?? "",
    })),
  );

  const fontes: FonteLida[] = [...b.FONTES, ...s.fontes].filter((f) => !s.apag[f.id]).map((orig) => {
    const sua = s.fic[orig.id];
    const pronta = b.FIC[orig.id];
    const f = { ...orig };
    for (const k of ["t", "a", "n", "k", "r", "i", "l"] as const) if (sua?.[k] != null) f[k] = sua[k];
    if (sua?.e) f.e = sua.e;
    const campo = (k: "w" | "x" | "mot") => sua?.[k] ?? pronta?.[k] ?? "";
    const areas = f.e.flatMap((e) => area(e) ?? []);
    const ondeEntra = sua?.par ?? pronta?.par ?? [];
    const trecho = (tipo: Trecho["tipo"], c: { x: string; p: string }, nota: string, como: string): Trecho =>
      ({ fonte_id: f.id, fonte: f.t, tipo, texto: c.x, pagina: c.p, nota, como_citar: como });
    return {
      id: f.id, titulo: f.t, autoria: f.a, ano: f.n, categoria: f.k, areas, leitura: situacao(LEITURA, "f:" + f.id),
      decisao: Object.fromEntries(f.e.filter(area).map((e) => [area(e), DECISAO[sua?.dec[e] ?? pronta?.dec[e] ?? 0] ?? DECISAO[0]])),
      ideia_central: f.i, conexao_com_o_tema: campo("x"), palavras_chave: campo("w"), motivo_da_decisao: campo("mot"),
      onde_entra: partes.filter((p) => areas.includes(p.area) && ondeEntra.includes(p.id)).map((p) => ({ area: p.area, parte_id: p.id, parte: p.titulo })),
      referencia_abnt: f.r, link: f.l, comentarios: (sua?.com ?? []).map((c) => (c.d ? c.d + ": " : "") + c.x),
      trechos: [
        ...(sua?.cit ?? []).map((c) => {
          const ch = chamada(f, c.p);
          const como = c.g === "i" ? `${c.x} ${ch}` : `“${c.x}” ${c.g === "a" && c.ap ? `(${c.ap.toUpperCase()} apud ${ch.slice(1)}` : ch}`;
          return trecho(TIPO_DA_SIGLA[c.g] ?? "direta", c, "", como);
        }),
        ...(sua?.dst ?? []).map((d) => trecho("destaque", d, d.n, "")),
      ],
    };
  });

  const artigoEnviado = Boolean(s.chk["pz:us-artigo"] || s.chk.e6);
  const fichaPronta = b.IC.passosFicha.length > 0 && b.IC.passosFicha.every((_, i) => s.chk["fj" + i]);
  const prazos = [...b.PRAZOS.filter((p) => !s.apag[p.id]), ...s.prazos].flatMap((p) => {
    const a = area(p.e);
    if (!a || s.chk["pz:" + p.id] || (p.id === "us-artigo" && artigoEnviado) || (p.id === "ic-fj" && fichaPronta)) return [];
    const confirmada = p.id === "us-artigo" ? b.PZOK ?? s.st.prazoUs : p.id === "ic-fj" ? s.st.dtFicha : undefined;
    const data = typeof confirmada === "string" && confirmada ? confirmada : p.d;
    return dias(hoje, data) >= 0 ? [{ id: p.id, area: a, data, titulo: p.t, dias: dias(hoje, data) }] : [];
  }).sort((x, y) => x.data.localeCompare(y.data));

  const tarefas = (s.tarefas ? lista(Tarefa).parse(s.tarefas) : b.TAREFAS).flatMap((x) => {
    const a = area(x.e);
    return a ? [{ id: x.id, area: a, titulo: x.t, concluida: Boolean(x.ok) }] : [];
  });
  return { hoje, prazos, tarefas, fontes, partes, titulos: { ic: b.IC.titulo, congresso: b.CG.titulo, fdrp: b.US.titulo || b.US.pergunta } };
}

/** Lê base.json e estado.json de uma pasta. Relê a cada pedido: o arquivo pode ter sido trocado. */
export function daPasta(pasta: string, hoje?: string): () => Promise<Pesquisa> {
  const json = async (nome: string, obrigatorio: boolean): Promise<unknown> => {
    let texto: string;
    try { texto = await readFile(join(pasta, nome), "utf8"); }
    catch (e) {
      if (!obrigatorio && (e as NodeJS.ErrnoException).code === "ENOENT") return {};
      throw new Error(`Não encontrei ${nome} na pasta da Pesquisa. Confira a variável PESQUISA_PASTA.`);
    }
    try { return JSON.parse(texto); } catch { throw new Error(`O arquivo ${nome} está incompleto ou corrompido. Exporte os dados da Pesquisa de novo.`); }
  };
  return async () => montar(await json("base.json", true), await json("estado.json", false), hoje);
}
