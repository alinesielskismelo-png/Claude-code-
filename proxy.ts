import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, authDisabled, authProblem, verifySessionToken } from "@/lib/auth";
import { COOKIE_APP, podeNoApp, sessaoDoApp } from "@/lib/codigoApp";
import { regrasDaBancada, regrasDaPagina, regrasDoApp } from "@/lib/firewall";
import { runnerHost } from "@/lib/origins";
import { sessoesDesde } from "@/lib/sessoes";
import { getStore } from "@/lib/store";

const PUBLIC_PATHS = new Set(["/login", "/api/login", "/api/login/codigo", "/api/login/app", "/api/contato", "/api/auth/google", "/api/auth/google/callback"]);

/** Segue para a página com as regras de segurança dela (cada pedido tem o seu `nonce`; o Next o põe nos scripts). */
function seguir(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/api/")) return NextResponse.next();
  const runner = process.env.NEXT_PUBLIC_RUNNER_ORIGIN || null;
  if (req.nextUrl.pathname === "/teste") {
    const res = NextResponse.next();
    res.headers.set("content-security-policy", regrasDaBancada(runner));
    return res;
  }
  const nonce = btoa(crypto.randomUUID());
  const dev = process.env.NODE_ENV === "development";
  const regras = req.nextUrl.pathname === "/as-pdf" ? regrasDoApp(nonce, dev) : regrasDaPagina(nonce, runner, dev);
  const headers = new Headers(req.headers);
  headers.set("content-security-policy", regras);
  const res = NextResponse.next({ request: { headers } });
  res.headers.set("content-security-policy", regras);
  return res;
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const host = req.headers.get("host") || "";
  const rHost = runnerHost();

  // A origem dos artefatos só serve o runner; a origem da plataforma não serve o runner.
  if (rHost && host === rHost) {
    if (pathname === "/run/shell" || pathname.startsWith("/_blob/")) return NextResponse.next();
    return new NextResponse("Not found", { status: 404 });
  }
  if (pathname === "/run/shell" || pathname.startsWith("/_blob/")) return NextResponse.next();

  if (PUBLIC_PATHS.has(pathname)) return seguir(req);

  const problem = authProblem();
  if (problem) {
    return new NextResponse(problem, {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
  if (authDisabled()) return seguir(req);

  const cookie = req.cookies.get(SESSION_COOKIE)?.value;
  // Só consulta o banco quando o cookie já passou na assinatura: visitante sem sessão não gera leitura.
  if ((await verifySessionToken(cookie)) && (await verifySessionToken(cookie, await sessoesDesde()))) return seguir(req);

  // O app do AS PDF tem entrada própria, que só abre o leitor.
  const doApp = req.cookies.get(COOKIE_APP)?.value;
  const app = doApp ? await sessaoDoApp(await getStore(), doApp, sessoesDesde).catch(() => null) : null;
  if (app && podeNoApp(app, req.method, pathname, req.headers.get("x-artefato"))) return seguir(req);

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Faça login." }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = `?next=${encodeURIComponent(pathname + req.nextUrl.search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Fotos (/_blob) e a página do runner não passam pelo proxy na origem da plataforma: cada pedido
  // contaria duas vezes (proxy + rota). Na origem dos artefatos a checagem de host continua valendo
  // porque o runner só é servido lá por essas mesmas duas rotas.
  // O arquivo de verificação do Copyrighted.com (public/) precisa abrir sem senha. As peças do app do AS PDF também:
  // são o programa que guarda o app no computador, a ficha, os ícones, as letras e as bibliotecas. Nada dela está ali.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|apple-icon.png|copyrighted-68a846584421b5fc.html|as-pdf-sw.js|as-pdf.webmanifest|as-pdf-app/|_blob/|run/shell).*)"],
};
