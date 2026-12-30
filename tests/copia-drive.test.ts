import assert from "node:assert/strict";
import { test } from "node:test";
import { sessaoValida } from "../lib/gws/sessaoDrive.ts";

test("cópia no Drive: só aceita o endereço de envio do Google Drive", () => {
  const boa = "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&upload_id=abc";
  assert.equal(sessaoValida(boa), true);
  for (const ruim of ["", boa.replace("https", "http"), boa.replace("www.googleapis.com", "www.googleapis.com.exemplo.com"), boa.replace("//", "//a@"), boa.replace("/v3/files", "/v3/files/../about"), "https://www.googleapis.com/upload/drive/v3/files"])
    assert.equal(sessaoValida(ruim), false, ruim);
});
