"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp } from "lucide-react";
import styles from "./PageActions.module.css";

export default function PageActions() {
  const path = usePathname();
  const previous = useRef(path);
  const [showTop, setShowTop] = useState(false);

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
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", scroll);
    };
  }, []);

  return (
    <div className={styles.floating}>
      {showTop && (
        <button type="button" className={styles.icon} title="Volver arriba" aria-label="Volver arriba"
          onClick={() => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}>
          <ArrowUp size={21} />
        </button>
      )}
    </div>
  );
}
