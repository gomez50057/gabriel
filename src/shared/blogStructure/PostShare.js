import { Link2, Mail } from "lucide-react";
import CopyButton from "@/shared/CopyButton";
import styles from "@/styles/blog/PostShare.module.css";

const whatsapp = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d="M12 2a10 10 0 0 0-8.7 14.94L2 22l5.18-1.3A10 10 0 1 0 12 2ZM8 6.8c-.36 0-.7.12-.98.44-.55.6-1.03 1.28-1.03 2.46 0 1.38 1 2.91 2.34 4.38 1.54 1.7 3.39 2.9 5.75 3.55 1.05.29 2.23.04 3.12-.67.46-.36.76-1.3.76-1.95 0-.24-.15-.35-.47-.5l-2.33-1.13c-.32-.14-.52-.16-.74.14l-1.01 1.22c-.2.24-.41.25-.72.1a8.2 8.2 0 0 1-3.56-3.12c-.18-.29-.1-.47.07-.65l.75-.94c.15-.24.17-.45.06-.71L9 7.2c-.14-.33-.34-.4-.58-.4Z" />
  </svg>
);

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
    ["WhatsApp", `https://wa.me/?text=${subject}%0A${link}`, whatsapp],
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${link}`, facebook],
    ["X", `https://twitter.com/intent/tweet?text=${subject}&url=${link}`, xLogo],
    ["correo", `mailto:?subject=${subject}&body=${subject}%0D%0A${link}`, <Mail key="mail" />],
  ];

  return (
    <div className={styles.row} role="group" aria-label="Compartir artículo">
      <strong>Compartir:</strong>
      <div className={styles.actions}>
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
