import type { Metadata } from "next";
import { connection } from "next/server";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sielskis Workspace",
  description: "Biblioteca privada de artefatos com IA",
  robots: { index: false, follow: false },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Página montada a cada pedido: os scripts recebem o `nonce` que a CSP exige (proxy.ts).
  await connection();
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
