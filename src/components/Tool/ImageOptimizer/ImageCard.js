import { Download, X, Zap } from "lucide-react";
import Image from "next/image";
import { settingsError } from "@/lib/imageOptimizer/webp.mjs";
import { formatChange, formatBytes } from "@/lib/imageOptimizer/imageHelpers";

const labels = { pending: "Pendiente", queued: "En espera", processing: "Optimizando…", error: "Error" };

export default function ImageCard({
  image, isActive, disabled, onSelectImage, onToggleImage, onOptimizeImage,
  onDownloadImage, onRemoveImage, includeLarger, styles,
}) {
  const { id, originalName, originalSize, optimizedBlob, status } = image;
  const excluded = !includeLarger && optimizedBlob?.size > originalSize;
  const label = excluded ? "Excluida por mayor peso" : optimizedBlob ? "Descargar" : "Optimizar";
  return (
    <article className={styles.item} data-active={isActive}>
      <input type="checkbox" aria-label={`Marcar ${originalName}`} checked={image.selected}
        disabled={disabled} onChange={() => onToggleImage(id)} />
      <button type="button" className={styles.preview} aria-pressed={isActive}
        aria-label={`Comparar ${originalName}`} title={originalName} onClick={() => onSelectImage(id)}>
        <Image unoptimized width={52} height={52} src={image.optimizedUrl || image.originalUrl} alt="" loading="lazy" />
        <span>
          <strong>{originalName}</strong>
          <small>{formatBytes(originalSize)} {optimizedBlob
            ? `→ ${formatBytes(optimizedBlob.size)} · ${formatChange(originalSize, optimizedBlob.size)}`
            : `· ${labels[status]}`}</small>
        </span>
      </button>
      <button type="button" title={label} aria-label={`${label} ${originalName}`}
        disabled={disabled || excluded || status === "processing" || status === "queued" || Boolean(settingsError(image.settings))}
        onClick={() => optimizedBlob ? onDownloadImage(image) : onOptimizeImage(id)}>
        {optimizedBlob ? <Download size={17} /> : <Zap size={17} />}
      </button>
      <button type="button" aria-label={`Quitar ${originalName}`} title="Quitar" disabled={disabled}
        onClick={() => onRemoveImage(id)}><X size={17} /></button>
      {image.error && <small className={styles.error}>{image.error}</small>}
      {excluded && <small className={styles.warning}>Fuera de la descarga: el original pesa menos.</small>}
      {optimizedBlob && image.settings.targetEnabled && optimizedBlob.size > image.settings.targetKB * 1024 && (
        <small className={styles.warning}>Supera el objetivo de {image.settings.targetKB} KB</small>
      )}
    </article>
  );
}
