import { PERMISSAO } from "@/lib/ligacao";
import { emissorDe } from "@/lib/ligacaoRotas";

export const dynamic = "force-dynamic";

/** Endereços e regras da entrada do conector (RFC 8414). Não tem nada particular. */
export function GET(req: Request) {
  const emissor = emissorDe(req);
  return Response.json({
    issuer: emissor,
    authorization_endpoint: `${emissor}/ligar-claude`,
    token_endpoint: `${emissor}/api/claude/token`,
    registration_endpoint: `${emissor}/api/claude/registro`,
    response_types_supported: ["code"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: ["none"],
    scopes_supported: [PERMISSAO, "offline_access"],
    authorization_response_iss_parameter_supported: true,
  });
}
