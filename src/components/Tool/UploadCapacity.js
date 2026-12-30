"use client";

import { useSyncExternalStore } from "react";
import { TriangleAlert } from "lucide-react";
import { uploadLimit } from "@/lib/uploadLimit.mjs";
import { bytesToReadableSize as formatBytes } from "@/lib/watermark/fileTypeUtils";
import styles from "./UploadCapacity.module.css";

// La estimación del navegador no emite eventos de cambio.
const subscribe = () => () => {};
const serverMemory = () => undefined;
function readMemory() {
  try {
    const memory = navigator.deviceMemory;
    return Number.isFinite(memory) && memory > 0 ? memory : null;
  } catch {
    return null;
  }
}

export function useUploadCapacity(totalBytes) {
  const memory = useSyncExternalStore(subscribe, readMemory, serverMemory);
  const limit = uploadLimit(memory);
  return { memory, limit, totalBytes, remaining: limit - totalBytes };
}

export default function UploadCapacity({ memory, limit, totalBytes, remaining }) {
  const percent = Math.floor(totalBytes * 100 / limit);
  return (
    <section className={styles.capacity} aria-label="Capacidad de carga">
      <div className={styles.capacityLabels}>
        <strong>{memory === null ? "Límite predeterminado" : "Límite de carga"} · {memory === undefined ? "…" : formatBytes(limit)}</strong>
        <span>Usado · {formatBytes(totalBytes)}</span>
        <span>Disponible · {memory === undefined ? "…" : formatBytes(remaining)}</span>
      </div>
      <meter min={0} max={limit} value={totalBytes} aria-label="Uso del límite de carga"
        aria-valuetext={`${formatBytes(totalBytes)} de ${formatBytes(limit)} (${percent} %)`} />
      <div role="status">
        {percent >= 80 && (
          <p><TriangleAlert size={17} aria-hidden="true" />
            {remaining === 0
              ? "Alcanzaste el límite. Quita un archivo para agregar otro."
              : `Usaste el ${percent} % del límite. Los archivos grandes pueden tardar más en procesarse.`}
          </p>
        )}
      </div>
    </section>
  );
}
