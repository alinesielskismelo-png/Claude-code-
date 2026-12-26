/** Lê a resposta multipart de um lote do Gmail. Cada parte volta na posição do pedido (Content-ID p<i>). */
export type BatchPart = { status: number; body: unknown };

export function parseBatch(text: string, contentType: string, count: number): (BatchPart | null)[] {
  const out: (BatchPart | null)[] = new Array(count).fill(null);
  const m = /boundary="?([^";]+)"?/i.exec(contentType);
  if (!m) return out;
  for (const part of text.split("--" + m[1])) {
    const id = /Content-ID:\s*<?response-p(\d+)>?/i.exec(part);
    const st = /HTTP\/[\d.]+\s+(\d{3})/.exec(part);
    if (!id || !st) continue;
    const i = Number(id[1]);
    const jsonStart = part.indexOf("{", st.index);
    let body: unknown = null;
    if (jsonStart >= 0) {
      try {
        body = JSON.parse(part.slice(jsonStart, part.lastIndexOf("}") + 1));
      } catch {
        body = null;
      }
    }
    if (i >= 0 && i < count) out[i] = { status: Number(st[1]), body };
  }
  return out;
}
