import { RotateCcw, SlidersHorizontal } from "lucide-react";
import ImageSettingsPanel from "./ImageSettingsPanel";

export default function GlobalSettingsPanel({
  settings, disabled, automatic, onAutomatic, scope, setScope, count, selectedCount, active,
  onSettingsChange, onReset, styles,
}) {
  return (
    <aside className={styles.settings}>
      <div className={styles.title}>
        <h2><SlidersHorizontal size={17} /> Ajustes WebP</h2>
        <button type="button" aria-label="Restablecer ajustes" title="Restablecer ajustes"
          disabled={disabled} onClick={onReset}><RotateCcw size={17} /></button>
      </div>
      {count > 0 && (
        <div role="group" aria-label="Aplicar ajustes a" className={styles.scope}>
          {[["all", "Todas"], ["selected", `Marcadas (${selectedCount})`], ["active", "Actual"]].map(([id, label]) => (
            <button type="button" key={id} aria-pressed={scope === id}
              onClick={() => setScope(id)} disabled={disabled || (id === "selected" && !selectedCount)}>
              {label}
            </button>
          ))}
        </div>
      )}
      {scope === "active" && <strong className={styles.name}>{active.originalName}</strong>}
      <ImageSettingsPanel settings={settings} disabled={disabled} onSettingsChange={onSettingsChange} styles={styles} />
      <label className={styles.toggle}>
        <input type="checkbox" checked={automatic} disabled={disabled} onChange={event => onAutomatic(event.target.checked)} />
        Optimización automática
      </label>
      <small>Salida WebP sin etiquetas EXIF ni XMP</small>
    </aside>
  );
}
