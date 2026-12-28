import { NextResponse } from "next/server";
import { HttpError, assertSameOrigin, fail, readJson } from "@/lib/api";
import { LIMITE, MOTIVO_TEXTO, verificar } from "@/lib/contatoFiltro";
import { accessToken } from "@/lib/gws/account";
import { getStore } from "@/lib/store";

/**
 * "Fale comigo" da tela de entrada (rota pública).
 * Valida, filtra conteúdo abusivo, limita envios e entrega a mensagem na caixa de entrada
 * da proprietária pelo Gmail (users.messages.insert). Sem o Gmail, a mensagem fica guardada no site.
 * IP, data e hora de cada envio (aceito ou barrado) ficam registrados para apuração.
 */

const GUARDADAS = "contato_mensagens";
const BARRADAS = "contato_barradas";
const LIMITES = "contato_limites";
const POR_IP_HORA = 3;
const POR_IP_DIA = 6;
const GERAL_DIA = 30;

type Registro = { em: string; ip: string; nome: string; contato: string; mensagem: string; motivos?: string[]; entregue?: boolean };

async function lerLista<T>(chave: string): Promise<T[]> {
  const v = await (await getStore()).getSetting(chave);
  try {
    return v ? (JSON.parse(v) as T[]) : [];
  } catch {
    return [];
  }
}
async function gravarLista<T>(chave: string, lista: T[], max: number) {
  await (await getStore()).setSetting(chave, JSON.stringify(lista.slice(-max)));
}

function limpar(v: unknown, max: number): string {
  return typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim().slice(0, max) : "";
}

const b64url = (s: string) => Buffer.from(s, "utf8").toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const cabecalho = (s: string) => `=?UTF-8?B?${Buffer.from(s, "utf8").toString("base64")}?=`;

async function entregarNoGmail(r: Registro): Promise<boolean> {
  try {
    const token = await accessToken();
    const ehEmail = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(r.contato);
    const corpo = [
      `Nova mensagem pelo "Fale comigo" do Sielskis Workspace.`,
      ``,
      `Nome: ${r.nome}`,
      `Contato para resposta: ${r.contato || "não informado"}`,
      `Enviada em: ${new Date(r.em).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}`,
      `IP de origem: ${r.ip}`,
      ``,
      `Mensagem:`,
      r.mensagem,
    ].join("\r\n");
    const raw = [
      `From: ${cabecalho("Fale comigo · Sielskis Workspace")} <fale-comigo@sielskis-workspace.invalid>`,
      ehEmail ? `Reply-To: ${r.contato}` : "",
      `Subject: ${cabecalho(`Fale comigo: ${r.nome}`)}`,
      `Date: ${new Date(r.em).toUTCString()}`,
      `MIME-Version: 1.0`,
      `Content-Type: text/plain; charset=UTF-8`,
      `Content-Transfer-Encoding: base64`,
      ``,
      Buffer.from(corpo, "utf8").toString("base64"),
    ]
      .filter((l, i) => l !== "" || i > 3)
      .join("\r\n");
    const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages?internalDateSource=dateHeader", {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({ raw: b64url(raw), labelIds: ["INBOX", "UNREAD"] }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    const ip =
      req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "desconhecido";
    const body = await readJson(req, 16 * 1024);

    // armadilha para robôs: campo invisível preenchido ou envio rápido demais
    if (limpar(body.site, 200)) return NextResponse.json({ ok: true });
    const aberto = Number(body.t) || 0;
    if (!aberto || Date.now() - aberto < 4000) throw new HttpError(400, "Espere alguns segundos e envie de novo.");
    if (body.aceite !== true) throw new HttpError(400, "É preciso concordar com as regras do canal.");

    const nome = limpar(body.nome, 80);
    const contato = limpar(body.contato, 120);
    const mensagem = limpar(body.mensagem, LIMITE + 1);
    if (nome.length < 2) throw new HttpError(400, "Informe seu nome.");
    if (mensagem.length < 10) throw new HttpError(400, "Escreva uma mensagem com pelo menos 10 caracteres.");
    if (mensagem.length > LIMITE) throw new HttpError(400, `A mensagem passa de ${LIMITE} caracteres.`);

    const agora = Date.now();
    const limites = (await lerLista<{ ip: string; em: number }>(LIMITES)).filter((l) => agora - l.em < 86_400_000);
    const doIp = limites.filter((l) => l.ip === ip);
    if (doIp.filter((l) => agora - l.em < 3_600_000).length >= POR_IP_HORA || doIp.length >= POR_IP_DIA || limites.length >= GERAL_DIA) {
      throw new HttpError(429, "Limite de mensagens atingido. Tente novamente mais tarde.");
    }
    limites.push({ ip, em: agora });
    await gravarLista(LIMITES, limites, 200);

    const reg: Registro = { em: new Date(agora).toISOString(), ip, nome, contato, mensagem };
    const motivos = [
      ...new Set([...verificar(mensagem), ...verificar(nome), ...verificar(contato, { permitirEmail: true })]),
    ];
    if (motivos.length) {
      const barradas = await lerLista<Registro>(BARRADAS);
      barradas.push({ ...reg, motivos });
      await gravarLista(BARRADAS, barradas, 200);
      return NextResponse.json(
        {
          error: `Mensagem não enviada: contém ${motivos.map((m) => MOTIVO_TEXTO[m as keyof typeof MOTIVO_TEXTO]).join(", ")}. A tentativa foi registrada.`,
          motivos,
        },
        { status: 422 }
      );
    }

    reg.entregue = await entregarNoGmail(reg);
    const guardadas = await lerLista<Registro>(GUARDADAS);
    guardadas.push(reg);
    await gravarLista(GUARDADAS, guardadas, 300);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
