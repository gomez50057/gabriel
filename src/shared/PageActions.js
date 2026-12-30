"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import styles from "./PageActions.module.css";

export default function PageActions() {
  const [showTop, setShowTop] = useState(false);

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
