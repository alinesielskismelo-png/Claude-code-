import { createMcpHandler, OAuthError, OAuthErrorCode, requireBearerAuth } from "@modelcontextprotocol/server";
import { criarServidor } from "@/conectores/pesquisa/src/servidor";
import { CLIENTE, PERMISSAO, conferirAcesso } from "@/lib/ligacao";
import { emissorDe, recursoDe } from "@/lib/ligacaoRotas";
import { lerPesquisa } from "@/lib/pesquisa";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

const conector = createMcpHandler(() => criarServidor(async () => lerPesquisa(await getStore())), { responseMode: "json" });

/** O conector da Pesquisa. Não usa o cookie do site: só a chave que ela liberou em /ligar-claude, e só para ler. */
async function atender(req: Request): Promise<Response> {
  const emissor = emissorDe(req);
  const recurso = recursoDe(emissor);
  const auth = await requireBearerAuth({
    requiredScopes: [PERMISSAO],
    resourceMetadataUrl: `${emissor}/.well-known/oauth-protected-resource/mcp`,
    expectedResource: new URL(recurso),
    verifier: {
      async verifyAccessToken(token) {
        const vence = await conferirAcesso(await getStore(), token, recurso);
        if (vence === null) throw new OAuthError(OAuthErrorCode.InvalidToken, "A chave venceu ou a ligação foi desligada.");
        return { token, clientId: CLIENTE, scopes: [PERMISSAO], expiresAt: Math.floor(vence / 1000), resource: new URL(recurso) };
      },
    },
  })(req);
  const res = auth instanceof Response ? auth : await conector.fetch(req, { authInfo: auth });
  const headers = new Headers(res.headers);
  headers.set("cache-control", "no-store");
  return new Response(res.body, { status: res.status, headers });
}

export { atender as GET, atender as POST, atender as DELETE };
