import { Link2, Mail } from "lucide-react";
import CopyButton from "@/shared/CopyButton";
import WhatsAppShare from "@/shared/WhatsAppShare";
import styles from "@/styles/blog/PostShare.module.css";

const facebook = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M14 22v-9h3l.5-3.5H14v-2c0-1.1.35-1.9 1.95-1.9h1.75V2.4a21 21 0 0 0-2.9-.24c-3.08 0-5.08 1.83-5.08 5.17V9.5H6.5V13h3.22v9Z" />
  </svg>
);

const xLogo = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d="M2 3h6.35l5.18 6.91L19.55 3H22l-7.32 8.4L22 21h-6.35l-5.53-7.3L3.78 21H1.35L9 12.2Zm3.45 1.7 11.06 14.6h2.06L7.48 4.7Z" />
  </svg>
);

export default function PostShare({ title, url }) {
  const link = encodeURIComponent(url);
  const subject = encodeURIComponent(title);
  const channels = [
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${link}`, facebook],
    ["X", `https://twitter.com/intent/tweet?text=${subject}&url=${link}`, xLogo],
    ["correo", `mailto:?subject=${subject}&body=${subject}%0D%0A${link}`, <Mail key="mail" />],
  ];

  return (
    <div className={styles.row} role="group" aria-label="Compartir artículo">
      <strong>Compartir:</strong>
      <div className={styles.actions}>
        <WhatsAppShare className={styles.button} title={title} url={url} />
        {channels.map(([name, href, icon]) => (
          <a key={name} className={styles.button} href={href}
            target={href.startsWith("https:") ? "_blank" : undefined} rel="noopener noreferrer"
            title={`Compartir por ${name}`} aria-label={`Compartir por ${name}`}>
            {icon}
          </a>
        ))}
        <CopyButton text={url} className={styles.button} title="Copiar enlace"
          ariaLabel="Copiar enlace" copiedText="Enlace copiado" durationMs={2200}>
          <Link2 />
        </CopyButton>
      </div>
    </div>
  );
}
