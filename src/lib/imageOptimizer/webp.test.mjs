import assert from "node:assert/strict";
import test from "node:test";
import { cleanWebP, encodeToTarget, settingsError, shouldUsePica } from "./webp.mjs";

function chunk(name, bytes) {
  const result = Buffer.alloc(8 + bytes.length + bytes.length % 2);
  result.write(name);
  result.writeUInt32LE(bytes.length, 4);
  result.set(bytes, 8);
  return result;
}

function webp(flags, ...chunks) {
  const header = Buffer.from("RIFF0000WEBP");
  const extended = chunk("VP8X", [flags, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const body = Buffer.concat([extended, ...chunks]);
  header.writeUInt32LE(body.length + 4, 4);
  return new Blob([header, body], { type: "image/webp" });
}

test("elimina EXIF y XMP con relleno sin cambiar ICC, alfa ni los bytes de imagen", async () => {
  const data = [chunk("ICCP", [1, 2, 3]), chunk("ALPH", [0, 167]), chunk("VP8 ", [2, 3, 4, 5])];
  const file = webp(0x3c, ...data, chunk("EXIF", [1, 2, 3]), chunk("XMP ", [4, 5]));
  const { blob } = await cleanWebP(file);
  assert.deepEqual(await blob.arrayBuffer(), await webp(0x30, ...data).arrayBuffer());
  assert.equal((await cleanWebP(blob)).blob, blob);
});

test("identifica EXIF con orientación y rechaza bloques incompletos", async () => {
  const exif = Buffer.from("45786966000049492a00080000000100120103000100000006000000", "hex");
  const file = webp(8, chunk("EXIF", exif));
  assert.equal((await cleanWebP(file)).oriented, true);
  await assert.rejects(cleanWebP(file.slice(0, file.size - 1)), /incompleto/);
  assert.equal(await cleanWebP(new Blob(["jpeg"])), null);
});

test("elige la mayor calidad dentro del objetivo y respeta el mínimo automático", async () => {
  const encode = async quality => ({ size: quality * 1024 });
  assert.equal((await encodeToTarget(encode, 90, 0)).quality, 90);
  assert.equal((await encodeToTarget(encode, 90, 83 * 1024)).quality, 83);
  assert.equal((await encodeToTarget(encode, 90, 64 * 1024)).quality, 70);
  assert.equal((await encodeToTarget(encode, 55, 20 * 1024)).quality, 55);
});

test("acepta el ancho original y solo valida el peso cuando está activado", () => {
  const options = { maxWidth: "", targetEnabled: true, targetKB: 100 };
  assert.equal(settingsError(options), "");
  assert.match(settingsError({ ...options, targetKB: 0 }), /peso objetivo/);
  assert.equal(settingsError({ ...options, targetKB: "", targetEnabled: false }), "");
});

test("solo usa Pica al reducir el ancho al 50 % o menos", () => {
  assert.equal(shouldUsePica(2400, 1201), false);
  assert.equal(shouldUsePica(2400, 1200), true);
  assert.equal(shouldUsePica(2400, 800), true);
  assert.equal(shouldUsePica(800, 1200), false);
});

test("sin meta busca un ahorro moderado y conserva la calidad si no lo consigue", async () => {
  const encode = async quality => ({ size: quality * 1024 });
  assert.equal((await encodeToTarget(encode, 90, 0, 87 * 1024)).quality, 87);
  assert.equal((await encodeToTarget(encode, 90, 0, 85 * 1024)).quality, 85);
  assert.equal((await encodeToTarget(encode, 90, 0, 80 * 1024)).quality, 90);
  assert.equal((await encodeToTarget(encode, 96, 0, 87 * 1024)).quality, 96);
  assert.equal((await encodeToTarget(encode, 90, 78 * 1024, 87 * 1024)).quality, 78);
});
