"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import GridLayout, { useContainerWidth } from "react-grid-layout";
import { ArrowUpRight, Expand, GripVertical, MoveDiagonal2, Play, RotateCcw } from "lucide-react";
import { defaultItems } from "@/utils/portafolio/portfolioBoardData";
import { clearBoardState, loadBoardState, saveBoardState } from "@/utils/portafolio/imageBoardStorage";
import { boardLayout, boardSize, mosaicCompactor, readingOrder } from "@/utils/portafolio/imageBoardLayout";
import ProjectViewer from "./ProjectViewer";
import { SITE_URL } from "@/config/site";
import styles from "./ImageBoard.module.css";

const STORAGE_KEY = "image-board-v4";
const LEGACY_KEYS = ["image-board-v3", "image-board-v2", "image-board-v1"];
const groups = ["all", ...new Set(defaultItems.map(item => item.group).sort((a, b) => a.localeCompare(b, "es")))];
const shortLabels = { "Modelado 3D": "3D", "Diseño (Video)": "Video", "Diseño Gráfico": "Gráfico", "Diseño Web": "Web" };
const projects = new Map(defaultItems.map(item => [item.id, item]));
const counts = groups.map(value => value === "all" ? defaultItems.length : defaultItems.filter(item => item.group === value).length);

function restoreBoards() {
  const saved = loadBoardState(STORAGE_KEY);
  if (saved?.boards) return saved.boards;

  // Mantener el orden de los tableros anteriores, cuyas columnas eran distintas.
  const legacy = loadBoardState(LEGACY_KEYS[0], LEGACY_KEYS.slice(1));
  const boards = {};
  if (legacy?.boards) {
    for (const [key, slots] of Object.entries(legacy.boards)) {
      if (!Array.isArray(slots)) continue;
      boards[key] = readingOrder(slots).map(({ i, w, h }) =>
        w === 3 && h === 5 ? { i } : { i, w: Math.round(w / 3), h }
      );
    }
    return boards;
  }
  for (const [key, columns] of Object.entries({ lg: 4, md: 3, sm: 2, xs: 1 })) {
    if (!Array.isArray(legacy?.layouts?.[key])) continue;
    const sorted = readingOrder(legacy.layouts[key]).map(slot => projects.get(slot.i)).filter(Boolean);
    boards[`all:${key}`] = boardLayout(sorted, null, columns).map(({ i, w, h }) => ({ i, w, h }));
  }
  return boards;
}

function ResizeHandle(axis, ref) {
  return (
    <span ref={ref} className={`react-resizable-handle react-resizable-handle-${axis} ${styles.resize}`}
      title="Cambiar tamaño" aria-hidden="true">
      <MoveDiagonal2 size={17} />
    </span>
  );
}

function ProjectTile({ item, open, move }) {
  const video = Boolean(item.videoId);
  const label = item.label || (video ? "Ver video" : "Visitar sitio");
  return (
    <>
      <a href={`/portafolio/${item.slug}`} className={styles.open} draggable={false} onClick={event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        open();
      }} aria-label={`Ver proyecto: ${item.title}`}
        aria-haspopup="dialog">
        <span className={styles.media} data-fit={item.fit || (item.group === "CNC" ? "contain" : "cover")}>
          <Image src={item.src} alt="" fill draggable={false}
            sizes={item.wide ? "(max-width: 575px) 100vw, 65vw" : "(max-width: 575px) 100vw, (max-width: 930px) 50vw, 33vw"} />
          {!item.href && <span className={styles.expand}><Expand size={17} /></span>}
        </span>
        <span className={styles.caption}>
          <strong>{item.title}</strong>
          <span>{item.kind === "case" ? "Caso de estudio · " : ""}{item.group}{item.tools.includes("SOLIDWORKS") && " · SOLIDWORKS"}</span>
        </span>
      </a>
      <button type="button" className={styles.grip} aria-label={`Mover ${item.title}`}
        title="Arrastrar o mover con las flechas" onKeyDown={event => {
          const step = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[event.key];
          if (step) {
            event.preventDefault();
            move(step);
          }
        }}>
        <GripVertical size={19} />
      </button>
      {video ? (
        <button type="button" className={styles.external} onClick={open} aria-label={`Ver video: ${item.title}`} title={label}>
          <Play size={17} />
        </button>
      ) : item.href && (
        <a className={styles.external} href={item.href} target="_blank" rel="noopener noreferrer"
          aria-label={`${label}: ${item.title}`} title={label}>
          <ArrowUpRight size={20} />
        </a>
      )}
    </>
  );
}

export default function ImageBoard({ initialProject = null }) {
  const { width, containerRef, mounted } = useContainerWidth({ measureBeforeMount: true });
  const [boards, setBoards] = useState({});
  const [group, setGroup] = useState("all");
  const [viewerId, setViewerId] = useState(initialProject);
  const { key, columns } = boardSize(width);
  const boardKey = `${group}:${key}`;
  const gap = columns === 1 ? 14 : 18;
  const cardWidth = (width - gap * (columns - 1)) / columns;
  const rowHeight = Math.round((Math.min(cardWidth * .83, 350) + 75 - gap * 4) / 5);

  useEffect(() => {
    setBoards(restoreBoards());
    function syncProject() {
      const url = new URL(window.location.href);
      const slug = url.pathname.split("/")[2] || url.searchParams.get("proyecto");
      const project = defaultItems.find(item => item.slug === slug);
      if (project && url.searchParams.has("proyecto")) {
        url.pathname = "/portafolio/" + project.slug;
        url.searchParams.delete("proyecto");
        window.history.replaceState(null, "", url);
      }
      if (project) setGroup("all");
      setViewerId(project?.id || null);
    }
    syncProject();
    window.addEventListener("popstate", syncProject);
    return () => window.removeEventListener("popstate", syncProject);
  }, []);

  // El visor cambia de ficha con History API para mantener filtros, posición y orden.
  useEffect(() => {
    const item = projects.get(viewerId);
    const title = item ? item.title + " | " + item.group : "Portafolio de proyectos";
    document.title = title + " | Gabriel Gómez";
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = new URL(item ? "/portafolio/" + item.slug : "/portafolio", SITE_URL).href;
  }, [viewerId]);

  const visible = useMemo(() => {
    const items = defaultItems.filter(item => group === "all" || item.group === group);
    return boardLayout(items, boards[boardKey], columns);
  }, [boards, boardKey, columns, group]);
  const compactor = useMemo(() => mosaicCompactor(visible), [visible]);
  const ordered = readingOrder(visible);
  const items = ordered.map(slot => projects.get(slot.i));

  function save(next) {
    const updated = { ...boards, [boardKey]: next.map(({ i, w, h }) => ({ i, w, h })) };
    setBoards(updated);
    saveBoardState(STORAGE_KEY, { boards: updated });
  }

  function swap(index, other) {
    if (!ordered[other]) return;
    const next = [...ordered];
    [next[index], next[other]] = [next[other], next[index]];
    save(next);
  }

  function showProject(id) {
    const url = new URL(window.location.href);
    url.pathname = id ? "/portafolio/" + projects.get(id).slug : "/portafolio";
    url.searchParams.delete("proyecto");

    if (!viewerId && id) window.history.pushState({ portfolio: true }, "", url);
    else if (!id && window.history.state?.portfolio) {
      window.history.back();
      return;
    } else window.history.replaceState({ portfolio: Boolean(window.history.state?.portfolio) }, "", url);
    setViewerId(id);
  }

  function reset() {
    if (!window.confirm("¿Restablecer el orden y el tamaño de todos los proyectos en este navegador?")) return;
    clearBoardState(STORAGE_KEY, LEGACY_KEYS);
    setBoards({});
    setGroup("all");
  }

  return (
    <section className={styles.wrap} aria-labelledby="portfolio-title">
      <header className={styles.toolbar}>
        <div className={styles.heading}>
          <h1 id="portfolio-title">Portafolio</h1>
          <span role="status">{items.length} {items.length === 1 ? "proyecto" : "proyectos"}</span>
        </div>
        <button className={styles.reset} type="button" onClick={reset} title="Restablecer distribución"
          aria-label="Restablecer distribución"><RotateCcw size={18} /></button>
      </header>

      <div className={styles.filters} role="group" aria-label="Filtrar por categoría">
        {groups.map((value, index) => (
          <button type="button" key={value} aria-pressed={group === value}
            onClick={() => setGroup(value)}>
            {shortLabels[value] ? (
              <>
                <span className={styles.longLabel}>{value}</span>
                <span className={styles.shortLabel}>{shortLabels[value]}</span>
              </>
            ) : value === "all" ? "Todos" : value}
            <span className={styles.count}>{counts[index]}</span>
          </button>
        ))}
      </div>

      <div ref={containerRef} className={styles.board}>
        {mounted && (
          <GridLayout key={boardKey} width={width} layout={visible} compactor={compactor}
            gridConfig={{ cols: columns, rowHeight, margin: [gap, gap], containerPadding: [0, 0] }}
            dragConfig={{ handle: `.${styles.grip}`, threshold: 4, bounded: true }}
            resizeConfig={{ handleComponent: ResizeHandle }}
            onDragStop={save} onResizeStop={save}>
            {items.map((item, index) => (
              <div key={item.id} className={styles.tile}>
                <ProjectTile item={item} open={() => showProject(item.id)} move={step => swap(index, index + step)} />
              </div>
            ))}
          </GridLayout>
        )}
      </div>

      {viewerId && <ProjectViewer items={items} currentId={viewerId} onChange={showProject} />}
    </section>
  );
}
