/**
 * Confere as respostas de avaliacao/perguntas.xml resolvendo cada pergunta só com as ferramentas do conector.
 * Não mede um modelo: garante que a resposta certa está ao alcance e não mudou. Uso: npm run avaliacao
 */
import { readFileSync } from "node:fs";
import { Client } from "@modelcontextprotocol/client";
import { getDefaultEnvironment, StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const c = new Client({ name: "avaliacao", version: "1.0.0" });
await c.connect(new StdioClientTransport({ command: "node", args: ["dist/index.js"], stderr: "ignore", env: { ...getDefaultEnvironment(), PESQUISA_PASTA: "exemplo", PESQUISA_HOJE: "2030-04-01" } }));
const usa = async (n: string, a: Record<string, unknown> = {}) => {
  const r = await c.callTool({ name: "pesquisa_" + n, arguments: { ...a, formato: "json" } });
  if (r.isError) throw new Error(JSON.stringify(r.content));
  return r.structuredContent as any;
};
const fichas = async () => Promise.all((await usa("buscar_fontes", { limite: 100 })).fontes.map((f: any) => usa("ver_fonte", { fonte_id: f.id }))) as Promise<any[]>;
const solucoes: (() => Promise<unknown>)[] = [
  async () => (await usa("montar_referencias", { area: "fdrp" })).sem_referencia[0].titulo,
  async () => {
    const lei = (await usa("buscar_fontes", { categoria: "Lei", decisao: "nao_vou_usar" })).fontes[0];
    const area = Object.keys(lei.decisao).find((a) => lei.decisao[a] === "nao_vou_usar");
    const p = (await usa("ver_panorama", { area })).areas[0].prazos;
    return p.at(-1).dias - p[0].dias;
  },
  async () => /\(([^)]+?) apud/.exec((await usa("buscar_trechos", { tipo: "citacao_de_citacao" })).trechos[0].como_citar)![1].replace(/^(.)(\S*),/, (_, a, b) => a + b.toLowerCase() + ","),
  async () => { const p = (await usa("ver_panorama", { area: "fdrp" })).areas[0].partes.find((x: any) => x.situacao === "com_a_orientadora"); return p.meta_de_palavras - p.palavras; },
  async () => (await fichas()).find((f) => new Set(f.onde_entra.map((o: any) => o.area)).size === 2).titulo,
  async () => {
    const nota = (await usa("buscar_trechos", { tipo: "destaque", busca: "comparar" })).trechos[0].nota;
    return (await usa("buscar_fontes", { limite: 100 })).fontes.find((f: any) => nota.includes(f.titulo)).autoria;
  },
  async () => (await fichas()).find((f) => f.comentarios.some((x: string) => x.includes("tabela"))).trechos[0].pagina,
  async () => {
    const f = (await usa("ver_panorama")).areas.map((a: any) => a.partes.filter((p: any) => p.situacao === "pronta").length / a.partes.length);
    return "ABC"[f.indexOf(Math.max(...f))];
  },
  async () => (await fichas()).find((f) => f.leitura !== "lida" && f.leitura !== "citada" && f.trechos.some((t: any) => t.tipo !== "destaque")).ano,
  async () => {
    const maior = (await usa("ver_panorama", { area: "congresso" })).areas[0].partes.sort((a: any, b: any) => b.palavras - a.palavras)[0];
    let r = await usa("ler_rascunho", { parte_id: maior.id });
    while (r.has_more) r = await usa("ler_rascunho", { parte_id: maior.id, inicio: r.next_offset });
    return /Parágrafo (\d+)/.exec(r.texto.split("\n\n").at(-1))![1];
  },
];
const xml = readFileSync("avaliacao/perguntas.xml", "utf8");
const esperadas = [...xml.matchAll(/<answer>(.*?)<\/answer>/g)].map((m) => m[1]);
let falhas = 0;
for (const [i, s] of solucoes.entries()) { const r = String(await s()); const ok = r === esperadas[i]; if (!ok) falhas++; console.log(`${ok ? "ok " : "FALHOU"} ${i + 1}. ${r}${ok ? "" : ` (esperado: ${esperadas[i]})`}`); }
await c.close();
console.log(`${solucoes.length} perguntas, ${falhas} falhas`);
process.exit(falhas || solucoes.length !== esperadas.length ? 1 : 0);
