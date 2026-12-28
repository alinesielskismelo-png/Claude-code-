/** O site só repassa pedaços para o envio do Drive, nunca para outro endereço. */
export function sessaoValida(s: string): boolean {
  try {
    const u = new URL(s);
    return u.origin === "https://www.googleapis.com" && u.pathname === "/upload/drive/v3/files" && u.searchParams.has("upload_id") && !u.username;
  } catch {
    return false;
  }
}
