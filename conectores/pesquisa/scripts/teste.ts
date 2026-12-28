/** Abre o conector construído e usa as ferramentas como o Claude usaria. Sai com erro se algo falhar. Uso: npm run teste */
import { strict as assert } from "node:assert";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { getDefaultEnvironment, StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { createMcpHandler } from "@modelcontextprotocol/server";
import { montar } from "../dist/dados.js";
import { daPasta } from "../dist/pasta.js";
import { criarServidor } from "../dist/servidor.js";

const HOJE = "2030-04-01";
async function abrir(pasta: string) {
  const c = new Client({ name: "teste", version: "1.0.0" });
  await c.connect(new StdioClientTransport({ command: "node", args: ["dist/index.js"], stderr: "ignore", env: { ...getDefaultEnvironment(), PESQUISA_PASTA: pasta, PESQUISA_HOJE: HOJE } }));
  return c;
}
const c = await abrir("exemplo");
const chama = async (name: string, args: Record<string, unknown> = {}) => {
  const r = await c.callTool({ name, arguments: args });
  return { erro: r.isError === true, texto: (r.content as { text: string }[])[0].text, dados: r.structuredContent as any };
};
const json = async (name: string, args: Record<string, unknown> = {}) => {
  const r = await chama(name, { ...args, formato: "json" });
  assert.ok(!r.erro, `${name}: ${r.texto}`);
  assert.deepEqual(JSON.parse(r.texto), r.dados, `${name}: texto e dados iguais`);
  return r.dados;
};
const testes: [string, () => Promise<void> | void][] = [
  ["as sete ferramentas, todas só de leitura", async () => {
    const { tools } = await c.listTools();
    assert.equal(tools.length, 7);
    for (const t of tools) { assert.match(t.name, /^pesquisa_/); assert.equal(t.annotations?.readOnlyHint, true); assert.ok(t.title && t.description); }
  }],
  ["panorama: prazo confirmado, feito e adicionado", async () => {
    const us = (await json("pesquisa_ver_panorama", { area: "fdrp" })).areas[0];
    assert.deepEqual(us.prazos.map((x: any) => [x.data, x.dias]), [["2030-04-10", 9], ["2030-04-22", 21]]);
    assert.deepEqual(us.fontes, { a_decidir: 1, vou_usar: 4, talvez: 0, nao_vou_usar: 0 });
    const todas = await json("pesquisa_ver_panorama");
    assert.equal(todas.areas[1].prazos.length, 0, "prazo marcado como feito sai");
    assert.match((await chama("pesquisa_ver_panorama")).texto, /22\/04\/2030 \(em 21 dias\)/);
  }],
  ["fontes: filtros, acento, excluída e páginas", async () => {
    assert.equal((await json("pesquisa_buscar_fontes")).total, 8);
    assert.deepEqual((await json("pesquisa_buscar_fontes", { busca: "FOME cartao" })).fontes, []);
    assert.deepEqual((await json("pesquisa_buscar_fontes", { busca: "ficticio" })).fontes.map((f: any) => f.id), ["inst"]);
    assert.deepEqual((await json("pesquisa_buscar_fontes", { area: "ic", decisao: "nao_vou_usar" })).fontes.map((f: any) => f.id), ["lei1"]);
    const p1 = await json("pesquisa_buscar_fontes", { limite: 5 });
    const p2 = await json("pesquisa_buscar_fontes", { limite: 5, inicio: p1.next_offset });
    assert.equal(new Set([...p1.fontes, ...p2.fontes].map((f: any) => f.id)).size, 8);
    assert.equal(p2.has_more, false);
  }],
  ["ficha: a mudança da pessoa vale mais que a de partida", async () => {
    const f = await json("pesquisa_ver_fonte", { fonte_id: "costa" });
    assert.equal(f.decisao.fdrp, "vou_usar");
    assert.equal(f.palavras_chave, "burocracia; acesso");
    assert.equal(f.trechos[0].como_citar, "“o balcão decide antes da lei” (COSTA et al., 2020, p. 7)");
  }],
  ["trechos: três tipos de citação e destaque", async () => {
    const t = (await json("pesquisa_buscar_trechos", { fonte_id: "bastos" })).trechos;
    assert.deepEqual(t.map((x: any) => x.como_citar), [
      "“sair de casa sem renda é adiar a volta” (BASTOS; NUNES, 2021, p. 14)",
      "A renda própria antecede a decisão de sair (BASTOS; NUNES, 2021, p. 17)",
      "“a dignidade começa na despensa” (MOURA, 1998 apud BASTOS; NUNES, 2021, p. 21)", "",
    ]);
    assert.equal((await json("pesquisa_buscar_trechos", { tipo: "citacao" })).total, 4);
    assert.equal((await json("pesquisa_buscar_trechos", { tipo: "destaque", area: "fdrp" })).total, 3);
  }],
  ["rascunho longo vem inteiro, em pedaços, sem cortar parágrafo", async () => {
    const juntos: string[] = [];
    let inicio = 0, voltas = 0;
    for (;;) {
      const r = await json("pesquisa_ler_rascunho", { parte_id: "p2", inicio });
      assert.ok(JSON.stringify(r).length <= 25_000);
      juntos.push(r.texto); voltas++;
      if (!r.has_more) break;
      inicio = r.next_offset;
    }
    assert.ok(voltas > 1);
    assert.equal(juntos.join("\n\n"), JSON.parse(readFileSync("exemplo/estado.json", "utf8")).txt.p2);
    assert.match((await chama("pesquisa_ler_rascunho", { parte_id: "u3" })).texto, /Ainda não há nada escrito/);
  }],
  ["referências: ordem alfabética e o que falta", async () => {
    const r = await json("pesquisa_montar_referencias", { area: "fdrp" });
    assert.deepEqual(r.referencias.map((x: string) => x.split(/[,.]/)[0]), ["BASTOS", "BRASIL", "COSTA"]);
    assert.deepEqual(r.sem_referencia.map((x: any) => x.id), ["z5"]);
  }],
  ["tarefas", async () => {
    assert.equal((await json("pesquisa_listar_tarefas")).total, 3);
    assert.equal((await json("pesquisa_listar_tarefas", { situacao: "concluidas" })).tarefas[0].id, "s2");
  }],
  ["erros dizem o que fazer", async () => {
    for (const [n, a, re] of [
      ["pesquisa_ver_fonte", { fonte_id: "nada" }, /pesquisa_buscar_fontes/], ["pesquisa_ler_rascunho", { parte_id: "p99" }, /p1 \(Congresso/],
      ["pesquisa_ler_rascunho", { parte_id: "p1", inicio: 50 }, /inicio menor/], ["pesquisa_buscar_fontes", { area: "tcc" }, /area/], ["pesquisa_buscar_fontes", { apagar: true }, /apagar/],
    ] as const) { const r = await chama(n, a); assert.ok(r.erro, `${n} deveria recusar`); assert.match(r.texto, re); }
  }],
  ["pasta sem estado, arquivo quebrado e campo estranho", async () => {
    const pasta = mkdtempSync(join(tmpdir(), "pesquisa-"));
    writeFileSync(join(pasta, "base.json"), readFileSync("exemplo/base.json"));
    const d = await abrir(pasta);
    const r1 = await d.callTool({ name: "pesquisa_buscar_fontes", arguments: { formato: "json" } });
    assert.equal((r1.structuredContent as any).total, 8);
    writeFileSync(join(pasta, "estado.json"), "{\"fontes\":[");
    const r2 = await d.callTool({ name: "pesquisa_ver_panorama", arguments: {} });
    assert.ok(r2.isError); assert.match((r2.content as any)[0].text, /estado\.json está incompleto/);
    writeFileSync(join(pasta, "estado.json"), JSON.stringify({ fontes: [null, 3, { id: "ok", e: ["us"], t: "Boa" }], fic: { lei1: "x" }, tarefas: "y", txt: null }));
    const r3 = await d.callTool({ name: "pesquisa_buscar_fontes", arguments: { formato: "json" } });
    assert.equal((r3.structuredContent as any).total, 9);
    await d.close();
  }],
  ["o mesmo servidor atende por HTTP (caminho para o site)", async () => {
    const h = createMcpHandler(() => criarServidor(daPasta("exemplo", HOJE)));
    const w = new Client({ name: "teste-http", version: "1.0.0" });
    await w.connect(new StreamableHTTPClientTransport(new URL("http://teste.local/mcp"), { fetch: (u, i) => h.fetch(new Request(u, i)) }));
    const rs = await Promise.all(["p1", "u2", "p3"].map((parte_id) => w.callTool({ name: "pesquisa_ler_rascunho", arguments: { parte_id, formato: "json" } })));
    assert.deepEqual(rs.map((r) => (r.structuredContent as any).id), ["p1", "u2", "p3"]);
    await w.close();
  }],
  // As contas do conector têm de ser as da tela: roda as funções de pesquisa.js com os mesmos dados e compara.
  ["mesmo resultado que a tela", () => {
    const js = readFileSync("../../paineis/pesquisa/pesquisa.js", "utf8").split("\n");
    const pega = (n: string) => { const i = js.findIndex((l) => l.startsWith(`function ${n}(`)); assert.ok(i >= 0, `função ${n} sumiu de pesquisa.js`); let s = js[i]; for (let j = i + 1; j < js.length && /^\s/.test(js[j]); j++) s += "\n" + js[j]; return s; };
    const nomes = ["usPrazo", "fimUs", "prazos", "fontes", "tarefas", "fg", "fv", "decF", "parF", "citF", "sobren", "citaF", "citTx", "iso", "dt", "dias"];
    const cam = js.find((l) => l.startsWith("var CAM="))!;
    for (const [pasta, ler] of [["exemplo", (n: string) => JSON.parse(readFileSync(`exemplo/${n}.json`, "utf8"))], ...(process.env.PESQUISA_REAL ? [[process.env.PESQUISA_REAL, (n: string) => JSON.parse(readFileSync(join(process.env.PESQUISA_REAL!, `${n}.json`), "utf8"))] as const] : [])] as const) {
      const base = ler("base"), estado = ler("estado");
      const HOJE = pasta === "exemplo" ? "2030-04-01" : "2026-12-28";
      const vazio = { chk: {}, st: {}, apag: {}, txt: {}, fontes: [], prazos: [], fic: {}, tarefas: null };
      const tela = new Function("D", "S", "HOJE", `var G={ft:{}};function ag(){return[]}function hoje(){return new Date(HOJE+"T12:00")}${cam}\n${nomes.map(pega).join("\n")}
        return {prazos:prazos().map(p=>[p.id,p.d,dias(p.d)]),tarefas:tarefas().map(t=>[t.id,!!t.ok]),fontes:fontes().map(f=>({id:f.id,t:f.t,dec:f.e.map(e=>decF(f,e)),par:parF(f.id),x:fv(f.id,"x"),cit:citF(f.id).map(c=>citTx(f,c))}))}`)(base, { ...vazio, ...estado }, HOJE);
      const nosso = montar(base, estado, HOJE);
      assert.deepEqual(nosso.prazos.map((p) => [p.id, p.data, p.dias]), tela.prazos, pasta);
      assert.deepEqual(nosso.tarefas.map((t) => [t.id, t.concluida]), tela.tarefas, pasta);
      const DEC = ["a_decidir", "vou_usar", "talvez", "nao_vou_usar"];
      assert.deepEqual(nosso.fontes.map((f) => ({ id: f.id, t: f.titulo, dec: Object.values(f.decisao), x: f.conexao_com_o_tema, cit: f.trechos.filter((c) => c.tipo !== "destaque").map((c) => c.como_citar) })),
        tela.fontes.map((f: any) => ({ id: f.id, t: f.t, dec: f.dec.map((d: number) => DEC[d]), x: f.x, cit: f.cit })), pasta);
      console.log(`   ${pasta === "exemplo" ? "exemplo" : "dados reais"}: ${nosso.fontes.length} fontes, ${nosso.prazos.length} prazos, ${nosso.tarefas.length} tarefas iguais`);
    }
  }],
];
let falhas = 0;
for (const [nome, t] of testes) { try { await t(); console.log("ok  " + nome); } catch (e) { falhas++; console.log("FALHOU  " + nome + "\n" + (e as Error).message.slice(0, 900)); } }
await c.close();
console.log(`${testes.length} testes, ${falhas} falhas`);
process.exit(falhas ? 1 : 0);
