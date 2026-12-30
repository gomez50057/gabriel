import { processImage } from "./processImage.mjs";

self.onmessage = async ({ data: { file, settings } }) => {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
    const result = await processImage(file, bitmap, settings, { background: true });
    self.postMessage({ result });
  } catch (error) {
    // Algunos navegadores solo decodifican ciertos formatos con un elemento Image.
    if (!bitmap || error instanceof DOMException) self.postMessage({ fallback: true });
    else self.postMessage({ error: error.message });
  } finally {
    bitmap?.close();
  }
};
