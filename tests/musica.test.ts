// Rode com: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { capaGrande, ehServidorDeMusica, lerLinkApple, lookup, search } from "../lib/musica.ts";

const resp = (body: unknown, ok = true) => ({ ok, status: ok ? 200 : 404, json: async () => body, text: async () => String(body) }) as unknown as Response;

test("lê links do Apple Music", () => {
  const a = lerLinkApple("https://music.apple.com/br/album/its-called-freefall/1133417870?i=1133417877&uo=4")!;
  assert.deepEqual([a.pais, a.tipo, a.id, a.faixa], ["br", "album", "1133417870", "1133417877"]);
  assert.equal(a.url, "https://music.apple.com/br/album/its-called-freefall/1133417870?i=1133417877");
  const s = lerLinkApple("https://music.apple.com/us/song/freefall/1133417877")!;
  assert.deepEqual([s.pais, s.tipo, s.id, s.faixa], ["us", "song", "1133417877", ""]);
  assert.equal(lerLinkApple("https://music.apple.com/br/playlist/minha/pl.u-abc123")!.id, "pl.u-abc123");
  assert.equal(lerLinkApple("https://exemplo.com/br/album/x/1"), null);
  assert.equal(lerLinkApple("não é link"), null);
});

test("capa em 600x600", () => {
  assert.equal(capaGrande("https://is1-ssl.mzstatic.com/image/thumb/Music/v4/aa/source/100x100bb.jpg"), "https://is1-ssl.mzstatic.com/image/thumb/Music/v4/aa/source/600x600bb.jpg");
});

test("lookup de faixa pelo iTunes", async () => {
  const pedidos: string[] = [];
  const m = await lookup({ url: "https://music.apple.com/br/album/x/111?i=222" }, async (u) => {
    pedidos.push(u);
    return resp({ results: [{ wrapperType: "track", trackName: "It's Called: Freefall", artistName: "Rainbow Kitten Surprise", collectionName: "How to: Friend, Love, Freefall", artworkUrl100: "https://x.mzstatic.com/a/100x100bb.jpg", trackViewUrl: "https://music.apple.com/br/album/x/111?i=222&uo=4", previewUrl: "https://audio-ssl.itunes.apple.com/p.m4a", releaseDate: "2018-04-06T07:00:00Z", primaryGenreName: "Alternativa" }] });
  });
  assert.match(pedidos[0], /^https:\/\/itunes\.apple\.com\/lookup\?id=222&country=br/);
  assert.equal(m.nome, "It's Called: Freefall");
  assert.equal(m.artista, "Rainbow Kitten Surprise");
  assert.equal(m.tipo, "musica");
  assert.equal(m.capa, "https://x.mzstatic.com/a/600x600bb.jpg");
  assert.equal(m.link, "https://music.apple.com/br/album/x/111?i=222");
  assert.equal(m.ano, "2018");
});

test("playlist cai na página pública", async () => {
  const html = '<meta property="og:title" content="Minha trilha on Apple Music"><meta property="og:image" content="https://x.mzstatic.com/p/1200x630cw.jpg">';
  const m = await lookup({ url: "https://music.apple.com/br/playlist/minha/pl.u-abc" }, async () => resp(html));
  assert.equal(m.tipo, "playlist");
  assert.equal(m.nome, "Minha trilha");
});

test("Spotify continua aceito (oEmbed)", async () => {
  let pedido = "";
  const m = await lookup({ url: "https://open.spotify.com/track/abc?si=1" }, async (u) => { pedido = u; return resp({ title: "Freefall", thumbnail_url: "https://i.scdn.co/image/x" }); });
  assert.match(pedido, /^https:\/\/open\.spotify\.com\/oembed\?url=/);
  assert.equal(m.fonte, "spotify");
  assert.equal(m.nome, "Freefall");
  assert.equal(m.capa, "https://i.scdn.co/image/x");
});

test("recusa links de outros sites", async () => {
  await assert.rejects(lookup({ url: "https://evil.example/x" }, async () => resp({})), /Apple Music/);
  await assert.rejects(lookup({ url: "" }, async () => resp({})), /Cole o link/);
});

test("busca por nome", async () => {
  const r = await search({ termo: "freefall" }, async (u) => { assert.match(u, /search\?term=freefall&media=music&entity=song/); return resp({ results: [{ wrapperType: "track", trackName: "Freefall", artistName: "RKS" }] }); });
  assert.equal(r.resultados[0].nome, "Freefall");
});

test("nomes do servidor", () => {
  assert.ok(ehServidorDeMusica("apple-music"));
  assert.ok(ehServidorDeMusica("Apple Music"));
  assert.ok(!ehServidorDeMusica("google-calendar"));
});
