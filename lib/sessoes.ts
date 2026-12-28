import { getStore } from "@/lib/store";

/**
 * "Sair dos outros aparelhos": sessões criadas antes do momento guardado em `sessoes-desde` deixam de valer.
 * A leitura fica na memória por alguns segundos, para não consultar o banco a cada pedido.
 */
const CHAVE = "sessoes-desde";
const VALIDADE_MS = 15_000;
let lido: { desde: number; em: number } | null = null;

export async function sessoesDesde(): Promise<number> {
  if (lido && Date.now() - lido.em < VALIDADE_MS) return lido.desde;
  try {
    lido = { desde: Number(await (await getStore()).getSetting(CHAVE)) || 0, em: Date.now() };
  } catch (e) {
    // Banco fora do ar: vale o último valor conhecido. A assinatura e a validade do cookie já foram conferidas.
    console.error(e);
  }
  return lido?.desde ?? 0;
}

export async function encerrarSessoes(): Promise<void> {
  const desde = Date.now();
  await (await getStore()).setSetting(CHAVE, String(desde));
  lido = { desde, em: Date.now() };
}
