import { secret } from "./auth.ts";

/** Cifra textos guardados no banco (AES-GCM, chave derivada do segredo do site e da finalidade). */
export function cofre(finalidade: string) {
  const chave = async () => {
    const raw = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${finalidade}:${secret()}`));
    return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
  };
  const b64 = (u: Uint8Array) => Buffer.from(u).toString("base64");
  const unb64 = (s: string) => new Uint8Array(Buffer.from(s, "base64"));
  return {
    async fechar(texto: string): Promise<string> {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await chave(), new TextEncoder().encode(texto));
      return `v1.${b64(iv)}.${b64(new Uint8Array(ct))}`;
    },
    /** null quando o segredo do site mudou ou o texto foi adulterado. */
    async abrir(fechado: string): Promise<string | null> {
      const [v, iv, ct] = fechado.split(".");
      if (v !== "v1" || !iv || !ct) return null;
      try {
        return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv) }, await chave(), unb64(ct)));
      } catch {
        return null;
      }
    },
  };
}
