import assert from "node:assert/strict";
import test from "node:test";
import JSZip from "jszip";
import { degrees, PDFDocument, PDFName } from "pdf-lib";
import { initialHistory, pageHistory } from "./pageHistory.mjs";
import { buildPdfFromPages, buildPdfZip } from "./pdfOperations.mjs";

async function createSourcePdf() {
  const source = await PDFDocument.create();
  source.addPage().setRotation(degrees(90));
  source.addPage();
  return source.save();
}

test("deshace y rehace varias ediciones y descarta la rama anterior al editar", () => {
  const edit = (state, pages) => pageHistory(state, { type: "edit", pages });
  const undo = (state) => pageHistory(state, { type: "undo" });
  const redo = (state) => pageHistory(state, { type: "redo" });
  const first = edit(initialHistory, [1, 2]);
  const last = edit(edit(first, [1, 2, 2]), [2, 1, 2]);
  assert.equal(undo(undo(last)).present, first.present);
  assert.equal(redo(redo(undo(undo(last)))).present, last.present);
  const branch = edit(undo(last), [1]);
  assert.equal(redo(branch), branch);
  assert.equal(pageHistory(branch, { type: "clear" }), initialHistory);
});

test("numera una página original y una hoja en blanco girada desde un Blob", async () => {
  const source = { id: "a", file: new Blob([await createSourcePdf()]) };
  const result = await buildPdfFromPages([source], [
    { docId: "a", pageIndex: 0, rotation: 0 },
    { docId: null, size: [350, 500], rotation: 270 },
  ], "numerado", { numbering: "bottom" });
  const pdf = await PDFDocument.load(result);
  assert.equal(pdf.getPage(1).getWidth(), 350);
  assert.deepEqual(pdf.getPages().map((page) => page.getRotation().angle), [90, 270]);
  for (const page of pdf.getPages()) assert.ok(page.node.get(PDFName.of("Contents")));
});

test("comprime flujos de texto sin convertir las páginas en imágenes", async () => {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage();
  const stream = pdf.context.stream("0 0 m 10 10 l S\n".repeat(3000));
  page.node.addContentStream(pdf.context.register(stream));
  const files = [{ id: "a", bytes: await pdf.save() }];
  const pages = [{ docId: "a", pageIndex: 0, rotation: 0 }];
  const compact = await buildPdfFromPages(files, pages, "compacto", { compress: true });
  assert.ok(compact.length < files[0].bytes.length);
  assert.equal((await PDFDocument.load(compact)).getPageCount(), 1);
});

test("genera un PDF real y conserva la rotación solicitada", async () => {
  const documents = [{
    id: "source",
    name: "origen.pdf",
    bytes: await createSourcePdf(),
  }];
  const pages = [
    { docId: "source", pageIndex: 1, rotation: 90 },
    { docId: "source", pageIndex: 0, rotation: 0 },
  ];

  const output = await PDFDocument.load(
    await buildPdfFromPages(documents, pages, "resultado")
  );
  assert.equal(output.getPageCount(), 2);
  assert.deepEqual(output.getPages().map((page) => page.getRotation().angle), [90, 90]);
});

test("intercala documentos y conserva los giros independientes de páginas repetidas", async () => {
  const second = await PDFDocument.create();
  second.addPage([320, 450]);
  const documents = [
    { id: "a", bytes: await createSourcePdf() },
    { id: "b", bytes: await second.save() },
  ];
  const pages = [
    { docId: "a", pageIndex: 0, rotation: 90 },
    { docId: "b", pageIndex: 0, rotation: 0 },
    { docId: "a", pageIndex: 0, rotation: 180 },
  ];
  const pdf = await PDFDocument.load(await buildPdfFromPages(documents, pages, "mezcla"));
  assert.deepEqual(pdf.getPages().map((page) => page.getRotation().angle), [180, 0, 270]);
  assert.equal(pdf.getPage(1).getWidth(), 320);
});

test("genera un ZIP con un PDF por grupo", async () => {
  const documents = [{
    id: "source",
    name: "origen.pdf",
    bytes: await createSourcePdf(),
  }];
  const pages = [
    { docId: "source", pageIndex: 0, rotation: 0 },
    { docId: "source", pageIndex: 1, rotation: 0 },
  ];

  const zip = await JSZip.loadAsync(
    await buildPdfZip(documents, pages, [[0], [1]], "resultado")
  );
  assert.deepEqual(Object.keys(zip.files).sort(), [
    "resultado-parte-1.pdf",
    "resultado-parte-2.pdf",
  ]);
  for (const file of Object.values(zip.files)) {
    const pdf = await PDFDocument.load(await file.async("uint8array"));
    assert.equal(pdf.getPageCount(), 1);
  }
});
