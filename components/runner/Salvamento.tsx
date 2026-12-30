"use client";

import { useEffect, useRef, useState } from "react";
import { SESSAO_VENCIDA } from "@/components/Guarda";
import type { Estado } from "@/lib/client/fila";

interface Props {
  estado: Estado;
  /** O navegador não deixou guardar a alteração: ela só existe nesta página aberta. */
  emRisco: boolean;
  tentar: () => void;
  semDados: (() => void) | null;
  escolha: ((deste: boolean) => void) | null;
}

/** Avisos do salvamento. Com tudo em dia, não mostra nada. */
export default function Salvamento({ estado, emRisco, tentar, semDados, escolha }: Props) {
  const houveProblema = useRef(false);
  const [recuperou, setRecuperou] = useState(false);
  const [dispensado, setDispensado] = useState(false);

  useEffect(() => {
    if (estado === "reenviando" || estado === "sessao") houveProblema.current = true;
    if (estado !== "recusado") setDispensado(false);
    if (estado !== "salvo" || !houveProblema.current) return;
    houveProblema.current = false;
    setRecuperou(true);
    const t = setTimeout(() => setRecuperou(false), 4000);
    return () => { clearTimeout(t); setRecuperou(false); };
  }, [estado]);

  if (escolha)
    return (
      <div className="runner-pedido" role="alertdialog" aria-labelledby="sv-t" aria-describedby="sv-d">
        <div>
          <b id="sv-t">Há duas versões de uma alteração sua</b>
          <p id="sv-d">Uma ficou neste aparelho sem ser enviada. Depois, a mesma parte mudou em outro lugar. Qual você quer manter? A outra será apagada.</p>
        </div>
        <div className="runner-pedido-acoes">
          <button type="button" onClick={() => escolha(false)}>A de outro lugar</button>
          <button type="button" onClick={() => escolha(true)}>A deste aparelho</button>
        </div>
      </div>
    );
  if (semDados)
    return (
      <div className="runner-pedido" role="alertdialog" aria-labelledby="sv-t" aria-describedby="sv-d">
        <div>
          <b id="sv-t">Seus dados não carregaram</b>
          <p id="sv-d">Nada foi apagado. A página só abre com os seus dados, para não gravar por cima deles.</p>
        </div>
        <div className="runner-pedido-acoes">
          <button type="button" className="sim" onClick={semDados}>Tentar de novo</button>
        </div>
      </div>
    );
  if (estado === "reenviando" || estado === "sessao")
    return (
      <div className="runner-aviso" role="status">
        <p>
          <b>{estado === "sessao" ? "Sua sessão venceu." : "Sem conexão com o site."}</b>{" "}
          {emRisco
            ? "Não feche esta página: a última alteração ainda não foi salva."
            : "O que você escreveu está guardado neste aparelho e ainda vai ser enviado."}
        </p>
        <button type="button" onClick={estado === "sessao" ? () => window.dispatchEvent(new Event(SESSAO_VENCIDA)) : tentar}>
          {estado === "sessao" ? "Entrar" : "Tentar agora"}
        </button>
      </div>
    );
  if (estado === "recusado" && !dispensado)
    return (
      <div className="runner-aviso" role="status">
        <p><b>Uma alteração não pôde ser salva.</b> Em geral, é um item com mais de 1 MB. As outras foram salvas.</p>
        <button type="button" onClick={() => setDispensado(true)}>Entendi</button>
      </div>
    );
  if (recuperou) return <div className="runner-aviso ok" role="status"><p><b>Tudo salvo.</b></p></div>;
  return null;
}
