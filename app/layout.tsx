import type { Metadata } from "next";
import { cookies } from "next/headers";
import { connection } from "next/server";
import Guarda from "@/components/Guarda";
import { SESSION_COOKIE, readSession, sessionExpiry } from "@/lib/auth";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sielskis Workspace",
  description: "Biblioteca privada de artefatos com IA",
  robots: { index: false, follow: false },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Página montada a cada pedido: os scripts recebem o `nonce` que a CSP exige (proxy.ts).
  await connection();
  const cookie = (await cookies()).get(SESSION_COOKIE)?.value;
  const expira = (await readSession(cookie)) ? sessionExpiry(cookie) : null;
  return (
    <html lang="pt-BR">
      <body>
        <Guarda expira={expira}>{children}</Guarda>
      </body>
    </html>
  );
}
