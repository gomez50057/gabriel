"use client";

import dynamic from "next/dynamic";
import { useReducer, useRef, useState } from "react";
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Download, FileArchive, FileText,
  Copy, FilePlus2, Images, Maximize2, Redo2, Scissors, Undo2,
  GripVertical, LockKeyhole, Plus, RotateCcw, RotateCw, Trash2, Upload, X,
} from "lucide-react";
import { downloadBlob } from "@/lib/watermark/downloadFile";
import { parsePageRange, parseRangeGroups } from "@/lib/pdf/pageRanges.mjs";
import { loadPdfWithPages } from "@/lib/pdf/loadPdf.mjs";
import { buildPdfFromPages, buildPdfZip, safeName } from "@/lib/pdf/pdfOperations.mjs";
import { bytesToReadableSize as formatBytes } from "@/lib/watermark/fileTypeUtils";
import { imageToPdf, exportImages } from "@/lib/pdf/pdfImages.mjs";
import { initialHistory, pageHistory } from "@/lib/pdf/pageHistory.mjs";
import UploadCapacity, { useUploadCapacity } from "../UploadCapacity";
import PagePreview from "./PagePreview";
import styles from "./PdfOrganizer.module.css";

const PdfThumbnail = dynamic(() => import("./PdfThumbnail"), {
  ssr: false,
  loading: () => <div className={styles.thumbnail}>Cargando…</div>,
});

function moveItem(items, from, to) {
  if (to < 0 || to >= items.length || from === to) return items;
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

function IconButton({ label, icon: Icon, ...props }) {
  return (
    <button type="button" aria-label={label} title={label} {...props}>
      <Icon size={17} aria-hidden="true" />
    </button>
  );
}

function pageCount(count) {
  return `${count} página${count === 1 ? "" : "s"}`;
}

export default function PdfOrganizer() {
  const idRef = useRef(0);
  const [previewEnabled, setPreviewEnabled] = useState(true);
  const [history, dispatch] = useReducer(pageHistory, initialHistory);
  const { documents, pages } = history.present;
  const [selected, setSelected] = useState(new Set());
  const [previewIndex, setPreviewIndex] = useState(null);
  const [numbering, setNumbering] = useState("");
  const [compress, setCompress] = useState(false);
  const [imageFormat, setImageFormat] = useState("jpg");
  const [range, setRange] = useState("");
  const [splitRanges, setSplitRanges] = useState("");
  const [rotation, setRotation] = useState(90);
  const [outputName, setOutputName] = useState("documento-organizado");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [feedbackArea, setFeedbackArea] = useState("toolbar");
  const [dropping, setDropping] = useState(false);
  const dragging = useRef(null);
  const hasFiles = documents.length > 0;
  const totalBytes = documents.reduce((sum, document) => sum + document.size, 0);
  const capacity = useUploadCapacity(totalBytes);
  const { limit, remaining } = capacity;
  const documentById = new Map(documents.map((document) => [document.id, document]));
  const disabled = Boolean(busy);
  const rangeDisabled = disabled || !pages.length || !range.trim();
  const selectedIndexes = new Set();
  pages.forEach((page, index) => { if (selected.has(page.id)) selectedIndexes.add(index); });

  const clearMessages = (area = "toolbar") => {
    setFeedbackArea(area);
    setError("");
    setStatus("");
  };

  const createPages = (files) => files.flatMap((document) =>
    document.pageDetails.map(({ baseRotation, size }, pageIndex) => ({
      id: `page-${idRef.current++}`,
      docId: document.id,
      docName: document.name,
      pageIndex,
      baseRotation,
      size,
      rotation: 0,
    }))
  );

  const updatePages = (next, files = documents) => {
    dispatch({ type: "edit", pages: next, documents: files });
    setSelected(new Set());
    clearMessages();
  };

  const travel = (type) => {
    dispatch({ type });
    setSelected(new Set());
    setRange("");
    setSplitRanges("");
    clearMessages();
  };

  const historyButtons = (
    <div className={styles.history}>
      <IconButton icon={Undo2} label="Deshacer" disabled={disabled || !history.past.length} onClick={() => travel("undo")} />
      <IconButton icon={Redo2} label="Rehacer" disabled={disabled || !history.future.length} onClick={() => travel("redo")} />
    </div>
  );

  const toggleSelection = (id) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  const duplicatePages = (indexes) => {
    const next = pages.flatMap((page, index) => indexes.has(index)
      ? [page, { ...page, id: `page-${idRef.current++}` }]
      : [page]);
    updatePages(next);
  };

  const insertBlank = () => {
    const index = selectedIndexes.size ? [...selectedIndexes].at(-1) + 1 : pages.length;
    const previous = pages[index - 1];
    const size = previous?.size ?? [595.28, 841.89];
    const landscape = previous && (previous.baseRotation + previous.rotation) % 180 !== 0;
    const blank = {
      id: `page-${idRef.current++}`, docId: null, docName: "Página en blanco",
      size: landscape ? [size[1], size[0]] : size, baseRotation: 0, rotation: 0,
    };
    updatePages([...pages.slice(0, index), blank, ...pages.slice(index)]);
    setSelected(new Set([blank.id]));
    requestAnimationFrame(() => document.getElementById(blank.id)?.scrollIntoView({ block: "nearest" }));
  };

  const renderPage = (page, width) => (
    <PdfThumbnail
      file={documentById.get(page.docId)?.file}
      pageNumber={(page.pageIndex ?? 0) + 1}
      rotation={(page.baseRotation + page.rotation + 360) % 360}
      ratio={page.rotation % 180 ? page.size[1] / page.size[0] : page.size[0] / page.size[1]}
      width={width}
    />
  );

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (busy || previewIndex !== null || !files.length) return;
    clearMessages();

    if (files.some((file) => !/\.(pdf|jpe?g|png|webp)$/i.test(file.name))) {
      setError("Selecciona archivos PDF, JPG, PNG o WebP.");
      return;
    }
    const incoming = files.reduce((sum, file) => sum + file.size, 0);
    if (incoming > remaining) {
      setError(`La selección supera el límite de ${formatBytes(limit)} por ${formatBytes(incoming - remaining)}. No se agregó ningún archivo.`);
      return;
    }

    const loaded = [];
    try {
      for (const file of files) {
        setBusy(`Leyendo archivo ${loaded.length + 1} de ${files.length}…`);
        const source = /\.pdf$/i.test(file.name) ? file : await imageToPdf(file);
        const pdf = await loadPdfWithPages(await source.arrayBuffer(), file.name);
        loaded.push({
          id: `document-${idRef.current++}`,
          name: file.name,
          size: file.size,
          file: source,
          pageCount: pdf.getPageCount(),
          pageDetails: pdf.getPages().map((page) => ({
            baseRotation: page.getRotation().angle,
            size: [page.getWidth(), page.getHeight()],
          })),
        });
      }
      updatePages([...pages, ...createPages(loaded)], [...documents, ...loaded]);
    } catch (uploadError) {
      setError(`No se pudo cargar ${files[loaded.length]?.name ?? "el archivo"}. ${uploadError.message}`);
    } finally {
      setBusy("");
    }
  };

  const reorderDocument = (from, to) => {
    const next = moveItem(documents, from, to);
    const byDocument = new Map(documents.map(({ id }) => [id, []]));
    for (const page of pages) byDocument.get(page.docId)?.push(page);
    const ordered = next.flatMap(({ id }) => byDocument.get(id));
    let index = 0;
    updatePages(pages.map((page) => page.docId ? ordered[index++] : page), next);
  };

  const reorderPage = (from, to) => updatePages(moveItem(pages, from, to));

  const dragProps = (index, kind) => ({
    draggable: !disabled,
    onDragStart(event) {
      dragging.current = { index, kind };
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", String(index + 1));
    },
    onDragOver(event) {
      if (dragging.current?.kind !== kind || dragging.current.index === index) return;
      event.preventDefault();
      event.currentTarget.dataset.target = "true";
    },
    onDragLeave(event) {
      if (!event.currentTarget.contains(event.relatedTarget)) delete event.currentTarget.dataset.target;
    },
    onDrop(event) {
      delete event.currentTarget.dataset.target;
      if (dragging.current?.kind !== kind) return;
      event.preventDefault();
      const move = kind === "page" ? reorderPage : reorderDocument;
      if (dragging.current.index !== index) move(dragging.current.index, index);
      dragging.current = null;
    },
    onDragEnd() {
      dragging.current = null;
    },
  });

  const removeDocument = (document) => {
    const next = pages.filter((page) => page.docId !== document.id);
    if (!window.confirm(`¿Quitar ${document.name} y sus ${pageCount(pages.length - next.length)} del resultado?`)) return;
    const remaining = documents.filter((item) => item.id !== document.id);
    updatePages(remaining.length ? next : [], remaining);
    if (!remaining.length) {
      setRange("");
      setSplitRanges("");
    }
  };

  const deletePages = (indexes, area = "pages") => {
    const next = pages.filter((_, index) => !indexes.has(index));
    if (!next.length) throw new Error("El resultado debe conservar al menos una página.");
    updatePages(next);
    setFeedbackArea(area);
    setRange("");
    setStatus(indexes.size === 1 ? "Página eliminada." : `${indexes.size} páginas eliminadas.`);
  };

  const rotatePages = (indexes, angle) => {
    updatePages(pages.map((page, index) => indexes.has(index)
      ? { ...page, rotation: (page.rotation + angle + 360) % 360 }
      : page
    ));
  };

  const applyRange = (action) => {
    clearMessages();
    try {
      const indexes = parsePageRange(range, pages.length);
      if (action === "remove") {
        deletePages(new Set(indexes), "range");
      } else if (action === "rotate") {
        rotatePages(new Set(indexes), rotation);
        setFeedbackArea("range");
        setStatus("Giro aplicado al rango.");
      } else {
        updatePages(indexes.map((index) => ({ ...pages[index], id: `page-${idRef.current++}` })));
        setRange("");
        setFeedbackArea("range");
        setStatus("Orden actualizado.");
      }
    } catch (rangeError) {
      setFeedbackArea("range");
      setError(rangeError.message);
    }
  };

  const downloadMerged = async () => {
    if (!pages.length) return;
    clearMessages();
    setBusy("Generando PDF…");
    try {
      const bytes = await buildPdfFromPages(documents, pages, outputName, { compress, numbering });
      downloadBlob(new Blob([bytes], { type: "application/pdf" }), `${safeName(outputName)}.pdf`);
      setStatus(`PDF generado · ${formatBytes(bytes.length)}`);
    } catch (generationError) {
      setError(`No se pudo generar el PDF: ${generationError.message}`);
    } finally {
      setBusy("");
    }
  };

  const downloadSplit = async () => {
    if (!pages.length) return;
    clearMessages("split");
    setBusy("Generando ZIP…");
    try {
      const groups = parseRangeGroups(splitRanges, pages.length);
      const zipBytes = await buildPdfZip(documents, pages, groups, outputName, { compress, numbering });
      downloadBlob(
        new Blob([zipBytes], { type: "application/zip" }),
        `${safeName(outputName)}-partes.zip`
      );
      setStatus(`${groups.length} archivos PDF generados dentro de un ZIP.`);
    } catch (splitError) {
      setError(`No se pudieron separar los rangos: ${splitError.message}`);
    } finally {
      setBusy("");
    }
  };

  const downloadImages = async () => {
    clearMessages("images");
    const selection = selected.size ? pages.filter((page) => selected.has(page.id)) : pages;
    setBusy("Preparando imágenes…");
    try {
      const blob = await exportImages(documents, selection, imageFormat, setBusy);
      const suffix = selection.length === 1 ? imageFormat : "zip";
      downloadBlob(blob, `${safeName(outputName)}.${suffix}`);
      setStatus(`Imágenes generadas: ${selection.length}.`);
    } catch (exportError) {
      setError(`No se pudieron generar las imágenes. ${exportError.message}`);
    } finally {
      setBusy("");
    }
  };

  const clearAll = () => {
    if (!window.confirm("¿Seguro que deseas quitar todos los archivos y borrar el historial?")) {
      return;
    }
    travel("clear");
    setNumbering("");
    setCompress(false);
  };

  const feedback = (area) => (
    <div className={styles.messages} aria-live="polite">
      {feedbackArea === area && (
        <>
          {error && <p role="alert" className={styles.error}>{error}</p>}
          {(busy || status) && <p>{busy || status}</p>}
        </>
      )}
    </div>
  );

  return (
    <section
      className={styles.wrapper}
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        if (!busy) setDropping(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setDropping(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDropping(false);
        if (event.dataTransfer.files.length) handleFiles(event.dataTransfer.files);
      }}
    >
      <header className={styles.header}>
        <h1>Unir y organizar PDF</h1>
        {!hasFiles && (history.past.length > 0 || history.future.length > 0) && historyButtons}
        <span><LockKeyhole size={16} aria-hidden="true" /> Tus archivos se procesan solo en este navegador</span>
      </header>

      <div className={hasFiles ? styles.toolbar : styles.empty} data-dropping={dropping}>
        <label className={styles.uploader}>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
            multiple
            disabled={disabled}
            onChange={(event) => {
              handleFiles(event.target.files);
              event.target.value = "";
            }}
          />
          {!hasFiles && (
            <>
              <FileText className={styles.fileIcon} size={48} strokeWidth={1.5} aria-hidden="true" />
              <strong>Arrastra tus PDF o imágenes aquí</strong>
            </>
          )}
          <span className={hasFiles ? styles.addButton : styles.primaryButton}>
            {hasFiles ? <Plus size={19} /> : <Upload size={19} />}
            {hasFiles ? "Agregar archivos" : "Seleccionar archivos"}
          </span>
          {!hasFiles && <small>PDF, JPG, PNG y WebP</small>}
        </label>

        {hasFiles && (
          <>
            <div className={styles.summary}>{documents.length} {documents.length === 1 ? "archivo" : "archivos"} · {pageCount(pages.length)}</div>
            <label className={styles.filename}>
              <input id="pdf-output-name" aria-label="Nombre del resultado" placeholder="documento-organizado"
                value={outputName} onChange={(event) => setOutputName(event.target.value)} disabled={disabled} />
              {!/\.pdf$/i.test(outputName.trim()) && <span>.pdf</span>}
            </label>
            <button type="button" className={styles.primaryButton} onClick={downloadMerged} disabled={disabled || !pages.length}>
              <Download size={18} />{documents.length > 1 ? "Unir y descargar PDF" : "Descargar PDF"}
            </button>
          </>
        )}
      </div>

      <UploadCapacity {...capacity} />
      {feedback("toolbar")}

      {hasFiles && (
        <>
          <div className={styles.workspace}>
            <div className={styles.sidebar}>
              <section aria-labelledby="documents-title">
                <div className={styles.panelHeader}>
                  <h2 id="documents-title">Archivos</h2>
                  <button className={styles.textButton} type="button" onClick={clearAll} disabled={disabled}>Quitar todos</button>
                </div>
                <ol className={styles.documentList}>
                  {documents.map((document, index) => (
                    <li key={document.id} {...dragProps(index, "document")}>
                      <GripVertical size={16} aria-hidden="true" />
                      <div className={styles.info}>
                        <strong title={document.name}>{document.name}</strong>
                        <span>{pageCount(document.pageCount)} · {formatBytes(document.size)}</span>
                      </div>
                      <div className={styles.actions}>
                        <IconButton icon={ArrowUp} label={`Subir ${document.name}`} onClick={() => reorderDocument(index, index - 1)} disabled={disabled || index === 0} />
                        <IconButton icon={ArrowDown} label={`Bajar ${document.name}`} onClick={() => reorderDocument(index, index + 1)} disabled={disabled || index === documents.length - 1} />
                        <IconButton icon={X} label={`Quitar ${document.name}`} onClick={() => removeDocument(document)} disabled={disabled} />
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              <section className={styles.tools} aria-label="Opciones del PDF">
                <div className={styles.formGroup}>
                  <label htmlFor="page-numbering">Numeración del PDF</label>
                  <select id="page-numbering" value={numbering} disabled={disabled} onChange={(event) => setNumbering(event.target.value)}>
                    <option value="">Sin numeración</option>
                    <option value="bottom">Pie de página</option>
                    <option value="top">Encabezado</option>
                  </select>
                  <label className={styles.previewToggle}>
                    <input type="checkbox" checked={compress} disabled={disabled} onChange={(event) => setCompress(event.target.checked)} />
                    Comprimir PDF
                  </label>
                  {compress && <small>Puede reducir la calidad de las fotos. El ahorro depende del archivo.</small>}
                </div>
              </section>

              <section className={styles.tools} aria-label="Rangos y orden libre">
                <div className={styles.formGroup}>
                  <label htmlFor="pdf-range">Páginas del resultado</label>
                  <input id="pdf-range" value={range} onChange={(event) => { setRange(event.target.value); clearMessages(); }}
                    placeholder="Ej. 3, 1-2, 8-6" disabled={disabled || !pages.length} />
                  {feedback("range")}
                </div>
                <div className={styles.actionGrid}>
                  <button type="button" onClick={() => applyRange("order")} disabled={rangeDisabled}>Ordenar / extraer</button>
                  <button type="button" onClick={() => applyRange("remove")} disabled={rangeDisabled}>Eliminar rango</button>
                  <select value={rotation} onChange={(event) => setRotation(Number(event.target.value))} aria-label="Ángulo de giro" disabled={disabled}>
                    <option value={90}>90° derecha</option>
                    <option value={180}>180°</option>
                    <option value={-90}>90° izquierda</option>
                  </select>
                  <button type="button" onClick={() => applyRange("rotate")} disabled={rangeDisabled}>Girar rango</button>
                </div>
              </section>

              <section className={styles.tools} aria-label="Separar PDF">
                <div className={styles.formGroup}>
                  <label htmlFor="pdf-split-ranges">Separar en varios PDF</label>
                  <textarea id="pdf-split-ranges" value={splitRanges} onChange={(event) => { setSplitRanges(event.target.value); clearMessages(); }}
                    placeholder="Ej. 1-3; 4-6; 7, 9" rows={2} disabled={disabled || !pages.length} />
                  {feedback("split")}
                </div>
                <button type="button" className={styles.zipButton} onClick={downloadSplit} disabled={disabled || !pages.length || !splitRanges.trim()}>
                  <FileArchive size={17} /> Separar y descargar ZIP
                </button>
              </section>
              <section className={styles.tools} aria-label="PDF a imágenes">
                <div className={styles.formGroup}>
                  <label htmlFor="image-format">Exportar imágenes</label>
                  <select id="image-format" value={imageFormat} disabled={disabled} onChange={(event) => setImageFormat(event.target.value)}>
                    <option value="jpg">JPG</option>
                    <option value="png">PNG</option>
                  </select>
                  <button type="button" onClick={downloadImages} disabled={disabled || !pages.length}>
                    <Images size={17} /> Descargar {selected.size || pages.length} {(selected.size || pages.length) === 1 ? "imagen" : "imágenes (ZIP)"}
                  </button>
                  {feedback("images")}
                </div>
              </section>
            </div>

            <section className={styles.pagesPanel} aria-labelledby="pages-title">
              <div className={styles.panelHeader}>
                <h2 id="pages-title">Orden final</h2>
                {historyButtons}
                <label className={styles.previewToggle}>
                  <input type="checkbox" checked={previewEnabled} onChange={(event) => setPreviewEnabled(event.target.checked)} />
                  Miniaturas
                </label>
                <button type="button" className={styles.textButton} onClick={() => updatePages(createPages(documents))} disabled={disabled}>
                  <RotateCcw size={16} /> Restablecer
                </button>
              </div>
              <div className={styles.bulk}>
                <label className={styles.previewToggle}>
                  <input type="checkbox" aria-label="Seleccionar todas las páginas" disabled={disabled || !pages.length}
                    checked={pages.length > 0 && selected.size === pages.length}
                    ref={(input) => { if (input) input.indeterminate = selected.size > 0 && selected.size < pages.length; }}
                    onChange={(event) => setSelected(new Set(event.target.checked ? pages.map((page) => page.id) : []))} />
                  {selected.size ? `${selected.size} de ${pages.length}` : "Todas"}
                </label>
                {selected.size > 0 && (
                  <>
                    <IconButton icon={RotateCcw} label="Girar selección a la izquierda" onClick={() => rotatePages(selectedIndexes, -90)} disabled={disabled} />
                    <IconButton icon={RotateCw} label="Girar selección a la derecha" onClick={() => rotatePages(selectedIndexes, 90)} disabled={disabled} />
                    <IconButton icon={Copy} label="Duplicar selección" onClick={() => duplicatePages(selectedIndexes)} disabled={disabled} />
                    <IconButton icon={Scissors} label="Conservar solo la selección" onClick={() => updatePages(pages.filter((page) => selected.has(page.id)))} disabled={disabled || selected.size === pages.length} />
                    <IconButton icon={Trash2} label="Eliminar selección" onClick={() => deletePages(selectedIndexes)} disabled={disabled || selected.size === pages.length} />
                    <IconButton icon={X} label="Quitar selección" onClick={() => setSelected(new Set())} disabled={disabled} />
                  </>
                )}
                <button type="button" className={styles.blankButton} onClick={insertBlank} disabled={disabled}
                  title={selected.size ? "Insertar después de la selección" : "Insertar al final"}>
                  <FilePlus2 size={17} /> Página en blanco
                </button>
              </div>
              {feedback("pages")}
              {!pages.length && <p>Sin páginas en el resultado. Restablece las páginas o añade otro PDF.</p>}
              <ol className={styles.pageList}>
                {pages.map((page, index) => (
                  <li key={page.id} id={page.id} data-selected={selected.has(page.id)} {...dragProps(index, "page")}>
                    <div className={styles.pageHeading}>
                      <label className={styles.previewToggle}>
                        <input type="checkbox" aria-label={`Seleccionar página ${index + 1}`} checked={selected.has(page.id)}
                          disabled={disabled} onChange={() => toggleSelection(page.id)} />
                        <strong>Pág. {index + 1}</strong>
                      </label>
                      <IconButton icon={Maximize2} label={`Ampliar página ${index + 1}`} onClick={() => setPreviewIndex(index)} disabled={disabled} />
                      {page.rotation !== 0 && <span>{page.rotation}°</span>}
                      <GripVertical size={16} aria-hidden="true" />
                    </div>
                    {previewEnabled && (
                      <button type="button" className={styles.viewButton} aria-label={`Ver página ${index + 1}`} disabled={disabled} onClick={() => setPreviewIndex(index)}>
                        {renderPage(page)}
                      </button>
                    )}
                    <span className={styles.source} title={page.docName}>{page.docId && `Pág. ${page.pageIndex + 1} · `}{page.docName}</span>
                    <div className={styles.actions}>
                      <IconButton icon={ArrowLeft} label={`Adelantar página ${index + 1}`} onClick={() => reorderPage(index, index - 1)} disabled={disabled || index === 0} />
                      <IconButton icon={ArrowRight} label={`Retrasar página ${index + 1}`} onClick={() => reorderPage(index, index + 1)} disabled={disabled || index === pages.length - 1} />
                      <IconButton icon={RotateCcw} label={`Girar página ${index + 1} a la izquierda`} onClick={() => rotatePages(new Set([index]), -90)} disabled={disabled} />
                      <IconButton icon={RotateCw} label={`Girar página ${index + 1} a la derecha`} onClick={() => rotatePages(new Set([index]), 90)} disabled={disabled} />
                      <IconButton icon={Copy} label={`Duplicar página ${index + 1}`} onClick={() => duplicatePages(new Set([index]))} disabled={disabled} />
                      <IconButton icon={Trash2} label={`Eliminar página ${index + 1}`} onClick={() => deletePages(new Set([index]))} disabled={disabled || pages.length === 1} />
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>
          {previewIndex !== null && (
            <PagePreview pages={pages} initialIndex={previewIndex} renderPage={renderPage} onClose={() => setPreviewIndex(null)} />
          )}
          <p className={styles.accessibilityNote}>El PDF generado puede perder etiquetas de accesibilidad. Conserva los originales si necesitas esa estructura.</p>
        </>
      )}
    </section>
  );
}
