import { esvaziarFilas } from "@/lib/client/fila";

/**
 * Encerra a sessão e volta para a tela de senha. Antes, envia o que ainda não foi salvo; o que não der tempo
 * fica guardado no aparelho e vai na próxima abertura. Sem internet a sessão não encerra: falha, para quem chamou avisar.
 */
export async function sair(): Promise<void> {
  await esvaziarFilas();
  const r = await fetch("/api/logout", { method: "POST", signal: AbortSignal.timeout(10_000) });
  if (!r.ok) throw new Error("A sessão não foi encerrada.");
  // replace: o "voltar" do navegador não traz a página de volta.
  window.location.replace("/login");
}
