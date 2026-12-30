import { SITE_NAME } from "@/config/site";

export default function manifest() {
  return {
    id: "/",
    name: SITE_NAME,
    short_name: "Gabriel Gómez",
    description: "Proyectos, herramientas web y tutoriales de Gabriel Gómez.",
    lang: "es-MX",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#141419",
    theme_color: "#E7BD70",
    icons: [
      { src: "/pwa/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/pwa/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/pwa/maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Portafolio", url: "/portafolio" },
      { name: "Hacks", url: "/hacks" },
      { name: "Firmas de correo", url: "/herramientas/generador-firmas-correo" },
    ],
  };
}
