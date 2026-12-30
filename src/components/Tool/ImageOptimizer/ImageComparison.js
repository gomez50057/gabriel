import { useState } from "react";
import Image from "next/image";
import { ChevronsLeftRight } from "lucide-react";
import { formatBytes } from "@/lib/imageOptimizer/imageHelpers";

function dimensions(size) {
  return size ? ` · ${size.width} × ${size.height}` : "";
}

export default function ImageComparison({ image, styles }) {
  const [position, setPosition] = useState(50);
  const { originalDimensions, optimizedDimensions, optimizedBlob, settings, quality } = image;
  const missed = optimizedBlob && settings.targetEnabled && optimizedBlob.size > settings.targetKB * 1024;
  return (
    <section className={styles.compare}>
      <div className={styles.title}>
        <h2>Antes y después</h2>
        <span title={image.outputName}>{image.outputName}</span>
      </div>
      <figure>
        <div className={styles.viewer} style={{ "--split": `${position}%` }}>
          <Image unoptimized width={originalDimensions?.width || 480} height={originalDimensions?.height || 320}
            src={image.originalUrl} alt={`Original de ${image.originalName}`} />
          <span className={styles.before}>Original</span>
          {optimizedBlob && (
            <>
              <Image unoptimized width={optimizedDimensions.width} height={optimizedDimensions.height}
                src={image.optimizedUrl} alt={`WebP de ${image.originalName}`} />
              <span className={styles.after}>WebP</span>
              <div className={styles.divider} aria-hidden="true"><ChevronsLeftRight size={21} /></div>
              <input type="range" min="0" max="100" value={position} aria-label="Comparar original y WebP"
                aria-valuetext={`${position} % original, ${100 - position} % WebP`}
                onChange={event => setPosition(Number(event.target.value))} />
            </>
          )}
        </div>
        <figcaption>
          <span>Original · {formatBytes(image.originalSize)}{dimensions(originalDimensions)}</span>
          <span>{optimizedBlob
            ? `WebP · ${formatBytes(optimizedBlob.size)}${dimensions(optimizedDimensions)}`
            : image.error || (image.status === "processing" ? "Optimizando…" : "Pendiente")}</span>
        </figcaption>
      </figure>
      {optimizedBlob && (
        <div className={styles.result} role="status">
          {quality === null ? "Sin recompresión" : `Calidad de exportación: ${quality} %`}
          {settings.targetEnabled && (missed
            ? <span className={styles.warning}>Supera los {settings.targetKB} KB. Reduce el ancho o la calidad para acercarte al objetivo.</span>
            : <span>Objetivo de {settings.targetKB} KB cumplido</span>)}
        </div>
      )}
    </section>
  );
}
