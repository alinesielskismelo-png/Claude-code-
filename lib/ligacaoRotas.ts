import { appOrigin } from "./origins.ts";

/** Endereço do conector, como ela cola no Claude. Tem de ser igual em todos os lugares em que aparece. */
export const emissorDe = (req: { url: string }) => appOrigin()?.replace(/\/$/, "") || new URL(req.url).origin;
export const recursoDe = (emissor: string) => `${emissor}/mcp`;

export const semGuardar = { "cache-control": "no-store" };
export const erroOAuth = (codigo: string, texto: string, status = 400) =>
  Response.json({ error: codigo, error_description: texto }, { status, headers: semGuardar });
