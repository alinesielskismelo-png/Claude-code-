/** Gera exemplo/base.json e exemplo/estado.json. Tudo é inventado: autores, títulos, citações e prazos. */
import { writeFileSync } from "node:fs";
const f = (id, e, k, t, a, n, i, r = "") => ({ id, e, k, t, a, n, i, l: `https://exemplo.test/${id}`, r });
const parte = (id, t, tem, falta, m) => ({ id, t, tem, falta, ...(m ? { m } : {}) });
const base = {
  PZOK: "2030-04-22",
  PRAZOS: [
    { id: "us-artigo", e: "us", d: "2030-04-12", t: "Enviar o artigo completo" },
    { id: "ic-fj", e: "ic", d: "2030-04-30", t: "Entregar a ficha do mês" },
    { id: "ic-rel", e: "ic", d: "2030-06-15", t: "Entregar o relatório parcial" },
    { id: "cg-ibd", e: "cg", d: "2030-03-20", t: "Submeter à revista" },
  ],
  TAREFAS: [
    { id: "s1", e: "us", t: "Combinar a leitura final com a orientadora" },
    { id: "s2", e: "cg", t: "Escolher a revista" },
    { id: "s3", e: "ic", t: "Organizar as pastas de leitura" },
  ],
  FONTES: [
    f("lei1", ["ic", "us", "cg"], "Lei", "Lei do Jardim Comunitário", "Brasil", "2011", "Garante hortas públicas em bairros sem feira.", "BRASIL. Lei do Jardim Comunitário. Brasília, DF, 2011."),
    f("lei2", ["ic"], "Lei", "Decreto das Cozinhas Solidárias", "Brasil", "2024", "Regula o repasse às cozinhas."),
    f("almeida", ["cg"], "Livro", "A mesa e a rua", "Rosa Almeida", "2018", "A fome organiza o dia de quem cuida.", "ALMEIDA, Rosa. A mesa e a rua. Goiânia: Editora Inventada, 2018."),
    f("bastos", ["us", "cg"], "Artigo", "Renda própria e recomeço", "Lia Bastos; Caio Nunes", "2021", "Sem renda própria, a saída vira retorno.", "BASTOS, Lia; NUNES, Caio. Renda própria e recomeço. Revista Inventada, v. 3, n. 1, p. 10-29, 2021."),
    f("costa", ["us"], "Artigo", "O caminho até o benefício", "Costa e outros", "2020", "O cadastro é a primeira barreira.", "COSTA, Ana; DIAS, Bia; ELIAS, Caio; FARIA, Davi. O caminho até o benefício. Revista Inventada, v. 2, p. 1-18, 2020."),
    f("inst", ["ic", "us"], "Dados", "Mapa das Feiras", "Instituto Fictício de Pesquisa", "2023", "Mostra os bairros sem oferta de alimento fresco."),
    f("tese", ["ic"], "Tese ou dissertação", "Hortas escolares no Cerrado", "Marina Prado", "2019", "Três escolas acompanhadas por um ano.", "PRADO, Marina. Hortas escolares no Cerrado. 2019. Tese (Doutorado). Universidade Inventada, Goiânia, 2019."),
    f("velha", ["cg"], "Site", "Página que saiu do catálogo", "", "2015", "Excluída pela pessoa."),
  ],
  FIC: {
    almeida: { x: "Explica por que comida e tempo andam juntos.", w: "fome; cuidado", par: ["p2"], dec: { cg: 1 } },
    bastos: { x: "Liga autonomia financeira e permanência.", w: "autonomia; dignidade", par: ["p3", "u2"], dec: { cg: 1, us: 1 } },
    costa: { w: "burocracia; acesso", par: ["u2"], dec: { us: 2 } },
  },
  IC: { titulo: "Hortas públicas e direito à alimentação", passosFicha: ["Preencher", "Assinar"], partes: [parte("r1", "Introdução", "Tema e recorte.", "O problema."), parte("r2", "Método", "", "Como as fontes foram escolhidas.")] },
  CG: { titulo: "Comer, cuidar e recomeçar", partes: [parte("p1", "Introdução", "A definição.", "A hipótese."), parte("p2", "Fome e tempo", "O capítulo do livro.", "A ligação com a lei."), parte("p3", "Autonomia", "Os dados de renda.", "O fecho.")] },
  US: { pergunta: "Quem consegue chegar ao benefício?", partes: [parte("u1", "Introdução", "", "Tudo.", 2), parte("u2", "Acesso", "O relato do cadastro.", "A comparação.", 6), parte("u3", "Conclusão", "", "Responder à pergunta.", 2)] },
};
const estado = {
  chk: { "pz:cg-ibd": 1, fj0: 1 },
  st: { "f:lei1": 2, "f:almeida": 3, "f:bastos": 1, "f:costa": 2, p1: 3, p2: 1, u2: 2 },
  apag: { velha: 1 },
  txt: {
    p1: "Comer é um ato diário.\n\nTambém é um direito.",
    p2: Array.from({ length: 60 }, (_, i) => `Parágrafo ${i + 1} do rascunho inventado. ${"Quem cuida da comida organiza as horas da casa e quase nunca as próprias. ".repeat(9).trim()}`).join("\n\n"),
    u2: "O cadastro pede documentos que muita gente perdeu na mudança.",
  },
  meta: { p2: 6000, u2: 900 },
  tarefas: [
    { id: "s1", e: "us", t: "Combinar a leitura final com a orientadora" },
    { id: "s2", e: "cg", t: "Escolher a revista", ok: true },
    { id: "s3", e: "ic", t: "Organizar as pastas de leitura" },
    { id: "z1", e: "us", t: "Conferir as páginas das citações de Bastos" },
  ],
  prazos: [{ id: "z9", e: "us", d: "2030-04-10", t: "Mandar a versão para revisão" }],
  fontes: [f("z5", ["us"], "Artigo", "Fila, senha e espera", "Joana Teles", "2022", "A espera como custo invisível.")],
  fic: {
    bastos: {
      cit: [
        { id: "c1", x: "sair de casa sem renda é adiar a volta", p: "14", g: "d" },
        { id: "c2", x: "A renda própria antecede a decisão de sair", p: "17", g: "i" },
        { id: "c3", x: "a dignidade começa na despensa", p: "21", g: "a", ap: "Moura, 1998" },
      ],
      dst: [{ id: "d1", x: "O retorno costuma ocorrer no segundo mês", p: "25", c: "am", n: "Comparar com o Mapa das Feiras" }],
    },
    costa: { dec: { us: 1 }, cit: [{ id: "c4", x: "o balcão decide antes da lei", p: "7", g: "d" }], com: [{ d: "2030-03-02", x: "Rever a tabela 2." }] },
    inst: { dec: { ic: 1 } }, tese: { dec: { ic: 1 } }, lei1: { dec: { us: 1, ic: 3 }, dst: [{ id: "d2", x: "toda horta terá água e sombra", p: "", c: "am", n: "" }] },
    z5: { dec: { us: 1 }, x: "Mede a fome de tempo.", dst: [{ id: "d3", x: "a senha vale mais que o nome", p: "3", c: "am", n: "" }] },
  },
  um_campo_que_ainda_nao_existe: { x: 1 },
};
for (const [n, v] of Object.entries({ base, estado })) writeFileSync(new URL(`../exemplo/${n}.json`, import.meta.url), JSON.stringify(v, null, 1) + "\n");
