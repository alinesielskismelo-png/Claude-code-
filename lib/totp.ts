/**
 * Código de 6 dígitos que muda a cada 30 segundos (TOTP, RFC 6238), compatível com o Google Authenticator.
 * Só Web Crypto: funciona igual no Cloudflare, na Vercel e no computador.
 */
const PASSO = 30;
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32(bytes: Uint8Array): string {
  let out = "";
  let acc = 0;
  let bits = 0;
  for (const b of bytes) {
    acc = (acc << 8) | b;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      out += B32[(acc >> bits) & 31];
    }
    acc &= (1 << bits) - 1;
  }
  if (bits) out += B32[(acc << (5 - bits)) & 31];
  return out;
}

export function deBase32(texto: string): Uint8Array<ArrayBuffer> {
  const out: number[] = [];
  let acc = 0;
  let bits = 0;
  for (const c of texto.toUpperCase().replace(/[\s=]/g, "")) {
    const v = B32.indexOf(c);
    if (v < 0) throw new Error("chave base32 inválida");
    acc = (acc << 5) | v;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      out.push((acc >> bits) & 255);
    }
    acc &= (1 << bits) - 1;
  }
  return new Uint8Array(out);
}

export function novaChave(): string {
  return base32(crypto.getRandomValues(new Uint8Array(20)));
}

export const passoEm = (ms: number) => Math.floor(ms / 1000 / PASSO);

export async function codigoDoPasso(chave: string, passo: number): Promise<string> {
  const msg = new DataView(new ArrayBuffer(8));
  msg.setUint32(0, Math.floor(passo / 2 ** 32));
  msg.setUint32(4, passo >>> 0);
  const key = await crypto.subtle.importKey("raw", deBase32(chave), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const h = new Uint8Array(await crypto.subtle.sign("HMAC", key, msg.buffer));
  const o = h[h.length - 1] & 15;
  const n = ((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(n % 1_000_000).padStart(6, "0");
}

/**
 * Passo em que o código vale (atual, anterior ou próximo, para tolerar relógio um pouco fora), ou null.
 * `ultimo` é o último passo já usado: o mesmo código não entra duas vezes.
 */
export async function conferirCodigo(chave: string, codigo: string, agora = Date.now(), ultimo = -1): Promise<number | null> {
  if (!/^\d{6}$/.test(codigo)) return null;
  const p = passoEm(agora);
  let achado: number | null = null;
  for (const passo of [p - 1, p, p + 1]) {
    const certo = await codigoDoPasso(chave, passo);
    let dif = 0;
    for (let i = 0; i < 6; i++) dif |= certo.charCodeAt(i) ^ codigo.charCodeAt(i);
    if (dif === 0 && passo > ultimo && achado === null) achado = passo;
  }
  return achado;
}

export function enderecoOtp(chave: string, conta: string, emissor: string): string {
  const e = encodeURIComponent;
  return `otpauth://totp/${e(emissor)}:${e(conta)}?secret=${chave}&issuer=${e(emissor)}&algorithm=SHA1&digits=6&period=${PASSO}`;
}
