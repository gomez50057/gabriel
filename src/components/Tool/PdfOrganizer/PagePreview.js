import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Minus, Plus, X } from "lucide-react";
import styles from "./PdfOrganizer.module.css";

export default function PagePreview({ initialIndex, pages, renderPage, onClose }) {
  const dialog = useRef(null);
  const [index, setIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(100);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog ref={dialog} className={styles.dialog} aria-label="Vista ampliada"
      onCancel={onClose} onClick={(event) => { if (event.target === dialog.current) onClose(); }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" && index > 0) setIndex(index - 1);
        if (event.key === "ArrowRight" && index < pages.length - 1) setIndex(index + 1);
      }}>
      <div className={styles.viewerBar}>
        <button type="button" title="Página anterior" aria-label="Página anterior" disabled={!index} onClick={() => setIndex(index - 1)}><ArrowLeft /></button>
        <strong aria-live="polite">{index + 1} / {pages.length}</strong>
        <button type="button" title="Página siguiente" aria-label="Página siguiente" disabled={index === pages.length - 1} onClick={() => setIndex(index + 1)}><ArrowRight /></button>
        <button type="button" title="Reducir" aria-label="Reducir" disabled={zoom === 50} onClick={() => setZoom(zoom - 25)}><Minus /></button>
        <span>{zoom}%</span>
        <button type="button" title="Ampliar" aria-label="Ampliar" disabled={zoom === 250} onClick={() => setZoom(zoom + 25)}><Plus /></button>
        <button type="button" title="Cerrar" aria-label="Cerrar vista ampliada" onClick={onClose}><X /></button>
      </div>
      <div className={styles.viewer} key={index}>
        <div style={{ width: zoom + "%" }}>{renderPage(pages[index], Math.round(zoom * 12))}</div>
      </div>
    </dialog>
  );
}
