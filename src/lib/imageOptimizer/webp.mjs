export const defaultQuality = 90;
const fourCC = (bytes, index) => String.fromCharCode(...bytes.subarray(index, index + 4));
const view = bytes => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

async function read(file, start, length) {
  return new Uint8Array(await file.slice(start, start + length).arrayBuffer());
}

// Si la orientación depende de EXIF, Canvas debe aplicarla antes de quitar la etiqueta.
function hasOrientation(bytes) {
  const tiff = fourCC(bytes, 0) === "Exif" ? 6 : 0;
  if (bytes.length < tiff + 8) return false;
  const data = view(bytes);
  const le = data.getUint16(tiff) === 0x4949;
  const dir = tiff + data.getUint32(tiff + 4, le);
  if (dir + 2 > bytes.length) return false;
  const count = data.getUint16(dir, le);
  for (let i = 0; i < count; i++) {
    const offset = dir + 2 + i * 12;
    if (offset + 12 > bytes.length) break;
    if (data.getUint16(offset, le) === 0x0112) return data.getUint16(offset + 8, le) > 1;
  }
  return false;
}

export async function cleanWebP(file) {
  const header = await read(file, 0, 12);
  if (fourCC(header, 0) !== "RIFF" || fourCC(header, 8) !== "WEBP") return null;
  const end = view(header).getUint32(4, true) + 8;
  if (end > file.size) throw new Error("El archivo WebP está incompleto.");

  // Mantener intactos el perfil ICC y los datos comprimidos, sin copiarlos a memoria.
  const parts = [header];
  let animated = false;
  let oriented = false;
  let changed = end !== file.size;
  let offset = 12;
  while (offset < end) {
    const chunk = await read(file, offset, 8);
    if (chunk.length !== 8) throw new Error("Cabecera WebP incompleta.");
    const type = fourCC(chunk, 0);
    const length = view(chunk).getUint32(4, true);
    const next = offset + 8 + length + (length % 2);
    if (next > end) throw new Error("Tamaño de bloque WebP inválido.");
    if (type === "EXIF" || type === "XMP ") {
      changed = true;
      if (type === "EXIF") {
        oriented ||= hasOrientation(await read(file, offset + 8, Math.min(length, 65536)));
      }
    } else if (type === "VP8X" && length === 10) {
      const extended = await read(file, offset, 18);
      animated ||= Boolean(extended[8] & 0x02);
      changed ||= Boolean(extended[8] & 0x0c);
      extended[8] &= ~0x0c; // Indicadores de EXIF y XMP en VP8X.
      parts.push(extended);
    } else {
      animated ||= type === "ANIM" || type === "ANMF";
      parts.push(file.slice(offset, next));
    }
    offset = next;
  }
  if (!changed) return { blob: file, animated, oriented };
  const size = parts.reduce((sum, part) => sum + (part.size ?? part.byteLength), 0);
  view(header).setUint32(4, size - 8, true);
  return { blob: new Blob(parts, { type: "image/webp" }), animated, oriented };
}

export function settingsError(settings) {
  const { maxWidth, targetEnabled, targetKB } = settings;
  if (maxWidth !== "" && (!Number.isInteger(maxWidth) || maxWidth < 1 || maxWidth > 16383)) {
    return "El ancho máximo debe ser un entero entre 1 y 16 383 px.";
  }
  if (targetEnabled && (!Number.isSafeInteger(targetKB) || targetKB < 1)) {
    return "El peso objetivo debe ser un número entero de al menos 1 KB.";
  }
  return "";
}

export function shouldUsePica(width, targetWidth) {
  return targetWidth * 2 <= width;
}

export async function encodeToTarget(encode, quality, limit, originalSize) {
  // El peso de origen es un límite suave solo en el modo automático predeterminado.
  const automatic = !limit && quality === defaultQuality && originalSize > 0;
  const budget = automatic ? originalSize : limit;
  const floor = automatic ? 85 : 70;
  const initial = await encode(quality);
  const first = { blob: initial, quality };
  if (!budget || initial.size <= budget || quality <= floor) return first;

  // Cada intento parte de los mismos píxeles, nunca del WebP anterior.
  let best = first;
  let low = floor;
  let high = quality - 1;
  while (low <= high) {
    const current = Math.floor((low + high) / 2);
    const blob = await encode(current);
    if (blob.size <= budget) {
      best = { blob, quality: current };
      low = current + 1;
    } else {
      if (blob.size < best.blob.size) best = { blob, quality: current };
      high = current - 1;
    }
  }
  return automatic && best.blob.size > budget ? first : best;
}
