import JSZip from "jszip";
import { compressResources } from "./pdfImages.mjs";
import { degrees, PDFDocument, StandardFonts } from "pdf-lib";
import { loadPdfWithPages } from "./loadPdf.mjs";

export function safeName(value) {
  return String(value || "documento-organizado")
    .replace(/\.pdf$/i, "")
    .replace(/[<>:"/\\|?*]+/g, "-")
    .trim() || "documento-organizado";
}

function numberPage(page, number, font, position) {
  const { x, y, width, height } = page.getCropBox();
  const angle = (page.getRotation().angle + 360) % 360;
  const size = Math.min(11, Math.min(width, height) / 12);
  const text = String(number);
  const half = font.widthOfTextAtSize(text, size) / 2;
  const margin = position === "top" ? -size * 2 : size * 1.4;
  const edge = (length) => margin < 0 ? length + margin : margin;
  const [left, bottom] = {
    0: [width / 2 - half, edge(height)],
    90: [width - edge(width), height / 2 - half],
    180: [width / 2 + half, height - edge(height)],
    270: [edge(width), height / 2 + half],
  }[angle];
  page.drawText(text, { x: x + left, y: y + bottom, size, font, rotate: degrees(angle) });
}

export async function buildPdfFromPages(documents, selectedPages, outputName, options = {}) {
  const output = await PDFDocument.create();
  output.setTitle(safeName(outputName));
  output.setAuthor("Gabriel Gómez Gómez");
  output.setCreator("Organizador de PDF de gabrielgomez.site");
  output.setSubject("PDF organizado localmente");

  // Una copia por origen permite a pdf-lib reutilizar fuentes e imágenes.
  const positions = new Map();
  selectedPages.forEach(({ docId }, index) => {
    if (!docId) return;
    if (!positions.has(docId)) positions.set(docId, []);
    positions.get(docId).push(index);
  });
  const ordered = [];
  for (const [docId, indexes] of positions) {
    const document = documents.find((item) => item.id === docId);
    const bytes = document.bytes ?? await document.file.arrayBuffer();
    const source = await loadPdfWithPages(bytes, document.name);
    const copies = await output.copyPages(
      source,
      indexes.map((index) => selectedPages[index].pageIndex)
    );
    indexes.forEach((index, offset) => { ordered[index] = copies[offset]; });
  }

  const font = options.numbering ? await output.embedFont(StandardFonts.Helvetica) : null;
  for (const [index, item] of selectedPages.entries()) {
    const page = output.addPage(ordered[index] ?? item.size);
    page.setRotation(degrees((page.getRotation().angle + item.rotation + 360) % 360));
    if (font) numberPage(page, index + 1, font, options.numbering);
  }
  if (options.compress) await compressResources(output);
  return output.save({ useObjectStreams: true });
}

export async function buildPdfZip(documents, pages, groups, outputName, options) {
  const zip = new JSZip();
  for (const [index, group] of groups.entries()) {
    const bytes = await buildPdfFromPages(
      documents, group.map((pageIndex) => pages[pageIndex]), outputName, options
    );
    zip.file(`${safeName(outputName)}-parte-${index + 1}.pdf`, bytes);
  }
  return zip.generateAsync({ type: "uint8array", compression: "STORE", streamFiles: true });
}
