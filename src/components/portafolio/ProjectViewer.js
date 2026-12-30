import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Check, ChevronDown, ChevronLeft, ChevronRight, Link2, Mail, Send, X } from "lucide-react";
import styles from "./ImageBoard.module.css";

function ProjectDetails({ item }) {
  const label = item.videoId ? "Ver en YouTube" : item.label || "Visitar sitio";

  return (
    <section className={styles.details} aria-label="Ficha del proyecto">
      <p>{item.description}</p>
      <h3>Objetivo</h3>
      <p>{item.objective}</p>
      <h3>Resultados</h3>
      <p>{item.result}</p>
      <h3>Tecnologías y herramientas</h3>
      <ul className={styles.tools}>
        {item.tools.map(tool => <li key={tool}>{tool}</li>)}
      </ul>
      {item.href && (
        <a className={styles.visit} href={item.href} target="_blank" rel="noopener noreferrer">
          {label} <ArrowUpRight size={17} />
        </a>
      )}
    </section>
  );
}

export default function ProjectViewer({ items, currentId, onChange }) {
  const dialog = useRef(null);
  const start = useRef(null);
  const index = items.findIndex(item => item.id === currentId);
  const item = items[index];
  const multiple = items.length > 1;

  useEffect(() => {
    const node = dialog.current;
    const opener = document.activeElement;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    node.showModal();
    return () => {
      node.close();
      root.style.overflow = overflow;
      opener?.focus({ preventScroll: true });
    };
  }, []);

  function step(delta) {
    onChange(items[(index + delta + items.length) % items.length].id);
  }

  function swipe(event) {
    const point = start.current;
    start.current = null;
    if (!point || !multiple) return;
    const dx = event.clientX - point.x;
    const dy = event.clientY - point.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  }

  return (
    <dialog ref={dialog} className={styles.viewer} aria-labelledby="project-title"
      onCancel={event => { event.preventDefault(); onChange(null); }}
      onClick={event => { if (event.target === event.currentTarget) onChange(null); }}
      onKeyDown={event => {
        if (multiple && !event.target.matches("input, textarea") && ["ArrowLeft", "ArrowRight"].includes(event.key)) {
          event.preventDefault();
          step(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
      <div className={styles.viewerInner}>
        <header className={styles.viewerHeader}>
          <div aria-live="polite" aria-atomic="true">
            <h2 id="project-title">{item.title}</h2>
            <span>{item.kind === "case" ? "Caso de estudio · " : ""}{item.group}</span>
          </div>
          <button type="button" title="Cerrar" aria-label="Cerrar" onClick={() => onChange(null)}><X /></button>
        </header>
        <div className={styles.viewerBody} key={item.id}>
          <div className={styles.fullImage} data-video={Boolean(item.videoId)}
            onPointerDown={event => {
              if (!event.isPrimary) { start.current = null; return; }
              event.currentTarget.setPointerCapture(event.pointerId);
              start.current = { x: event.clientX, y: event.clientY };
            }}
            onPointerUp={swipe} onPointerCancel={() => { start.current = null; }}>
            {item.videoId ? (
              <iframe title={item.title} src={`https://www.youtube-nocookie.com/embed/${item.videoId}?playsinline=1`}
                allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin" />
            ) : (
              <Image src={item.fullSrc || item.src} alt={item.title} unoptimized fill draggable={false} />
            )}
          </div>
          <ProjectDetails item={item} />
        </div>
        {multiple && (
          <footer className={styles.viewerFooter}>
            <button type="button" aria-label="Proyecto anterior" title="Anterior" onClick={() => step(-1)}>
              <ChevronLeft />
            </button>
            <span>{index + 1} / {items.length}</span>
            <button type="button" aria-label="Proyecto siguiente" title="Siguiente" onClick={() => step(1)}>
              <ChevronRight />
            </button>
          </footer>
        )}
      </div>
    </dialog>
  );
}
