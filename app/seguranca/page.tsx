import type { Metadata } from "next";
import "../login/login.css";
import "./seguranca.css";
import Seguranca from "./Seguranca";

export const metadata: Metadata = { title: "Segurança · Sielskis Workspace" };

export default function Page() {
  return (
    <div className="lg sg">
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;0,800;1,700;1,800&display=swap"
      />
      <Seguranca />
    </div>
  );
}
