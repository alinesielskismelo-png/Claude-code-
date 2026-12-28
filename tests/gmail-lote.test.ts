// Lote do Gmail: várias conversas num só pedido (no Cloudflare cada pedido conta no limite de 50).
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseBatch } from "../lib/gws/batch.ts";

test("lê as partes do lote na ordem pedida, com status e JSON", () => {
  const b = "batch_abc";
  const text = [
    `--${b}\r\nContent-Type: application/http\r\nContent-ID: <response-p1>\r\n\r\nHTTP/1.1 429 Too Many Requests\r\nContent-Type: application/json\r\n\r\n{"error":{"code":429,"message":"rateLimitExceeded"}}\r\n`,
    `--${b}\r\nContent-Type: application/http\r\nContent-ID: <response-p0>\r\n\r\nHTTP/1.1 200 OK\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n{"id":"t0","messages":[{"id":"m1"}]}\r\n`,
    `--${b}--`,
  ].join("");
  const out = parseBatch(text, `multipart/mixed; boundary=${b}`, 3);
  assert.deepEqual(out[0], { status: 200, body: { id: "t0", messages: [{ id: "m1" }] } });
  assert.equal(out[1]?.status, 429);
  assert.equal(out[2], null);
});

test("sem boundary, nada é lido", () => {
  assert.deepEqual(parseBatch("x", "text/plain", 2), [null, null]);
});
