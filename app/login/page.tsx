import { cookies } from "next/headers";
import { googleConfigured, lerComprovante, passwordConfigured } from "@/lib/auth";
import { COOKIE_PENDENTE } from "@/lib/doisFatores";
import LoginForm from "./LoginForm";
import "./login.css";

export const dynamic = "force-dynamic";

const ERROS: Record<string, string> = {
  "email-nao-autorizado": "Esta conta Google não tem acesso. Entre com o e-mail autorizado.",
  "google-falhou": "O Google não confirmou o login. Tente de novo.",
  "sessao-expirada": "O login demorou demais. Tente de novo.",
  cancelado: "Login cancelado.",
  "google-desligado": "O login com Google ainda não foi configurado.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const next = sp.next && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/";
  const pendente = await lerComprovante("pendente", (await cookies()).get(COOKIE_PENDENTE)?.value);
  return (
    <div className="lg">
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;0,800;1,700;1,800&family=IBM+Plex+Sans:wght@500;600&display=swap"
      />
      <LoginForm
        google={googleConfigured()}
        password={passwordConfigured()}
        next={next}
        pendente={pendente !== null}
        initialError={(sp.erro && ERROS[sp.erro]) || ""}
      />
    </div>
  );
}
