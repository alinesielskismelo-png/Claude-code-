/**
 * Filtro na frente do site. Roda no worker.ts, antes de o Next abrir a página, a rota ou a foto:
 * o que é barrado aqui não gasta processamento nem encosta no banco.
 */
export interface Barrado {
  status: number;
  texto: string;
}

const METODOS = new Set(["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE"]);

/** Endereços que este site não tem e que só programas de varredura procuram. */
const VARREDURA = [
  /\/\.(?!well-known\/)/, // .env, .git, .aws, .ssh…
  /\.(php\d?|phtml|asp|aspx|jsp|jspx|cgi|cfm|sql|bak|old|swp|tar|tgz|rar|7z|pem|key|ini|ya?ml|env)$/i,
  /^\/(wp-|wordpress|xmlrpc|phpmyadmin|pma\b|cgi-bin|vendor\/|actuator|solr\/|jenkins|_profiler|telescope|server-status|HNAP1|boaform|autodiscover|owa\/)/i,
  // O site não usa o redimensionador de imagens do Next: aberto, ele buscaria endereços de fora por qualquer pessoa.
  /^\/(_next\/image|cdn-cgi\/image)(\/|$)/,
];

/** Programas de ataque que se apresentam pelo nome. Quem disfarça o nome cai nas outras regras. */
const ROBOS = /sqlmap|nikto|nuclei|masscan|zgrab|wpscan|acunetix|nessus|openvas|dirbuster|gobuster|feroxbuster|ffuf|wfuzz|havij|netsparker/i;

export function barrar(req: Request): Barrado | null {
  if (!METODOS.has(req.method)) return { status: 405, texto: "Método não permitido." };
  if (req.url.length > 8192) return { status: 414, texto: "Endereço longo demais." };

  const url = new URL(req.url);
  let caminho: string;
  try {
    caminho = decodeURIComponent(url.pathname);
  } catch {
    return { status: 400, texto: "Endereço inválido." };
  }
  if (/[\u0000-\u001f\\]|(^|\/)\.\.(\/|$)/.test(caminho)) return { status: 400, texto: "Endereço inválido." };
  if (VARREDURA.some((r) => r.test(caminho))) return { status: 404, texto: "Não encontrado." };
  if (ROBOS.test(req.headers.get("user-agent") || "")) return { status: 403, texto: "Acesso negado." };

  // Pedidos que mudam dados só valem se saíram de uma página do próprio site.
  if (req.method !== "GET" && req.method !== "HEAD") {
    const de = req.headers.get("sec-fetch-site");
    if (de && de !== "same-origin" && de !== "none") return { status: 403, texto: "Origem não permitida." };
    const origem = req.headers.get("origin");
    if (origem !== null && origem !== url.origin) return { status: 403, texto: "Origem não permitida." };
  }
  return null;
}

/** Entrada e "Fale comigo": abertos a qualquer pessoa, então têm um limite bem menor. */
export function ehEntrada(req: Request): boolean {
  if (req.method === "GET" || req.method === "HEAD") return false;
  const { pathname } = new URL(req.url);
  return pathname === "/api/contato" || pathname === "/api/login" || pathname.startsWith("/api/login/");
}

const SEMPRE: Record<string, string> = {
  "strict-transport-security": "max-age=31536000; includeSubDomains",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), hid=(), midi=(), display-capture=()",
  "x-robots-tag": "noindex, nofollow",
};

/** Completa os cabeçalhos de proteção. O que a rota já definiu fica como está. */
export function proteger(res: Response, caminho: string): Response {
  const h = new Headers(res.headers);
  const por = (k: string, v: string) => {
    if (!h.has(k)) h.set(k, v);
  };
  for (const [k, v] of Object.entries(SEMPRE)) por(k, v);
  const dosArtefatos = caminho === "/run/shell" || caminho.startsWith("/_blob/");
  if (!dosArtefatos) {
    // Nenhum outro site pode mostrar este dentro de uma moldura nem ler as respostas dele.
    por("content-security-policy", "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
    h.set("x-frame-options", "DENY");
    por("cross-origin-resource-policy", "same-origin");
    por("cross-origin-opener-policy", "same-origin-allow-popups");
    if (caminho.startsWith("/api/")) por("cache-control", "no-store");
  }
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}

/** Regras das páginas do site: só rodam os scripts que o próprio site marcou com o `nonce` deste pedido. */
export function regrasDaPagina(nonce: string, runner: string | null, dev = false): string {
  return montar(nonce, runner, dev, false);
}

/**
 * Regras de /as-pdf, o app do leitor. Ele roda sem internet, então o leitor fica num quadro escrito pela própria página
 * (srcdoc) e herda estas regras: letras e bibliotecas embutidas (data:, blob:) e imagens coladas de outros endereços.
 * O quadro continua numa origem isolada e ainda recebe regras mais fechadas (lib/client/quadro.ts).
 */
export function regrasDoApp(nonce: string, dev = false): string {
  return montar(nonce, null, dev, true);
}

function montar(nonce: string, runner: string | null, dev: boolean, app: boolean): string {
  const quadro = runner ? new URL(runner).origin : "'self' http://localhost:* http://127.0.0.1:*";
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    `font-src 'self' https://fonts.gstatic.com${app ? " data:" : ""}`,
    `img-src 'self' data: blob: ${app ? "https:" : "https://static.copyrighted.com"}`,
    ...(app ? ["media-src 'self' data: blob:"] : []),
    `connect-src 'self'${dev ? " ws:" : ""}`,
    `frame-src ${app ? "'none'" : quadro}`,
    `worker-src ${app ? "'self' blob:" : "'none'"}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

/** Regras de /teste, a página vazia onde se testa uma cópia do Painel: aceita código solto e busca arquivos no GitHub. */
export function regrasDaBancada(runner: string | null): string {
  const cdns = "https://cdnjs.cloudflare.com https://cdn.jsdelivr.net https://unpkg.com https://esm.sh";
  return [
    "default-src 'self' data: blob:",
    `script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: ${cdns}`,
    `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com ${cdns}`,
    `font-src 'self' data: https://fonts.gstatic.com ${cdns}`,
    "img-src 'self' data: blob: https:",
    "connect-src 'self' https://raw.githubusercontent.com https://api.github.com",
    `frame-src 'self' blob: data:${runner ? ` ${new URL(runner).origin}` : ""}`,
    "worker-src blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}
