"use client";

import { memo, useEffect, useRef, useState } from "react";
import { Page } from "react-pdf";
import { openReader } from "@/lib/pdf/pdfReader";
import styles from "./PdfOrganizer.module.css";

// Las miniaturas visibles del mismo archivo comparten un único lector.
const readers = new WeakMap();

function Preview({ file, pageNumber, rotation, width = 220 }) {
  const [pdf, setPdf] = useState(null);

  useEffect(() => {
    let reader = readers.get(file);
    if (!reader) {
      reader = { task: openReader(file), users: 0 };
      readers.set(file, reader);
    }

    reader.users++;
    let active = true;
    reader.task.promise.then(
      (document) => { if (active) setPdf(document); },
      () => { if (active) setPdf(false); }
    );

    return () => {
      active = false;
      if (--reader.users === 0) {
        readers.delete(file);
        reader.task.destroy();
      }
    };
  }, [file]);

  if (!pdf) return pdf === false ? "Sin vista previa" : "Cargando…";
  return (
    <Page
      pdf={pdf}
      pageNumber={pageNumber}
      width={width}
      rotate={rotation}
      devicePixelRatio={1}
      renderAnnotationLayer={false}
      renderTextLayer={false}
      loading="Cargando…"
      error="Sin vista previa"
    />
  );
}

export default memo(function PdfThumbnail(props) {
  const containerRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "300px" }
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className={props.width ? styles.enlarged : styles.thumbnail} aria-hidden="true">
      {visible && (props.file ? <Preview {...props} /> : (
        <div className={styles.blank} style={{ aspectRatio: props.ratio }} />
      ))}
    </div>
  );
});
