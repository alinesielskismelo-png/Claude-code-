"use client";

import { sair } from "@/lib/client/sair";
import Link from "next/link";

export default function TopBar({ children }: { children?: React.ReactNode }) {
  return (
    <header className="topbar">
      <Link href="/biblioteca" className="brand">
        <i aria-hidden /> Sielskis Workspace
      </Link>
      <div className="spacer" />
      {children}
      <Link className="btn sm" href="/copia" title="Baixar ou restaurar tudo: páginas, versões, dados e fotos">
        Cópia de segurança
      </Link>
      <Link className="btn sm" href="/seguranca">
        Segurança
      </Link>
      <button className="btn sm" type="button" onClick={() => void sair()}>
        Sair
      </button>
    </header>
  );
}
