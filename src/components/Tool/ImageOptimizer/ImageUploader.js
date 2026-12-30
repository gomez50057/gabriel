import { Images, Plus, Upload } from "lucide-react";

export default function ImageUploader({ compact, disabled, onFilesSelect, styles }) {
  return (
    <label className={styles.uploader}>
      <input type="file" accept="image/*" multiple disabled={disabled} aria-label="Agregar imágenes"
        onChange={event => {
          onFilesSelect(event.target.files);
          event.target.value = "";
        }} />
      {compact ? <><Plus size={18} /> Agregar</> : (
        <>
          <Images size={52} strokeWidth={1.5} />
          <strong>Arrastra tus imágenes aquí</strong>
          <span className={styles.primary}><Upload size={19} /> Seleccionar imágenes</span>
          <small>JPG, PNG, WebP y otros formatos compatibles · Salida WebP</small>
        </>
      )}
    </label>
  );
}
