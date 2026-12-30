import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { boardLayout, mosaicCompactor, readingOrder } from "./imageBoardLayout.js";
import { defaultItems, portfolioRecentProjects } from "./portfolioBoardData.js";

function checkLayout(layout, columns) {
  const cells = new Set();
  for (const { x, y, w, h } of layout) {
    assert.ok(x >= 0 && y >= 0 && x + w <= columns);
    for (let row = y; row < y + h; row++) {
      for (let col = x; col < x + w; col++) {
        const cell = row * columns + col;
        assert.ok(!cells.has(cell), "Las tarjetas no deben solaparse");
        cells.add(cell);
      }
    }
  }
}

test("cada ficha tiene un enlace único, datos y una imagen local", () => {
  const slugs = new Set();
  for (const item of defaultItems) {
    assert.match(item.slug, /^[a-z0-9-]+$/);
    assert.ok(!slugs.has(item.slug));
    slugs.add(item.slug);
    assert.ok(item.description && item.objective && item.result && item.tools.length);
    assert.ok(existsSync(new URL("../../../public" + item.src, import.meta.url)));
    if (item.videoId) assert.equal(item.href, "https://youtu.be/" + item.videoId);
  }
  for (const project of portfolioRecentProjects) {
    assert.equal(defaultItems.find(item => item.id === project.id)?.href, project.links[0].href);
  }
});

test("el mosaico conserva medidas y no se solapa al redimensionar o recargar", () => {
  for (const columns of [1, 2, 3, 4]) {
    const layout = boardLayout(defaultItems, null, columns);
    assert.ok(new Set(layout.map(slot => slot.h)).size > 1);
    checkLayout(layout, columns);
    const resized = mosaicCompactor(layout).compact(layout.map((slot, i) =>
      i === 1 ? { ...slot, h: 9, w: columns } : slot), columns);
    checkLayout(resized, columns);
    assert.deepEqual(boardLayout(defaultItems, resized, columns), resized);
  }
});

test("mover una tarjeta ancha una columna desplaza a su vecina", () => {
  const layout = boardLayout(defaultItems, null, 3);
  const [first, second] = readingOrder(layout);
  const moved = mosaicCompactor(layout).compact(layout.map(slot =>
    slot.i === first.i ? { ...slot, x: 1, moved: true } : slot), 3);
  checkLayout(moved, 3);
  assert.equal(moved[0].i, second.i);
  assert.equal(moved[1].i, first.i);
});
