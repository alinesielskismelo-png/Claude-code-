/**
 * Músicas pelo link: o artefato cola um link do Apple Music (ou do Spotify) e recebe
 * nome, artista, álbum, capa, link e a prévia de 30 s, quando houver.
 *
 * O runner bloqueia fetch (connect-src 'none'), então a busca passa por aqui, como os
 * conectores do Google: window.claude.use("mcp").callTool("apple-music", "lookup", { url }).
 *
 * Fontes, sem chave nem conta:
 * - iTunes Search/Lookup API (itunes.apple.com/lookup e /search), oficial e pública.
 * - Página pública do Apple Music (metatags og:) para playlists e links que a API não acha.
 * - oEmbed público do Spotify (open.spotify.com/oembed): traz nome e capa, sem artista.
 * Só esses três endereços são consultados (nada de URL livre vinda do artefato).
 */

export class MusicaError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

export type Musica = {
  fonte: "apple" | "spotify";
  tipo: "musica" | "album" | "playlist" | "artista" | "outro";
  nome: string;
  artista: string;
  album: string;
  capa: string;
  link: string;
  previa: string;
  ano: string;
  genero: string;
};

const vazio = (fonte: Musica["fonte"], link: string): Musica => ({
  fonte, tipo: "outro", nome: "", artista: "", album: "", capa: "", link, previa: "", ano: "", genero: "",
});

const APPLE_HOSTS = new Set(["music.apple.com", "geo.music.apple.com", "itunes.apple.com", "embed.music.apple.com"]);
const SPOTIFY_HOSTS = new Set(["open.spotify.com", "spotify.link"]);

/** Capa em 600×600 (a API devolve 100×100, mas o mesmo arquivo existe em tamanhos maiores). */
export function capaGrande(u: string | undefined, lado = 600): string {
  if (!u) return "";
  return u.replace(/\/(\d+)x(\d+)(bb|cc|sr)?(-\d+)?\.(jpg|png|webp)$/i, `/${lado}x${lado}bb.$5`);
}

export type LinkApple = { pais: string; tipo: string; id: string; faixa: string; url: string };

/** Lê um link do Apple Music: país, tipo (album/song/playlist/artist), id e faixa (?i=). */
export function lerLinkApple(raw: string): LinkApple | null {
  let u: URL;
  try { u = new URL(raw.trim()); } catch { return null; }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  if (!APPLE_HOSTS.has(u.hostname.toLowerCase())) return null;
  const p = u.pathname.split("/").filter(Boolean);
  let pais = "br";
  if (p[0] && /^[a-z]{2}$/i.test(p[0])) pais = p.shift()!.toLowerCase();
  const tipo = (p[0] || "").toLowerCase();
  const ultimo = p[p.length - 1] || "";
  const id = tipo === "playlist" ? (/^pl\.[\w-]+$/.test(ultimo) ? ultimo : "") : (/^(id)?\d+$/.test(ultimo) ? ultimo.replace(/^id/, "") : "");
  const faixa = (u.searchParams.get("i") || "").replace(/\D/g, "");
  return { pais, tipo, id, faixa, url: `https://music.apple.com${u.pathname}${faixa ? `?i=${faixa}` : ""}` };
}

type ItunesItem = {
  wrapperType?: string; kind?: string; trackName?: string; collectionName?: string; artistName?: string;
  artworkUrl100?: string; trackViewUrl?: string; collectionViewUrl?: string; artistLinkUrl?: string;
  previewUrl?: string; releaseDate?: string; primaryGenreName?: string;
};

function deItunes(it: ItunesItem, link: string): Musica {
  const faixa = it.wrapperType === "track";
  const artista = it.wrapperType === "artist";
  return {
    fonte: "apple",
    tipo: faixa ? "musica" : artista ? "artista" : it.wrapperType === "collection" ? "album" : "outro",
    nome: (faixa ? it.trackName : artista ? it.artistName : it.collectionName) || "",
    artista: it.artistName || "",
    album: it.collectionName || "",
    capa: capaGrande(it.artworkUrl100),
    link: limparLink(it.trackViewUrl || it.collectionViewUrl || it.artistLinkUrl) || link,
    previa: it.previewUrl || "",
    ano: (it.releaseDate || "").slice(0, 4),
    genero: it.primaryGenreName || "",
  };
}

/** Tira os parâmetros de rastreio (uo=4 etc.) e mantém só ?i= da faixa. */
function limparLink(u?: string): string {
  if (!u) return "";
  try {
    const x = new URL(u);
    const i = x.searchParams.get("i");
    return `https://music.apple.com${x.pathname}${i ? `?i=${i}` : ""}`;
  } catch { return u; }
}

type Busca = (url: string) => Promise<Response>;
const padrao: Busca = (url) => fetch(url, {
  headers: { "user-agent": "Mozilla/5.0 (compatible; SielskisWorkspace/1.0)", "accept-language": "pt-BR,pt;q=0.9" },
  signal: AbortSignal.timeout(8000),
  cache: "no-store",
});

async function itunes(caminho: string, busca: Busca): Promise<ItunesItem[]> {
  const r = await busca(`https://itunes.apple.com/${caminho}`);
  if (!r.ok) throw new MusicaError("source_error", `O Apple Music respondeu ${r.status}.`);
  const j = (await r.json()) as { results?: ItunesItem[] };
  return j.results || [];
}

function meta(html: string, prop: string): string {
  const re = new RegExp(`<meta[^>]+(?:property|name)=["']${prop.replace(/[.:]/g, "\\$&")}["'][^>]*>`, "i");
  const tag = html.match(re)?.[0] || "";
  const v = tag.match(/content=["']([^"']*)["']/i)?.[1] || "";
  return v.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();
}

/** Plano B: a página pública do Apple Music (serve para playlists). */
async function paginaApple(l: LinkApple, busca: Busca): Promise<Musica> {
  const r = await busca(l.url);
  if (!r.ok) throw new MusicaError("not_found", "Não achei esse link no Apple Music.");
  const html = (await r.text()).slice(0, 400_000);
  const m = vazio("apple", l.url);
  m.tipo = l.tipo === "playlist" ? "playlist" : l.tipo === "album" ? "album" : l.tipo === "song" ? "musica" : "outro";
  const titulo = meta(html, "apple:title") || meta(html, "og:title");
  m.nome = titulo.replace(/\s+(no|on) Apple Music$/i, "").replace(/\s+[-–]\s+Apple Music$/i, "").replace(/^‎/, "");
  m.capa = capaGrande(meta(html, "og:image"));
  const desc = meta(html, "og:description");
  const by = m.nome.match(/^(.*?)\s+(?:by|de|por)\s+(.+)$/i);
  if (by && m.tipo !== "playlist") { m.nome = by[1]; m.artista = by[2]; }
  else if (desc && m.tipo !== "playlist") m.artista = desc.split(/\s+[·•|]\s+/)[0] || "";
  if (!m.nome) throw new MusicaError("not_found", "Não consegui ler esse link do Apple Music.");
  return m;
}

async function spotify(link: string, busca: Busca): Promise<Musica> {
  const r = await busca(`https://open.spotify.com/oembed?url=${encodeURIComponent(link)}`);
  if (!r.ok) throw new MusicaError("not_found", "Não achei esse link no Spotify.");
  const j = (await r.json()) as { title?: string; thumbnail_url?: string };
  const m = vazio("spotify", link.split("?")[0]);
  const t = (link.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist|artist)\//i)?.[1] || "").toLowerCase();
  m.tipo = t === "track" ? "musica" : t === "album" ? "album" : t === "playlist" ? "playlist" : t === "artist" ? "artista" : "outro";
  m.nome = j.title || "";
  m.capa = j.thumbnail_url || "";
  return m;
}

/** {url} → dados da música. Apple Music primeiro; Spotify continua aceito. */
export async function lookup(args: Record<string, unknown>, busca: Busca = padrao): Promise<Musica> {
  const raw = String(args.url ?? args.link ?? "").trim().slice(0, 600);
  if (!raw) throw new MusicaError("invalid_argument", "Cole o link da música.");
  let host = "";
  try { host = new URL(raw).hostname.toLowerCase(); } catch { throw new MusicaError("invalid_argument", "Isso não parece um link."); }

  if (SPOTIFY_HOSTS.has(host)) return spotify(raw, busca);

  const l = lerLinkApple(raw);
  if (!l) throw new MusicaError("invalid_argument", "Use um link do Apple Music (music.apple.com) ou do Spotify.");
  const id = l.faixa || (l.tipo === "playlist" ? "" : l.id);
  if (id) {
    const res = await itunes(`lookup?id=${id}&country=${l.pais}&lang=pt_br`, busca);
    const it = res.find((x) => (l.faixa ? x.wrapperType === "track" : true)) || res[0];
    if (it) return deItunes(it, l.url);
    if (l.pais !== "us") {
      const us = await itunes(`lookup?id=${id}&country=us`, busca);
      if (us[0]) return deItunes(us[0], l.url);
    }
  }
  return paginaApple(l, busca);
}

/** {termo, limite?} → até 8 músicas do Apple Music (para quem só lembra o nome). */
export async function search(args: Record<string, unknown>, busca: Busca = padrao): Promise<{ resultados: Musica[] }> {
  const termo = String(args.termo ?? args.query ?? args.q ?? "").trim().slice(0, 120);
  if (!termo) throw new MusicaError("invalid_argument", "Escreva o nome da música.");
  const limite = Math.min(Math.max(Number(args.limite ?? args.limit) || 6, 1), 8);
  const res = await itunes(`search?term=${encodeURIComponent(termo)}&media=music&entity=song&country=br&lang=pt_br&limit=${limite}`, busca);
  return { resultados: res.map((it) => deItunes(it, "")) };
}

/** "apple-music", "Apple Music", "musica", "spotify"… */
export function ehServidorDeMusica(server: string): boolean {
  const k = server.toLowerCase().replace(/[^a-z]/g, "");
  return k.includes("applemusic") || k === "musica" || k === "music" || k === "spotify" || k === "itunes";
}

export async function callMusica(tool: string, args: Record<string, unknown>): Promise<unknown> {
  const t = tool.replace(/^.*__/, "");
  if (t === "lookup" || t === "link" || t === "info") return lookup(args);
  if (t === "search" || t === "buscar") return search(args);
  throw new MusicaError("unknown_tool", `A ferramenta "${tool}" não existe para músicas.`);
}
