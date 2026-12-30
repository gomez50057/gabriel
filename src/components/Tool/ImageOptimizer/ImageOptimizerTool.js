"use client";

import { useEffect, useRef, useState } from "react";
import ImageComparison from "./ImageComparison";
import { defaultQuality, settingsError } from "@/lib/imageOptimizer/webp.mjs";
import { LockKeyhole } from "lucide-react";
import {
  createImagePreview, createImageProcessor, downloadBlob, downloadImagesZip, formatBytes, getOutputFileName,
} from "@/lib/imageOptimizer/imageHelpers";
import UploadCapacity, { useUploadCapacity } from "../UploadCapacity";
import DownloadActions from "./DownloadActions";
import GlobalSettingsPanel from "./GlobalSettingsPanel";
import ImageCatalog from "./ImageCatalog";
import ImageUploader from "./ImageUploader";
import OptimizationSummary from "./OptimizationSummary";
import styles from "./ImageOptimizerTool.module.css";

const defaults = { quality: defaultQuality, maxWidth: "", targetEnabled: false, targetKB: 100, keepAspectRatio: true, preventUpscale: true };

function createImageRecord(file, settings) {
  return {
    id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
    file,
    originalName: file.name,
    originalSize: file.size,
    originalUrl: createImagePreview(file),
    outputName: getOutputFileName(file.name),
    selected: true,
    settings,
    status: "pending",
  };
}

export default function ImageOptimizerTool() {
  const [images, setImages] = useState([]);
  const [activeId, setActiveId] = useState("");
  const [globalSettings, setGlobalSettings] = useState(defaults);
  const [scope, setScope] = useState("all");
  const [automatic, setAutomatic] = useState(true);
  const [packing, setPacking] = useState(false);
  const [includeLarger, setIncludeLarger] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const active = images.find(image => image.id === activeId) || images[0];
  const selected = images.filter(image => image.selected);
  const ready = images.filter(image => image.optimizedBlob);
  const smaller = ready.filter(image => image.optimizedBlob.size <= image.originalSize);
  const largerCount = ready.length - smaller.length;
  const downloads = includeLarger ? ready : smaller;
  const target = scope === "selected" ? selected[0] : active;
  const settings = scope === "all" || !target ? globalSettings : target.settings;
  const capacity = useUploadCapacity(images.reduce((sum, image) => sum + image.originalSize, 0));
  const resumeAt = useRef(0);
  const urls = useRef(new Set());
  const processor = useRef(null);
  const running = images.find(image => image.status === "processing");
  const runningId = running?.id;
  const file = running?.file;
  const source = running?.originalUrl;
  const runningSettings = running?.settings;
  const next = images.find(image => !settingsError(image.settings) &&
    (image.status === "queued" || (automatic && image.status === "pending")));

  useEffect(() => {
    const current = new Set(images.flatMap(image => [image.originalUrl, image.optimizedUrl]).filter(Boolean));
    for (const url of urls.current) {
      if (!current.has(url)) URL.revokeObjectURL(url);
    }
    urls.current = current;
  }, [images]);

  useEffect(() => {
    const instance = createImageProcessor();
    processor.current = instance;
    return () => {
      instance.dispose();
      urls.current.forEach(url => URL.revokeObjectURL(url));
    };
  }, []);

  // Espera a que termine el ajuste del control antes de codificar, una imagen a la vez.
  useEffect(() => {
    if (running || !next || packing) return;
    const timer = setTimeout(() => {
      setImages(list => list.map(image => image === next ? { ...image, status: "processing" } : image));
    }, next.status === "queued" ? 0 : Math.max(0, resumeAt.current - Date.now()));
    return () => clearTimeout(timer);
  }, [next, running, packing]);

  useEffect(() => {
    if (!runningId) return;
    const controller = new AbortController();
    const finish = result => setImages(list => list.map(image =>
      image.id === runningId && image.settings === runningSettings && image.status === "processing"
        ? { ...image, ...result } : image
    ));
    processor.current.optimize(file, source, runningSettings, controller.signal).then(({ blob, originalDimensions, dimensions, quality }) => {
      if (controller.signal.aborted) return;
      finish({
        status: "optimized", optimizedBlob: blob, optimizedUrl: createImagePreview(blob),
        originalDimensions, quality, optimizedDimensions: dimensions, error: "",
      });
    }).catch(reason => {
      if (!controller.signal.aborted) finish({ status: "error", error: reason.message });
    });
    return () => controller.abort();
  }, [runningId, file, source, runningSettings]);

  function handleFilesSelect(fileList) {
    if (packing || !fileList.length) return;
    const valid = Array.from(fileList).filter(file => file.size && file.type.startsWith("image/"));
    if (!valid.length) {
      setError("Selecciona una imagen válida y no vacía.");
      return;
    }
    const incoming = valid.reduce((sum, file) => sum + file.size, 0);
    if (incoming > capacity.remaining) {
      setError(`La selección supera el límite de ${formatBytes(capacity.limit)} por ${formatBytes(incoming - capacity.remaining)}. No se agregó ningún archivo.`);
      return;
    }
    const records = valid.map(file => createImageRecord(file, globalSettings));
    setIncludeLarger(false);
    setImages(list => [...list, ...records]);
    setActiveId(records[0].id);
    setError(valid.length === fileList.length ? "" : "Se omitieron los archivos vacíos o que no son imágenes.");
  }

  function changeSettings(patch) {
    resumeAt.current = Date.now() + 250;
    setIncludeLarger(false);
    setError("");
    if (scope === "all") setGlobalSettings(current => ({ ...current, ...patch }));
    setImages(list => list.map(image => {
      if (scope === "selected" && !image.selected || scope === "active" && image.id !== active?.id) return image;
      if (Object.keys(patch).every(key => image.settings[key] === patch[key])) return image;
      return {
        ...image, settings: { ...image.settings, ...patch }, status: "pending",
        optimizedBlob: null, optimizedUrl: "", optimizedDimensions: null, error: "",
      };
    }));
  }

  function queue(id) {
    setError("");
    setImages(list => list.map(image =>
      (!id || image.id === id) && !image.optimizedBlob && image.status !== "processing" && !settingsError(image.settings)
        ? { ...image, status: "queued", error: "" } : image
    ));
  }

  function remove(id) {
    if (!id && images.length > 1 && !window.confirm("¿Quitar todas las imágenes y sus resultados?")) return;
    setError("");
    const remaining = id ? images.filter(image => image.id !== id) : [];
    if (!remaining.length || (scope === "selected" && !remaining.some(image => image.selected))) setScope("all");
    if (!id || activeId === id) setActiveId(remaining[0]?.id || "");
    setImages(remaining);
  }

  function toggle(id) {
    if (scope === "selected" && selected.length === 1 && selected[0].id === id) setScope("all");
    setImages(list => list.map(image => image.id === id ? { ...image, selected: !image.selected } : image));
  }

  async function download(list, zip = false) {
    setError("");
    if (!zip) {
      list.forEach(image => downloadBlob(image.optimizedBlob, image.outputName));
      return;
    }
    setPacking(true);
    try {
      await downloadImagesZip(list);
    } catch {
      setError("No se pudo generar el ZIP. Descarga las imágenes por separado.");
    } finally {
      setPacking(false);
    }
  }

  const busy = Boolean(running || next);
  const failed = images.filter(image => image.error).length;
  const invalid = images.map(image => settingsError(image.settings)).find(Boolean) || settingsError(settings);

  return (
    <section className={styles.wrapper} data-dragging={dragging}
      onDragOver={event => {
        event.preventDefault();
        if (!packing && event.dataTransfer.types.includes("Files")) setDragging(true);
      }}
      onDragLeave={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false);
      }}
      onDrop={event => {
        event.preventDefault();
        setDragging(false);
        handleFilesSelect(event.dataTransfer.files);
      }}>
      <header className={styles.header}>
        <h1>Optimizador de imágenes web</h1>
        <span><LockKeyhole size={16} /> Tus imágenes se procesan solo en este navegador</span>
      </header>

      <div className={active ? styles.toolbar : styles.empty}>
        <ImageUploader compact={Boolean(active)} disabled={packing} onFilesSelect={handleFilesSelect} styles={styles} />
        {active && (
          <>
            <OptimizationSummary images={images} ready={ready} downloads={downloads} styles={styles} />
            <DownloadActions ready={downloads} busy={busy} packing={packing}
              canOptimize={images.some(image => !image.optimizedBlob && !settingsError(image.settings))}
              onOptimizeAll={() => queue()} onDownload={download} onClear={() => remove()} styles={styles} />
          </>
        )}
      </div>
      <UploadCapacity {...capacity} />
      {largerCount > 0 && (
        <label className={`${styles.toggle} ${styles.larger}`}>
          <input type="checkbox" checked={includeLarger} disabled={packing || busy}
            onChange={event => setIncludeLarger(event.target.checked)} />
          Incluir en la descarga los WebP que pesan más que el original ({largerCount})
        </label>
      )}
      <div role="status" className={styles.message}>
        {packing ? "Preparando ZIP…" : busy ? `Optimizando · ${ready.length + failed} de ${images.length} procesadas` : ""}
      </div>
      <div role="alert" className={styles.error}>
        {error || (invalid ? invalid :
          failed ? `Imágenes con error: ${failed} de ${images.length}. Revisa los detalles en la lista.` : "")}
      </div>

      <div className={active ? styles.workspace : styles.initialSettings}>
        {active && <ImageComparison key={active.id} image={active} styles={styles} />}
        <GlobalSettingsPanel settings={settings} disabled={packing} automatic={automatic} onAutomatic={setAutomatic}
          scope={scope} setScope={setScope} count={images.length} selectedCount={selected.length} active={active}
          onSettingsChange={changeSettings} onReset={() => changeSettings(defaults)} styles={styles} />
      </div>

      {active && <ImageCatalog images={images} selectedImageId={active.id} disabled={packing}
        onSelectImage={setActiveId} onToggleImage={toggle} onOptimizeImage={queue}
        includeLarger={includeLarger} onDownloadImage={image => download([image])} onRemoveImage={remove} styles={styles} />}
    </section>
  );
}
