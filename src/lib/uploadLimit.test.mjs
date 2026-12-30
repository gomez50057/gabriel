import assert from "node:assert/strict";
import test from "node:test";
import { uploadLimit } from "./uploadLimit.mjs";

test("asigna un límite de carga según la memoria informada y respeta el máximo", () => {
  for (const [memory, mb] of [[0.5, 100], [2, 100], [4, 250], [8, 500], [16, 1024], [32, 2048], [64, 2048]]) {
    assert.equal(uploadLimit(memory), mb * 1024 ** 2);
  }
});

test("usa 250 MB si la memoria no está disponible o es inválida", () => {
  for (const memory of [undefined, null, NaN, Infinity, -1, 0]) {
    assert.equal(uploadLimit(memory), 250 * 1024 ** 2);
  }
});
