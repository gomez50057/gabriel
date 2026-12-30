import { PDFDocument, PDFName, PDFRawStream } from "pdf-lib";

function canvasBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("No se pudo convertir la imagen.")), type, quality);
  });
}

export async function imageToPdf(file) {
  const pdf = await PDFDocument.create();
  const jpeg = /\.jpe?g$/i.test(file.name);
  let data = await file.arrayBuffer();
  if (/\.webp$/i.test(file.name)) {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    canvas.getContext("2d").drawImage(bitmap, 0, 0);
    bitmap.close();
    data = await (await canvasBlob(canvas, "image/png")).arrayBuffer();
    canvas.width = 0;
  }
  const image = jpeg ? await pdf.embedJpg(data) : await pdf.embedPng(data);
  const { width, height } = image.scaleToFit(842, 842);
  pdf.addPage([width, height]).drawImage(image, { width, height });
  return new Blob([await pdf.save()], { type: "application/pdf" });
}

// Solo se recomprimen fotos RGB simples. Se conservan los textos, vectores y máscaras.
export async function compressResources(pdf) {
  const name = PDFName.of;
  for (const [ref, stream] of pdf.context.enumerateIndirectObjects()) {
    if (!(stream instanceof PDFRawStream) || stream.getContentsSize() < 512) continue;
    const dict = stream.dict;
    const filter = dict.get(name("Filter"));
    if (dict.has(name("DecodeParms")) || dict.has(name("F"))) continue;
    if (!filter && stream.getContentsSize() < 32 * 1024 * 1024) {
      const packed = pdf.context.flateStream(stream.getContents()).getContents();
      if (packed.length >= stream.getContentsSize()) continue;
      dict.set(name("Filter"), name("FlateDecode"));
      pdf.context.assign(ref, PDFRawStream.of(dict, packed));
      continue;
    }
    if (filter !== name("DCTDecode") || dict.get(name("Subtype")) !== name("Image") ||
        dict.get(name("ColorSpace")) !== name("DeviceRGB") ||
        ["Decode", "Mask", "SMask"].some((key) => dict.has(name(key)))) continue;
    const width = dict.lookup(name("Width"))?.asNumber?.();
    const height = dict.lookup(name("Height"))?.asNumber?.();
    if (!width || !height || width * height > 40000000) continue;
    const canvas = document.createElement("canvas");
    try {
      const bitmap = await createImageBitmap(new Blob([stream.getContents()], { type: "image/jpeg" }), { imageOrientation: "none" });
      if (bitmap.width !== width || bitmap.height !== height) {
        bitmap.close();
        continue;
      }
      const scale = Math.min(1, 2000 / Math.max(width, height));
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      const blob = await canvasBlob(canvas, "image/jpeg", 0.72);
      if (blob.size >= stream.getContentsSize()) continue;
      const bytes = new Uint8Array(await blob.arrayBuffer());
      dict.set(name("Width"), pdf.context.obj(canvas.width));
      dict.set(name("Height"), pdf.context.obj(canvas.height));
      pdf.context.assign(ref, PDFRawStream.of(dict, bytes));
    } catch {
      // Una imagen no compatible se conserva en su formato original.
    } finally {
      canvas.width = 0;
    }
  }
}

export async function exportImages(documents, pages, format, onProgress) {
  const { openReader } = await import("./pdfReader.js");
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  const type = format === "jpg" ? "image/jpeg" : "image/png";
  let task;
  let currentId;
  try {
    for (const [index, item] of pages.entries()) {
      onProgress(`Imagen ${index + 1} de ${pages.length}…`);
      let page;
      if (item.docId) {
        if (currentId !== item.docId) {
          await task?.destroy();
          currentId = item.docId;
          task = openReader(documents.find(({ id }) => id === currentId).file);
        }
        page = await (await task.promise).getPage(item.pageIndex + 1);
      }
      const rotation = (item.baseRotation + item.rotation) % 360;
      const { width, height } = page
        ? page.getViewport({ scale: 1, rotation })
        : { width: item.size[rotation % 180 ? 1 : 0], height: item.size[rotation % 180 ? 0 : 1] };
      const scale = Math.min(2, 4096 / Math.max(width, height));
      canvas.width = Math.ceil(width * scale);
      canvas.height = Math.ceil(height * scale);
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      if (page) {
        await page.render({ canvas, canvasContext: context, viewport: page.getViewport({ rotation, scale }) }).promise;
        page.cleanup();
      }
      const blob = await canvasBlob(canvas, type, 0.92);
      if (pages.length === 1) return blob;
      zip.file(`pagina-${String(index + 1).padStart(4, "0")}.${format}`, blob);
    }
    return zip.generateAsync({ type: "blob", streamFiles: true });
  } finally {
    canvas.width = 0;
    await task?.destroy();
  }
}
