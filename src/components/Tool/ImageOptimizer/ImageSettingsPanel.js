export default function ImageSettingsPanel({ settings, disabled, onSettingsChange, styles }) {
  return (
    <>
      <div className={styles.fields}>
        <label className={styles.quality}>
          {settings.targetEnabled ? "Calidad máx." : "Calidad"} <output>{settings.quality} %</output>
          <input type="range" min="1" max="100" aria-label="Calidad" value={settings.quality}
            disabled={disabled} onChange={event => onSettingsChange({ quality: Number(event.target.value) })} />
        </label>
        <label>
          Ancho máx. (px)
          <input type="number" min="1" max="16383" step="1" placeholder="Original" value={settings.maxWidth} disabled={disabled}
            onChange={event => onSettingsChange({ maxWidth: event.target.value === "" ? "" : Number(event.target.value) })} />
        </label>
      </div>
      <div className={styles.target}>
        <label className={styles.toggle}>
          <input type="checkbox" checked={settings.targetEnabled} disabled={disabled}
            onChange={event => onSettingsChange({ targetEnabled: event.target.checked })} />
          Peso objetivo
        </label>
        {settings.targetEnabled && (
          <label>
            <input type="number" aria-label="Peso objetivo en KB" min="1" step="1" required
              value={settings.targetKB} disabled={disabled}
              onChange={event => onSettingsChange({ targetKB: event.target.value === "" ? "" : Number(event.target.value) })} />
            KB
          </label>
        )}
      </div>
      {[
        ["keepAspectRatio", "Mantener proporción"],
        ["preventUpscale", "No ampliar imágenes pequeñas"],
      ].map(([field, label]) => (
        <label className={styles.toggle} key={field}>
          <input type="checkbox" checked={settings[field]} disabled={disabled}
            onChange={event => onSettingsChange({ [field]: event.target.checked })} />
          {label}
        </label>
      ))}
    </>
  );
}
