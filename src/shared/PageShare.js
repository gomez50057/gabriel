"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import { SITE_URL } from "@/config/site";
import styles from "./PageActions.module.css";

export default function PageShare({ title, path }) {
  const [notice, setNotice] = useState("");

  async function share() {
    const url = new URL(path || location.pathname + location.search + location.hash, SITE_URL).href;
    if (navigator.share) {
      try {
        await navigator.share({ title: title || document.title, url });
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Enlace copiado");
      setTimeout(() => setNotice(""), 2200);
    } catch {
      window.prompt("Copia el enlace de esta página", url);
    }
  }

  return (
    <span className={styles.share}>
      <button type="button" className={styles.icon} onClick={share} aria-label="Compartir página" title="Compartir página">
        <Share2 size={19} />
      </button>
      <span role="status" className={styles.notice}>{notice}</span>
    </span>
  );
}
