import { formatChange, formatBytes } from "@/lib/imageOptimizer/imageHelpers";

export default function OptimizationSummary({ images, ready, downloads, styles }) {
  const before = downloads.reduce((sum, image) => sum + image.originalSize, 0);
  const after = downloads.reduce((sum, image) => sum + image.optimizedBlob.size, 0);
  return (
    <div className={styles.summary}>
      <strong>{ready.length} / {images.length} {ready.length === 1 ? "lista" : "listas"}</strong>
      {ready.length !== downloads.length && <span>En la descarga: {downloads.length}</span>}
      {downloads.length > 0 && (
        <span>{formatBytes(before)} → {formatBytes(after)} · {formatChange(before, after)}</span>
      )}
    </div>
  );
}
