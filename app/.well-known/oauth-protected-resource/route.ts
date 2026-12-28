import { PERMISSAO } from "@/lib/ligacao";
import { emissorDe, recursoDe } from "@/lib/ligacaoRotas";

export const dynamic = "force-dynamic";

/** Diz ao Claude onde fica a entrada do conector (RFC 9728). Não tem nada particular. */
export function GET(req: Request) {
  const emissor = emissorDe(req);
  return Response.json({
    resource: recursoDe(emissor),
    authorization_servers: [emissor],
    scopes_supported: [PERMISSAO],
    bearer_methods_supported: ["header"],
    resource_name: "Pesquisa do Sielskis Workspace",
  });
}
