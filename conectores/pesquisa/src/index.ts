#!/usr/bin/env node
/** Conector da Pesquisa em stdio: o Claude o abre no computador da pessoa e nada passa pela internet até ele. */
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { daPasta } from "./dados.js";
import { criarServidor } from "./servidor.js";

const pasta = process.env.PESQUISA_PASTA;
if (!pasta) {
  console.error("Falta a variável PESQUISA_PASTA: o caminho da pasta com base.json e estado.json.");
  process.exit(1);
}
// PESQUISA_HOJE fixa a data nos testes, para as contas de dias não mudarem.
const ler = daPasta(pasta, process.env.PESQUISA_HOJE);
serveStdio(() => criarServidor(ler));
console.error("pesquisa-mcp-server pronto (stdio, só leitura)");
