export const dynamic = "force-dynamic";

/**
 * Bancada: página vazia, só para quem já entrou, onde se testa uma cópia do Painel antes de publicar
 * (robo.js, blocos num iframe). As regras dela são mais abertas (regrasDaBancada em lib/firewall.ts);
 * por isso ela não mostra dado nenhum nem lê nada do endereço.
 */
export function GET() {
  return new Response('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Bancada de teste</title><body></body></html>', {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}
