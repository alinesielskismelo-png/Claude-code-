/**
 * Guarda a cópia de segurança no Google Drive da Aline, em pedaços (o navegador manda, o site repassa).
 * A permissão drive.file só alcança arquivos criados por este site: ele não consegue mexer no resto do Drive.
 */
import { GwsError, accessToken } from "./account";
import { sessaoValida } from "./sessaoDrive";

const PASTA = "Cópias do Sielskis Workspace";
const API = "https://www.googleapis.com/drive/v3/files";
const ENVIO = "https://www.googleapis.com/upload/drive/v3/files";

async function falha(r: Response): Promise<GwsError> {
  const t = await r.text().catch(() => "");
  if (r.status === 401) return new GwsError("needs_reauth", "A conexão com o Google venceu.");
  if (r.status === 403 && /storageQuota/i.test(t)) return new GwsError("sem_espaco", "Seu Google Drive está sem espaço para esta cópia.");
  if (r.status === 403 && /insufficient|scope/i.test(t)) return new GwsError("not_granted", "Falta permissão para salvar no Google Drive.");
  console.error("drive", r.status, t.slice(0, 300));
  return new GwsError("server_unavailable", "O Google Drive não respondeu. Tente de novo.");
}

async function pasta(auth: Record<string, string>): Promise<string> {
  const q = `name = '${PASTA}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
  const r = await fetch(`${API}?${new URLSearchParams({ q, fields: "files(id)", pageSize: "1" })}`, { headers: auth });
  if (!r.ok) throw await falha(r);
  const achada = ((await r.json()) as { files?: { id: string }[] }).files?.[0]?.id;
  if (achada) return achada;
  const c = await fetch(`${API}?fields=id`, {
    method: "POST",
    headers: { ...auth, "content-type": "application/json" },
    body: JSON.stringify({ name: PASTA, mimeType: "application/vnd.google-apps.folder" }),
  });
  if (!c.ok) throw await falha(c);
  return ((await c.json()) as { id: string }).id;
}

/** Abre o envio e devolve o endereço dele, que só serve para este arquivo. */
export async function abrirEnvio(nome: string, tamanho: number): Promise<string> {
  const auth = { authorization: `Bearer ${await accessToken()}` };
  const r = await fetch(`${ENVIO}?uploadType=resumable&fields=size,webViewLink`, {
    method: "POST",
    headers: {
      ...auth,
      "content-type": "application/json; charset=UTF-8",
      "x-upload-content-type": "application/zip",
      "x-upload-content-length": String(tamanho),
    },
    body: JSON.stringify({ name: nome, parents: [await pasta(auth)] }),
  });
  if (!r.ok) throw await falha(r);
  const sessao = r.headers.get("location");
  if (!sessao || !sessaoValida(sessao)) throw new GwsError("server_unavailable", "O Google Drive não respondeu. Tente de novo.");
  return sessao;
}

/** Manda um pedaço; vazio, só pergunta até onde chegou. */
export async function enviarPedaco(sessao: string, dado: ArrayBuffer, de: number, total: number): Promise<{ recebido: number; pronto: boolean; link?: string }> {
  const faixa = dado.byteLength ? `bytes ${de}-${de + dado.byteLength - 1}/${total}` : `bytes */${total}`;
  const r = await fetch(sessao, { method: "PUT", headers: { "content-range": faixa }, body: dado, redirect: "manual" });
  if (r.status === 308) {
    const ate = r.headers.get("range")?.match(/-(\d+)$/)?.[1];
    return { recebido: ate ? Number(ate) + 1 : 0, pronto: false };
  }
  if (!r.ok) throw await falha(r);
  const a = (await r.json()) as { size?: string; webViewLink?: string };
  if (Number(a.size) !== total) throw new GwsError("server_unavailable", "A cópia chegou incompleta ao Google Drive. Tente de novo.");
  return { recebido: total, pronto: true, link: a.webViewLink };
}
