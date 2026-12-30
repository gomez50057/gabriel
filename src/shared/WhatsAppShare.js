export default function WhatsAppShare({ title, url, className }) {
  const message = encodeURIComponent(`${title}\n${url}`);

  return (
    <a className={className} href={`https://wa.me/?text=${message}`} target="_blank"
      rel="noopener noreferrer" title="Compartir por WhatsApp" aria-label="Compartir por WhatsApp">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M12 2a10 10 0 0 0-8.7 14.94L2 22l5.18-1.3A10 10 0 1 0 12 2ZM8 6.8c-.36 0-.7.12-.98.44-.55.6-1.03 1.28-1.03 2.46 0 1.38 1 2.91 2.34 4.38 1.54 1.7 3.39 2.9 5.75 3.55 1.05.29 2.23.04 3.12-.67.46-.36.76-1.3.76-1.95 0-.24-.15-.35-.47-.5l-2.33-1.13c-.32-.14-.52-.16-.74.14l-1.01 1.22c-.2.24-.41.25-.72.1a8.2 8.2 0 0 1-3.56-3.12c-.18-.29-.1-.47.07-.65l.75-.94c.15-.24.17-.45.06-.71L9 7.2c-.14-.33-.34-.4-.58-.4Z" />
      </svg>
    </a>
  );
}
