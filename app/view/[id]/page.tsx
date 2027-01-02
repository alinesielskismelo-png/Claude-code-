"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useCallback, useEffect, useMemo, useState } from "react";
import Runner, { type DestinoDoSite } from "@/components/runner/Runner";
import type { Artifact } from "@/lib/types";
import { claudeTag, findByTag } from "@/lib/links";
import { loadArtifact } from "@/lib/client/artifact";
import { sair } from "@/lib/client/sair";

/** Tempo para o artefato mostrar os atalhos no menu dele. Passou disso (ex.: código quebrado), a barra volta. */
const ESPERA_MENU_MS = 20000;
const chaveMenu = (id: string) => `sw:menu-no-artefato:${id}`;
function lembrarMenu(id: string, tem: boolean) {
  try {
    if (tem) localStorage.setItem(chaveMenu(id), "1");
    else localStorage.removeItem(chaveMenu(id));
  } catch { /* sem armazenamento: a barra só some um instante depois */ }
}

export default function ViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [data, setData] = useState<{ artifact: Artifact; code: string } | null>(null);
  const [error, setError] = useState("");
  /** Sem a barra de cima: o artefato leva Biblioteca, Segurança, Editar e Sair no menu dele. */
  const [semBarra, setSemBarra] = useState(false);
  const router = useRouter();

  // Link para outro artefato do claude.ai: abre a cópia do site, se existir; senão, o claude.ai.
  const openRef = useCallback(
    async (ref: string) => {
      const target = await findByTag(claudeTag(ref)).catch(() => null);
      if (target) router.push(`/view/${target}`);
      else window.open(`https://claude.ai/artifact/${encodeURIComponent(ref)}`, "_blank", "noopener,noreferrer");
    },
    [router],
  );

  useEffect(() => {
    loadArtifact(id)
      .then((j) => {
        setData(j);
        document.title = j.artifact.title;
      })
      .catch((e) => setError(e.message || "Falha ao carregar."));
  }, [id]);

  // Quem já mostrou os atalhos da última vez abre sem a barra, para ela não piscar.
  useEffect(() => {
    let lembrado = false;
    try { lembrado = localStorage.getItem(chaveMenu(id)) === "1"; } catch { /* segue com a barra */ }
    setSemBarra(lembrado);
  }, [id]);

  const versao = data?.artifact.versionCount ?? 0;
  const [menuPronto, setMenuPronto] = useState(false);
  useEffect(() => setMenuPronto(false), [id]);
  useEffect(() => {
    if (!data || menuPronto) return;
    const t = setTimeout(() => { setSemBarra(false); lembrarMenu(id, false); }, ESPERA_MENU_MS);
    return () => clearTimeout(t);
  }, [data, id, menuPronto]);

  const site = useMemo(() => ({
    versao,
    onMenu: () => { setMenuPronto(true); setSemBarra(true); lembrarMenu(id, true); },
    onAbrir: (destino: DestinoDoSite) => router.push(destino === "editar" ? `/artifacts/${id}` : `/${destino}`),
    onSair: sair,
  }), [id, router, versao]);

  if (error) return <main className="page"><p className="error">{error}</p><Link href="/biblioteca">Voltar</Link></main>;
  if (!data) return <main className="page muted">Carregando…</main>;
  return (
    <div className={semBarra ? "viewer sem-barra" : "viewer"}>
      {!semBarra && (
        <div className="viewer-bar">
          <Link href="/biblioteca">← Biblioteca</Link>
          <b>{data.artifact.title}</b>
          <span className="muted small">v{data.artifact.versionCount}</span>
          <div className="spacer" />
          <Link className="btn sm" href="/seguranca">Segurança</Link>
          <Link className="btn sm" href={`/artifacts/${id}`}>Editar</Link>
        </div>
      )}
      <Runner
        artifactId={id}
        code={data.code}
        kind={data.artifact.kind}
        title={data.artifact.title}
        onOpenArtifact={openRef}
        site={site}
        onTitle={(t) => { document.title = t.trim() || data.artifact.title; }}
      />
    </div>
  );
}
