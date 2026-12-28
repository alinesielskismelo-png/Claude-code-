/** Leitura e escrita de .zip sem compressão (fotos já vêm comprimidas). Até 4 GB e 65 mil arquivos. */
const TABELA = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});

export function crc32(b: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = TABELA[(c ^ b[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const LIMITE = 0xffffffff;

export class ZipNovo {
  private partes: Blob[] = [];
  private indice: Uint8Array[] = [];
  private tamanho = 0;

  add(nome: string, dado: Uint8Array | string) {
    const b = typeof dado === "string" ? new TextEncoder().encode(dado) : dado;
    const n = new TextEncoder().encode(nome);
    if (this.tamanho + b.length + n.length + 30 > LIMITE || this.indice.length >= 65535) throw new Error("A cópia passou do tamanho máximo do arquivo.");
    // Campos comuns aos dois cabeçalhos: versão, nomes em UTF-8, sem compressão, data fixa (1/1/2026), CRC e tamanhos.
    const comum = new DataView(new ArrayBuffer(26));
    comum.setUint16(0, 20, true);
    comum.setUint16(2, 0x0800, true);
    comum.setUint16(8, ((2026 - 1980) << 9) | (1 << 5) | 1, true);
    comum.setUint32(10, crc32(b), true);
    comum.setUint32(14, b.length, true);
    comum.setUint32(18, b.length, true);
    comum.setUint16(22, n.length, true);
    const campos = new Uint8Array(comum.buffer);

    const local = new Uint8Array(30 + n.length);
    new DataView(local.buffer).setUint32(0, 0x04034b50, true);
    local.set(campos, 4);
    local.set(n, 30);

    const central = new Uint8Array(46 + n.length);
    const v = new DataView(central.buffer);
    v.setUint32(0, 0x02014b50, true);
    v.setUint16(4, 20, true);
    central.set(campos, 6);
    v.setUint32(42, this.tamanho, true);
    central.set(n, 46);

    // Em Blob, o navegador pode guardar em disco em vez de segurar tudo na memória.
    this.partes.push(new Blob([local, b as BlobPart]));
    this.indice.push(central);
    this.tamanho += local.length + b.length;
  }

  fim(): Blob {
    const total = this.indice.reduce((s, x) => s + x.length, 0);
    const f = new DataView(new ArrayBuffer(22));
    f.setUint32(0, 0x06054b50, true);
    f.setUint16(8, this.indice.length, true);
    f.setUint16(10, this.indice.length, true);
    f.setUint32(12, total, true);
    f.setUint32(16, this.tamanho, true);
    return new Blob([...this.partes, ...(this.indice as BlobPart[]), f.buffer], { type: "application/zip" });
  }
}

/** Abre um .zip feito acima. Cada arquivo só é lido, e conferido pelo CRC, quando pedido. */
export async function abrirZip(z: Blob): Promise<Map<string, () => Promise<Uint8Array>>> {
  const estragado = () => new Error("Este arquivo não é uma cópia do site ou está incompleto.");
  const ler = async (de: number, ate: number) => new Uint8Array(await z.slice(de, ate).arrayBuffer());
  if (z.size < 22) throw estragado();
  const f = new DataView((await ler(z.size - 22, z.size)).buffer);
  if (f.getUint32(0, true) !== 0x06054b50) throw estragado();
  const inicio = f.getUint32(16, true);
  const c = await ler(inicio, inicio + f.getUint32(12, true));
  const v = new DataView(c.buffer);
  const out = new Map<string, () => Promise<Uint8Array>>();
  for (let p = 0, i = 0; i < f.getUint16(10, true); i++) {
    if (p + 46 > c.length || v.getUint32(p, true) !== 0x02014b50 || v.getUint16(p + 10, true) !== 0) throw estragado();
    const crc = v.getUint32(p + 16, true);
    const tam = v.getUint32(p + 24, true);
    const nn = v.getUint16(p + 28, true);
    const pos = v.getUint32(p + 42, true);
    const nome = new TextDecoder().decode(c.subarray(p + 46, p + 46 + nn));
    out.set(nome, async () => {
      const cab = new DataView((await ler(pos, pos + 30)).buffer);
      const de = pos + 30 + cab.getUint16(26, true) + cab.getUint16(28, true);
      const b = await ler(de, de + tam);
      if (b.length !== tam || crc32(b) !== crc) throw new Error(`O arquivo ${nome} está danificado dentro da cópia.`);
      return b;
    });
    p += 46 + nn + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return out;
}
