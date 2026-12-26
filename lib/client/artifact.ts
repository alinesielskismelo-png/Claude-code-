import type { Artifact } from "../types";

/**
 * Abre um artefato pedindo ao servidor só os metadados; o código da versão atual vem de um
 * endereço que o navegador guarda para sempre (uma versão salva nunca muda). Assim o código
 * do Painel só é baixado de novo quando sai uma versão nova.
 */
export async function loadArtifact(id: string): Promise<{ artifact: Artifact; code: string }> {
  const r = await fetch(`/api/artifacts/${id}?code=0`);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `Erro ${r.status}`);
  const artifact = j.artifact as Artifact;
  if (!artifact.currentVersionId) return { artifact, code: "" };
  const c = await fetch(`/api/artifacts/${id}/versions/${artifact.currentVersionId}?raw=1`);
  if (!c.ok) throw new Error(`Não consegui carregar o código (erro ${c.status}).`);
  return { artifact, code: await c.text() };
}
