import { cleanWebP, defaultQuality, encodeToTarget, shouldUsePica } from "./webp.mjs";

let resizer;

async function resizeImageToCanvas(image, settings, background) {
  const sourceWidth = image.naturalWidth || image.width;
  const sourceHeight = image.naturalHeight || image.height;
  const maxWidth = settings.maxWidth === "" ? sourceWidth : Number(settings.maxWidth);
  if (!sourceWidth || !sourceHeight || !Number.isInteger(maxWidth) || maxWidth < 1) {
    throw new Error("Revisa las dimensiones de la imagen y el ancho máximo.");
  }
  const targetWidth = settings.preventUpscale ? Math.min(sourceWidth, maxWidth) : maxWidth;
  const targetHeight = settings.keepAspectRatio
    ? Math.max(1, Math.round(sourceHeight * (targetWidth / sourceWidth)))
    : sourceHeight;
  if (targetWidth > 16383 || targetHeight > 16383 || targetWidth * targetHeight > 64 * 1024 ** 2) {
    throw new Error("La salida es demasiado grande. Reduce el ancho máximo.");
  }
  const canvas = background
    ? new OffscreenCanvas(targetWidth, targetHeight)
    : document.createElement("canvas");
  if (!background) {
    canvas.width = targetWidth;
    canvas.height = targetHeight;
  }
  const context = canvas.getContext("2d", { alpha: true });
  if (!context) throw new Error("Memoria insuficiente. Prueba con un ancho menor.");

  const dimensions = { width: targetWidth, height: targetHeight };
  if (shouldUsePica(sourceWidth, targetWidth)) {
    try {
      if (!resizer) {
        const { Pica } = await import("pica/pica_main");
        // Pica también pide lienzos temporales sin preferencia explícita por OffscreenCanvas.
        class WorkerPica extends Pica {
          createCanvas(width, height) {
            return new OffscreenCanvas(width, height);
          }
        }
        const Resizer = background ? WorkerPica : Pica;
        resizer = new Resizer({ features: ["js", "wasm"] });
      }
      await resizer.resize(image, canvas, { filter: "mks2013" });
      return { canvas, dimensions, method: "pica" };
    } catch {
      // Si no se puede cargar Pica, todavía podemos usar el escalado del navegador.
      context.clearRect(0, 0, targetWidth, targetHeight);
    }
  }
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, targetWidth, targetHeight);

  return { canvas, dimensions, method: "canvas" };
}

async function canvasToBlob(canvas, quality) {
  const type = "image/webp";
  const blob = canvas.convertToBlob
    ? await canvas.convertToBlob({ type, quality })
    : await new Promise(resolve => canvas.toBlob(resolve, type, quality));
  if (!blob || blob.type !== type) {
    throw new Error("El navegador no pudo exportar a WebP. Prueba con un ancho menor u otro navegador.");
  }
  return blob;
}

export async function processImage(file, image, settings, { signal, background = false } = {}) {
  const originalDimensions = {
    width: image.naturalWidth || image.width,
    height: image.naturalHeight || image.height,
  };
  const limit = settings.targetEnabled ? settings.targetKB * 1024 : 0;
  const webp = await cleanWebP(file);
  signal?.throwIfAborted();
  const sameWidth = !settings.maxWidth || settings.maxWidth === originalDimensions.width ||
    (settings.preventUpscale && settings.maxWidth > originalDimensions.width);
  const preserve = sameWidth && webp && !webp.oriented;
  function original() {
    return { blob: webp.blob, originalDimensions, dimensions: originalDimensions, quality: null };
  }
  if (webp?.animated) {
    if (!preserve || settings.quality !== defaultQuality) {
      throw new Error("Para conservar la animación, restablece los ajustes de ancho y calidad.");
    }
    return original();
  }
  if (preserve && settings.quality === defaultQuality && (!limit || webp.blob.size <= limit)) {
    return original();
  }
  const { canvas, dimensions, method } = await resizeImageToCanvas(image, settings, background);
  try {
    const result = await encodeToTarget(quality => {
      signal?.throwIfAborted();
      return canvasToBlob(canvas, quality / 100);
    }, settings.quality, limit, file.size);
    if (preserve && webp.blob.size <= result.blob.size) return original();
    return { ...result, originalDimensions, dimensions, method };
  } finally {
    canvas.width = canvas.height = 0;
  }
}
