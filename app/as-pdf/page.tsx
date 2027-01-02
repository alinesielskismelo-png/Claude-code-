import type { Metadata, Viewport } from "next";
import { LEITOR_DE_PDF } from "@/lib/permissoes";
import { getStore } from "@/lib/store";
import App from "./App";
import "./app.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AS PDF",
  description: "Leitor de PDF que funciona sem internet e sincroniza com o site.",
  manifest: "/as-pdf.webmanifest",
  icons: { icon: "/as-pdf-app/icone-256.png" },
};
export const viewport: Viewport = { themeColor: "#0C1650" };

/** O leitor como app do computador. O endereço é guardado inteiro por /as-pdf-sw.js e abre sem internet. */
export default async function Pagina() {
  const leitor = (await (await getStore()).listArtifacts()).find((a) => a.title.trim() === LEITOR_DE_PDF);
  return <App id={leitor?.id ?? null} />;
}
