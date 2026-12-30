/** Alguém salvou outra versão depois da que serviu de ponto de partida: salvar agora apagaria o trabalho dela. */
export class VersaoMudou extends Error {
  readonly atual: number;
  constructor(atual: number) {
    super(`A versão atual é a v${atual}.`);
    this.atual = atual;
  }
}

/** Sem `base` (importação e uso interno), não há o que conferir. */
export function conferirBase(base: number | undefined, atual: number) {
  if (base !== undefined && base !== atual) throw new VersaoMudou(atual);
}

/** Versão gravada dentro de um dado (`_v`); "" para os que não têm. */
export const versaoDe = (v: unknown) => String((v as { _v?: unknown } | null)?._v ?? "");
