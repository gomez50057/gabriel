import { pdfjs } from "react-pdf";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

// PDF.js solicita solo los bloques necesarios para la página visible.
export function openReader(file) {
  const range = new pdfjs.PDFDataRangeTransport(file.size, null, true);
  let closed = false;
  range.abort = () => { closed = true; };
  range.requestDataRange = async (begin, end) => {
    try {
      const data = await file.slice(begin, end).arrayBuffer();
      if (!closed) range.onDataRange(begin, new Uint8Array(data));
    } catch {
      if (!closed) task.destroy();
    }
  };
  const task = pdfjs.getDocument({
    range,
    rangeChunkSize: 256 * 1024,
    disableAutoFetch: true,
    disableStream: true,
  });
  return task;
}
