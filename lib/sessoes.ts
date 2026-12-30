import { getStore } from "@/lib/store";

/**
 * "Sair dos outros aparelhos": sessões criadas antes do momento guardado em `sessoes-desde` deixam de valer.
 * É lido a cada pedido (uma linha do banco), para o outro aparelho sair na hora.
 */
const CHAVE = "sessoes-desde";
let ultimo = 0;

export async function sessoesDesde(): Promise<number> {
  try {
    ultimo = Number(await (await getStore()).getSetting(CHAVE)) || 0;
  } catch (e) {
    // Banco fora do ar: vale o último valor conhecido. A assinatura e a validade do cookie já foram conferidas.
    console.error(e);
  }
  return ultimo;
}

export async function encerrarSessoes(): Promise<void> {
  const desde = Date.now();
  await (await getStore()).setSetting(CHAVE, String(desde));
  ultimo = desde;
}
