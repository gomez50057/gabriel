import { Download, FileArchive, Trash2, Zap } from "lucide-react";

export default function DownloadActions({
  ready, busy, packing, canOptimize, onOptimizeAll, onDownload, onClear, styles,
}) {
  const selected = ready.filter(image => image.selected);
  return (
    <div className={styles.actions}>
      {canOptimize && (
        <button type="button" className={styles.primary} disabled={busy || packing} onClick={onOptimizeAll}>
          <Zap size={17} /> {busy ? "Optimizando…" : ready.length ? "Optimizar pendientes" : "Optimizar"}
        </button>
      )}
      {ready.length > 1 && (
        <button type="button" className={styles.primary} disabled={packing || busy} onClick={() => onDownload(ready, true)}>
          <FileArchive size={18} /> Descargar ZIP {canOptimize && `(${ready.length})`}
        </button>
      )}
      {selected.length > 0 && selected.length < ready.length && (
        <button type="button" disabled={packing || busy} onClick={() => onDownload(selected)}>
          <Download size={17} /> Descargar marcadas ({selected.length})
        </button>
      )}
      {ready.length > 0 && (
        <button type="button" className={ready.length === 1 ? styles.primary : undefined} disabled={packing || busy}
          onClick={() => onDownload(ready)}>
          <Download size={17} /> {ready.length === 1 ? "Descargar WebP" : "Descargar por separado"}
        </button>
      )}
      <button type="button" title="Quitar todas" aria-label="Quitar todas" disabled={packing} onClick={onClear}>
        <Trash2 size={17} />
      </button>
    </div>
  );
}
