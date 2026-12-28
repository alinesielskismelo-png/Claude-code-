import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, sessionExpiry } from "@/lib/auth";

/** Até quando vale a sessão deste navegador (o cookie é invisível para a página). Sem sessão, proxy.ts responde 401. */
export function GET(req: NextRequest) {
  return NextResponse.json({ expira: sessionExpiry(req.cookies.get(SESSION_COOKIE)?.value) }, { headers: { "cache-control": "no-store" } });
}
