import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Check, ChevronDown, ChevronLeft, ChevronRight, Link2, Mail, Send, X } from "lucide-react";
import { PROJECT_EMAIL, SITE_URL, TELEGRAM_URL } from "@/config/site";
import WhatsAppShare from "@/shared/WhatsAppShare";
import PageShare from "@/shared/PageShare";
import styles from "./ImageBoard.module.css";

function ProjectRequest({ title, url }) {
  const [expanded, setExpanded] = useState(false);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [share, setShare] = useState("");
  const request = useRef(null);
  const nameInput = useRef(null);
  const sender = name.trim();
  const message = [
    `Hola, Gabriel. Soy ${sender || "[tu nombre]"}.`,
    `Me interesa un proyecto similar a "${title}".\n${url}`,
    note.trim(),
  ].filter(Boolean).join("\n\n");
  const subject = encodeURIComponent(`Solicitud de un proyecto similar a ${title}`);
  const body = encodeURIComponent(message);

  useEffect(() => {
    if (!expanded) return;
    request.current.scrollIntoView({ block: "start" });
    nameInput.current.focus({ preventScroll: true });
  }, [expanded]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setShare("copied");
    } catch {
      setShare("manual");
    }
  }

  return (
    <div className={styles.request} ref={request}>
      <div className={styles.requestActions}>
        <button type="button" className={styles.requestToggle} aria-expanded={expanded}
          aria-controls="project-request" onClick={() => setExpanded(!expanded)}>
          Solicitar un proyecto similar <ChevronDown size={17} />
        </button>
        <WhatsAppShare className={styles.whatsapp} title={title} url={url} />
        <button type="button" title="Copiar enlace del proyecto" aria-label="Copiar enlace del proyecto" onClick={copyLink}>
          {share === "copied" ? <Check size={19} /> : <Link2 size={19} />}
        </button>
      </div>
      <div role="status" className={styles.shareStatus}>
        {share === "copied" && "Enlace copiado"}
        {share === "manual" && <input aria-label="Enlace del proyecto" readOnly value={url} onFocus={e => e.target.select()} />}
      </div>
      <div id="project-request" hidden={!expanded} className={styles.draft}>
        <label>
          Tu nombre
          <input ref={nameInput} required autoComplete="name" name="name" maxLength={80}
            value={name} onChange={event => setName(event.target.value)} />
        </label>
        <label>
          Nota <span>(opcional)</span>
          <textarea rows={3} maxLength={350} placeholder="Cuéntame qué tienes en mente"
            value={note} onChange={event => setNote(event.target.value)} />
        </label>
        <h3>Vista previa del mensaje</h3>
        <p className={styles.preview}>{message}</p>
        <div className={styles.contact} role="group" aria-label="Continuar por">
          <a href={sender ? `mailto:${PROJECT_EMAIL}?subject=${subject}&body=${body}` : undefined}
            aria-disabled={!sender} title={PROJECT_EMAIL}>
            <Mail size={17} /> Correo
          </a>
          <a href={sender ? `${TELEGRAM_URL}?text=${body}` : undefined}
            aria-disabled={!sender} target="_blank" rel="noopener noreferrer" title="@gomez50057">
            <Send size={17} /> Telegram
          </a>
        </div>
      </div>
    </div>
  );
}

function ProjectDetails({ item, label }) {
  const url = new URL("/portafolio/" + item.slug, SITE_URL);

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
      <ProjectRequest title={item.title} url={url.href} />
    </section>
  );
}

export default function ProjectViewer({ items, currentId, onChange }) {
  const dialog = useRef(null);
  const start = useRef(null);
  const dragged = useRef(false);
  const index = items.findIndex(item => item.id === currentId);
  const item = items[index];
  const multiple = items.length > 1;
  const label = item.videoId ? "Ver en YouTube" : item.label || "Visitar sitio";
  const linkedImage = Boolean(item.href && !item.videoId);
  const Media = linkedImage ? "a" : "div";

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
    if (!point) return;
    const dx = event.clientX - point.x;
    const dy = event.clientY - point.y;
    dragged.current = Math.hypot(dx, dy) > 10;
    if (multiple && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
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
          <PageShare title={item.title} path={"/portafolio/" + item.slug} />
          <button type="button" title="Cerrar" aria-label="Cerrar" onClick={() => onChange(null)}><X /></button>
        </header>
        <div className={styles.viewerBody} key={item.id}>
          <Media className={styles.fullImage} data-video={Boolean(item.videoId)}
            {...(linkedImage && {
              href: item.href,
              target: "_blank",
              rel: "noopener noreferrer",
              draggable: false,
              "aria-label": `${label}: ${item.title} (abre en otra pestaña)`,
              onClick: event => {
                if (event.detail && dragged.current) event.preventDefault();
              },
            })}
            onPointerDown={event => {
              dragged.current = false;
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
              <Image src={item.fullSrc || item.src} alt={item.title} unoptimized fill loading="eager" draggable={false} />
            )}
            {linkedImage && (
              <span className={styles.imageHint} aria-hidden="true">
                {label} <ArrowUpRight size={17} />
              </span>
            )}
          </Media>
          <ProjectDetails item={item} label={label} />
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
