import { test } from "node:test";
import assert from "node:assert/strict";
import { PADRAO, outroTamanho, zoomDoChrome } from "../lib/client/tamanho.ts";

test("zoom do Chrome medido pela janela de 1366", () => {
  for (const [dentro, z] of [[1366, 1], [1242, 1.1], [1093, 1.25], [911, 1.5], [1518, 0.9], [781, 1.75]]) assert.equal(zoomDoChrome(1366, dentro), z);
  assert.equal(zoomDoChrome(1366, 1000), null);
  assert.equal(zoomDoChrome(0, 1366), null);
});

test("passos de 100 a 150, sem passar das pontas", () => {
  assert.equal(PADRAO, 110);
  assert.deepEqual([1, 1, 1, 1].reduce<number[]>((l) => [...l, outroTamanho(l.at(-1)!, 1)], [100]), [100, 110, 125, 150, 150]);
  assert.equal(outroTamanho(100, -1), 100);
  assert.equal(outroTamanho(150, -0.25), 125);
  assert.equal(outroTamanho(150, 0), 110);
});
