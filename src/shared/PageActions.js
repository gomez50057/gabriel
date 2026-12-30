"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp, Download } from "lucide-react";
import styles from "./PageActions.module.css";

export default function PageActions() {
  const path = usePathname();
  const previous = useRef(path);
  const [showTop, setShowTop] = useState(false);
  const [install, setInstall] = useState(null);

  useEffect(() => {
    const previousPath = previous.current;
    previous.current = path;
    if (previousPath === path || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const content = document.querySelector("main, article, [data-page-content]");
    const animation = content?.animate([{ opacity: .45 }, { opacity: 1 }], { duration: 240, easing: "ease-out" });
    return () => animation?.cancel();
  }, [path]);

  useEffect(() => {
    function scroll() {
      setShowTop(window.scrollY > 420);
    }
    function offer(event) {
      event.preventDefault();
      setInstall(event);
    }
    function clear() { setInstall(null); }
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("beforeinstallprompt", offer);
    window.addEventListener("appinstalled", clear);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(error => console.error("Registro de la PWA:", error));
    }
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("beforeinstallprompt", offer);
      window.removeEventListener("appinstalled", clear);
    };
  }, []);

  return (
    <div className={styles.floating}>
      {install && (
        <button type="button" className={styles.icon} title="Instalar aplicación" aria-label="Instalar aplicación"
          onClick={() => { setInstall(null); install.prompt(); }}>
          <Download size={19} />
        </button>
      )}
      {showTop && (
        <button type="button" className={styles.icon} title="Volver arriba" aria-label="Volver arriba"
          onClick={() => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}>
          <ArrowUp size={21} />
        </button>
      )}
    </div>
  );
}
