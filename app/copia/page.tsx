import type { Metadata } from "next";
import "../login/login.css";
import "../seguranca/seguranca.css";
import "./copia.css";
import Copia from "./Copia";

export const metadata: Metadata = { title: "Cópia de segurança · Sielskis Workspace" };

export default function Page() {
  return (
    <div className="lg sg">
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;0,800;1,700;1,800&display=swap"
      />
      <Copia />
    </div>
  );
}
