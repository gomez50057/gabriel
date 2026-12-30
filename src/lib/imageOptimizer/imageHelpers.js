import { downloadBlob } from "@/lib/watermark/downloadFile";
import { processImage } from "./processImage.mjs";
export { bytesToReadableSize as formatBytes } from "@/lib/watermark/fileTypeUtils";

export { downloadBlob };

export function formatChange(before, after) {
  if (before === after) return "Sin cambio";
  const percent = Math.abs(before - after) / before * 100;
  const amount = percent < 1 ? "< 1" : percent < 100 && percent >= 99.5 ? "> 99" : Math.round(percent);
  return `${amount} % ${after > before ? "más" : "menos"}`;
}

export function getFileNameWithoutExtension(fileName = "") {
  const lastDotIndex = fileName.lastIndexOf(".");

  if (lastDotIndex <= 0) {
    return fileName;
  }

  return fileName.slice(0, lastDotIndex);
}

export function getOutputFileName(originalName, extension = "webp", existingNames = new Set()) {
  const cleanExtension = extension.replace(".", "");
  const baseName = getFileNameWithoutExtension(originalName) || "imagen";
  let fileName = `${baseName}.${cleanExtension}`;
  let counter = 1;

  while (existingNames.has(fileName)) {
    fileName = `${baseName}-${counter}.${cleanExtension}`;
    counter += 1;
  }

  existingNames.add(fileName);
  return fileName;
}

export function createImagePreview(file) {
  return URL.createObjectURL(file);
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);

    image.onerror = () => {
      reject(new Error("El navegador no pudo leer esta imagen. Revisa el formato o el archivo."));
    };

    image.src = url;
  });
}

// La cola de la herramienta ejecuta un solo trabajo a la vez.
export function createImageProcessor() {
  let worker;
  function dispose() {
    worker?.terminate();
    worker = null;
  }

  async function optimize(file, originalUrl, settings, signal) {
    if (typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined" &&
        OffscreenCanvas.prototype.convertToBlob && typeof createImageBitmap === "function") {
      const reply = await new Promise((resolve, reject) => {
        const abort = () => {
          dispose();
          reject(signal.reason);
        };
        function finish(data) {
          signal.removeEventListener("abort", abort);
          if (worker) worker.onmessage = worker.onerror = worker.onmessageerror = null;
          resolve(data);
        }
        try {
          worker ??= new Worker(new URL("./optimizer.worker.js", import.meta.url), { type: "module" });
          signal.addEventListener("abort", abort, { once: true });
          worker.onmessage = event => finish(event.data);
          worker.onerror = worker.onmessageerror = () => {
            dispose();
            finish({ fallback: true });
          };
          worker.postMessage({ file, settings });
        } catch {
          dispose();
          finish({ fallback: true });
        }
      });
      if (reply.error) throw new Error(reply.error);
      if (reply.result) return reply.result;
    }

    signal.throwIfAborted();
    const image = await loadImage(originalUrl);
    return processImage(file, image, settings, { signal });
  }

  return { optimize, dispose };
}

export async function downloadImagesZip(images, fileName = "imagenes-optimizadas-webp.zip") {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const names = new Set();

  images.forEach((image) => {
    if (image.optimizedBlob) {
      zip.file(getOutputFileName(image.originalName, "webp", names), image.optimizedBlob);
    }
  });

  const zipBlob = await zip.generateAsync({ type: "blob" });
  downloadBlob(zipBlob, fileName);
}
