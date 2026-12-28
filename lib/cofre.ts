import { secret } from "./auth.ts";
import type { Store } from "./store/types";

type Guarda = Pick<Store, "getSetting" | "setSetting">;

/** O segredo de quando ele era a própria senha: só serve para ler o que foi cifrado antes de SESSION_SECRET existir. */
const segredoAntigo = () => (process.env.SESSION_SECRET && process.env.APP_PASSWORD ? `pw:${process.env.APP_PASSWORD}` : null);

/** Cifra textos guardados no banco (AES-GCM, chave derivada do segredo do site e da finalidade). */
export function cofre(finalidade: string) {
  const chave = async (segredo: string) => {
    const raw = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${finalidade}:${segredo}`));
    return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
  };
  const b64 = (u: Uint8Array) => Buffer.from(u).toString("base64");
  const unb64 = (s: string) => new Uint8Array(Buffer.from(s, "base64"));
  const tentar = async (fechado: string, segredo: string): Promise<string | null> => {
    const [v, iv, ct] = fechado.split(".");
    if (v !== "v1" || !iv || !ct) return null;
    try {
      return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv) }, await chave(segredo), unb64(ct)));
    } catch {
      return null;
    }
  };
  const fechar = async (texto: string): Promise<string> => {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await chave(secret()), new TextEncoder().encode(texto));
    return `v1.${b64(iv)}.${b64(new Uint8Array(ct))}`;
  };

  /**
   * Lê a configuração `nome` do banco e decifra. O que ainda estiver com o segredo antigo é regravado com o novo
   * na mesma hora; depois disso, trocar a senha de entrada não afeta mais nada do que está guardado.
   * null quando não existe, quando o segredo do site mudou ou quando o texto foi adulterado.
   */
  const ler = async (db: Guarda, nome: string): Promise<string | null> => {
    const fechado = await db.getSetting(nome);
    if (!fechado) return null;
    const texto = await tentar(fechado, secret());
    if (texto !== null) return texto;
    const antigo = segredoAntigo();
    const recuperado = antigo && (await tentar(fechado, antigo));
    if (!recuperado) return null;
    try {
      const novo = await fechar(recuperado);
      // Só regrava se ninguém apagou ou trocou o valor nesse meio-tempo.
      if ((await db.getSetting(nome)) === fechado) await db.setSetting(nome, novo);
    } catch (e) {
      console.error(e); // a leitura já deu certo: a próxima tenta regravar
    }
    return recuperado;
  };

  return { fechar, ler };
}
