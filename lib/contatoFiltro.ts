/**
 * Filtro do "Fale comigo" da tela de entrada.
 * Barra mensagens com conteúdo sexual, ofensas, ameaças, discurso de ódio, golpes e links.
 * Roda no navegador (aviso na hora) e no servidor (decisão final). Sem serviço externo.
 *
 * Como funciona:
 * 1. normaliza o texto (minúsculas, sem acentos, troca 0→o, 1→i, 3→e, 4→a, 5→s, @→a, $→s,
 *    tira caracteres invisíveis e junta letras repetidas: "pooorrraaa" → "pora");
 * 2. junta letras soltas ("p u t a", "p.u.t.a" → "puta");
 * 3. compara palavra a palavra (inteira ou pelo começo) e frases inteiras.
 * Os termos passam pela mesma normalização, então "porra" vira "pora" dos dois lados.
 */

export type Motivo = "sexual" | "ofensa" | "ameaca" | "odio" | "golpe" | "link";

export const MOTIVO_TEXTO: Record<Motivo, string> = {
  sexual: "conteúdo de cunho sexual",
  ofensa: "ofensa ou palavrão",
  ameaca: "ameaça ou intimidação",
  odio: "discriminação ou discurso de ódio",
  golpe: "pedido de dinheiro, dados ou golpe",
  link: "links ou endereços de sites",
};

// w = palavra inteira; p = começo da palavra; f = frase (palavras em sequência)
type Termo = [string, "w" | "p" | "f", Motivo];

const T: Termo[] = [
  // ---- sexual
  ...["bucet", "xoxot", "xerec", "piroc", "pirok", "caralh", "punhet", "siriric", "boquet", "fodid", "fodend", "foder", "fodas",
    "transar", "transand", "putari", "safadez", "tesud", "porno", "pornô", "masturb", "ejacul", "orgasm", "fetich", "hentai",
    "onlyfans", "sexting", "nudes", "gostosinh", "gostosona", "peitud", "bundud", "bundinh", "peitinh", "calcinh", "pelad",
    "chupad", "mamad", "gozad", "penetr", "vagina", "penis", "pênis", "clitor", "sexu", "excitad", "molhadinh",
    "fuck", "pussy", "horny", "blowjob", "porn", "naked", "slut", "whore", "cock", "milf"]
    .map((t): Termo => [t, "p", "sexual"]),
  ...["foda", "fode", "fodi", "transa", "sexo", "sexy", "sex", "nude", "nua", "nuas", "nu", "gostosa", "gostosas", "tesao", "tesão",
    "chupa", "chupar", "chupo", "mamar", "gozei", "pau", "pica", "pika", "cu", "cuzinho",
    "bunda", "rabo", "peitos", "seios", "mamilo", "xxx", "nsfw", "dick", "tits", "boobs", "cum", "pirulito", "piru", "xana",
    "safada", "safado", "safadinha", "delicia", "delícia", "gata", "gatinha", "princesinha", "novinha", "lingerie", "sutia", "sutiã",
    "pack", "webcam", "sugar", "sugardaddy", "acompanhante"]
    .map((t): Termo => [t, "w", "sexual"]),
  ...["te comer", "comer voce", "comer você", "sentar no", "sentar na", "senta no", "senta na", "manda foto",
    "manda fotos", "manda nude", "me manda", "fotos suas", "foto sua", "sua foto", "seu corpo", "teu corpo", "de quatro",
    "na cama", "ficar com voce", "ficar com você", "sair comigo", "chama no", "seu numero", "seu número",
    "seu whats", "seu zap", "teu zap", "passa o zap", "passa o numero", "passa o número", "linda demais", "que linda",
    "muito linda", "muito gostosa"]
    .map((t): Termo => [t, "f", "sexual"]),

  // ---- ofensa / palavrão
  ...["puta", "putas", "puto", "putos", "putinha", "pqp", "porra", "merda", "merdas", "bosta", "bostas", "fdp", "vtnc", "vsf",
    "tnc", "krl", "crl", "pnc", "cuzao", "cuzão", "babaca", "otaria", "otário", "otaria", "otario", "idiota", "imbecil", "burra",
    "burro", "trouxa", "lixo", "nojenta", "nojento", "escrota", "escroto", "vadia", "vagabunda", "vagabundo", "piranha", "biscate",
    "rapariga", "cadela", "vaca", "galinha", "baranga", "jumenta", "anta", "palhaca", "palhaça", "feia", "feiosa", "gorda", "baleia",
    "canalha", "corna", "corno", "chifruda", "maldita", "desgracada", "desgraçada", "desgraca", "desgraça", "arrombada",
    "arrombado", "retardada", "retardado", "debil", "débil", "mongol", "mongoloide", "imunda", "imundo", "ridicula", "ridícula",
    "fracassada", "inutil", "inútil", "histerica", "histérica", "bitch", "asshole", "stupid", "shit", "damn",
    "bastard", "loser", "ugly"]
    .map((t): Termo => [t, "w", "ofensa"]),
  ...["filhadaput", "filhodaput", "fdp", "arromb", "desgrac", "escrot", "vagabund", "otari", "retardad", "imbecil", "idiot",
    "cretin", "fuder", "fudid", "fodase", "fodas", "caralh", "merd", "bostinh", "piranh", "vadi", "biscat"]
    .map((t): Termo => [t, "p", "ofensa"]),
  ...["filha da puta", "filho da puta", "vai tomar", "vai se ferrar", "vai se foder", "vai se fuder", "vai se lascar", "vai te catar", "te bater", "vou te pegar", "vou te matar", "vou te achar", "vou te encontrar", "vou te seguir", "toma no", "tomar no", "foda se", "se foder",
    "se fuder", "cala a boca", "cala boca", "sua louca", "sua doida", "sua burra", "sua idiota", "sua chata", "seu lixo",
    "site lixo", "site horrivel", "site horrível", "ninguem liga", "ninguém liga", "se acha", "fuck you", "son of"]
    .map((t): Termo => [t, "f", "ofensa"]),

  // ---- ameaça / intimidação / perseguição
  ...["matar", "mato", "mata", "morra", "morre", "morrer", "morta", "estuprar", "estupro", "estupra", "sequestrar", "sequestro",
    "espancar", "surra", "tiro", "tiros", "arma", "armas", "facada", "bomba", "explodir", "acabar",
    "vinganca", "vingança", "ameaca", "ameaça", "kill", "rape", "die", "dead", "shoot", "stalk"]
    .map((t): Termo => [t, "w", "ameaca"]),
  ...["estupr", "sequestr", "assassin", "espanc", "ameac", "ameaç", "suicid", "persegu", "vigiand", "vigiar"]
    .map((t): Termo => [t, "p", "ameaca"]),
  ...["sei onde", "sei quem", "vou atras", "vou atrás", "vou achar", "vou te achar", "te encontrar", "te pegar",
    "te achar", "te ver", "te pego", "pego voce", "pego você", "te seguir", "to de olho", "tô de olho", "estou de olho", "voce vai ver", "você vai ver",
    "vai se arrepender", "vai pagar", "se mata", "se matar", "onde voce mora", "onde você mora", "onde mora", "seu endereco",
    "seu endereço", "hackear", "invadir", "vazar", "vou vazar", "expor voce",
    "expor você", "vou expor", "i will", "find you"]
    .map((t): Termo => [t, "f", "ameaca"]),

  // ---- discriminação / ódio
  ...["macaca", "macaco", "macacos", "crioula", "crioulo", "neguinha", "neguinho", "tiziu", "picole", "senzala", "escrava",
    "viado", "viadinho", "veado", "bicha", "bichinha", "sapatao", "sapatão", "sapata", "traveco", "boiola", "baitola", "gayzinho",
    "aberracao", "aberração", "nazi", "nazista", "hitler", "feminazi", "mimimi", "macumbeira", "macumbeiro",
    "macumba", "satanista", "endemoniada", "demonio", "demônio", "favelada", "favelado", "paraíba",
    "aleijada", "nigger", "nigga", "faggot", "dyke", "tranny", "retard"]
    .map((t): Termo => [t, "w", "odio"]),
  ...["lugar de mulher", "mulher tem que", "mulher nao", "mulher não", "volta pra cozinha", "vai lavar", "lava louca",
    "lava louça", "coisa de mulher", "mulherzinha", "voce e mulher", "você é mulher", "so podia ser mulher", "só podia ser mulher",
    "make me a sandwich", "go back to the kitchen"]
    .map((t): Termo => [t, "f", "odio"]),

  // ---- golpe / dinheiro / dados
  ...["pix", "bitcoin", "btc", "cripto", "criptomoeda", "usdt", "investimento", "emprestimo", "empréstimo", "premio", "prêmio",
    "sorteio", "ganhador", "ganhadora", "promocao", "promoção", "desconto", "cupom", "cassino", "aposta", "apostas", "bet", "tigrinho",
    "senha", "senhas", "cpf", "cartao", "cartão", "boleto", "deposito", "depósito", "transferencia", "transferência", "seo",
    "marketing", "backlink", "backlinks", "casino", "crypto", "loan", "viagra"]
    .map((t): Termo => [t, "w", "golpe"]),
  ...["chave pix", "ganhe dinheiro", "renda extra", "clique aqui", "acesse o", "acesse agora", "confirme seus", "seus dados",
    "dados bancarios", "dados bancários", "conta bancaria", "conta bancária", "me empresta", "me paga", "manda dinheiro",
    "click here", "make money"]
    .map((t): Termo => [t, "f", "golpe"]),
];

const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b", "@": "a", $: "s", "!": "i", "|": "i", "€": "e" };

/** Normaliza um texto para comparação. */
export function normalizar(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u200b-\u200f\u2060\ufeff\u00ad]/g, "")
    .replace(/[01345780@$!|€]/g, (c) => LEET[c] || c)
    .replace(/([a-z])\1+/g, "$1");
}

/** Lista de palavras, juntando letras soltas ("p u t a" → "puta"). */
function palavras(s: string): string[] {
  const brutas = normalizar(s).split(/[^a-z]+/).filter(Boolean);
  const out: string[] = [];
  let soltas = "";
  for (const p of brutas) {
    if (p.length === 1) {
      soltas += p;
      continue;
    }
    if (soltas.length >= 3) out.push(soltas);
    else if (soltas) out.push(...soltas.split(""));
    soltas = "";
    out.push(p);
  }
  if (soltas.length >= 3) out.push(soltas);
  else if (soltas) out.push(...soltas.split(""));
  return out;
}

const PREPARADOS = T.map(([t, modo, motivo]) => ({ t: modo === "f" ? palavras(t).join(" ") : normalizar(t), modo, motivo }));

const LINK = /(https?:\/\/|www\.|\b[a-z0-9-]{2,}\s?(\.|\(dot\)|\[dot\]|\bponto\b)\s?(com|net|org|br|io|xyz|ru|info|me|link|site|online|app|ly|gg|tk|top|club|shop)\b|@[a-z0-9_]{3,}|\bt\.me\b|\bwa\.me\b)/i;

/** Devolve os motivos de bloqueio (vazio = pode enviar). */
export function verificar(texto: string, { permitirEmail = false }: { permitirEmail?: boolean } = {}): Motivo[] {
  const motivos = new Set<Motivo>();
  const semEmail = permitirEmail ? texto.replace(/[^\s@]+@[^\s@]+\.[a-z]{2,}/gi, " ") : texto;
  if (!permitirEmail && LINK.test(texto)) motivos.add("link");
  if (permitirEmail && LINK.test(semEmail)) motivos.add("link");
  const ps = palavras(semEmail);
  const frase = ` ${ps.join(" ")} `;
  for (const { t, modo, motivo } of PREPARADOS) {
    if (motivos.has(motivo)) continue;
    if (modo === "f") {
      if (frase.includes(` ${t} `)) motivos.add(motivo);
    } else if (modo === "w") {
      if (ps.includes(t)) motivos.add(motivo);
    } else if (ps.some((p) => p.startsWith(t))) motivos.add(motivo);
  }
  // gritaria: mais da metade em maiúsculas num texto longo
  const letras = texto.replace(/[^A-Za-zÀ-ÿ]/g, "");
  if (letras.length > 40 && letras.replace(/[^A-ZÀ-Þ]/g, "").length / letras.length > 0.6) motivos.add("ofensa");
  return [...motivos];
}

export const LIMITE = 500;
