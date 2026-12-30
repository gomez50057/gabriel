export const TOOLS_LINKS = [
  {
    href: "/herramientas/conversor-mayusculas-minusculas",
    label: "Convertidor de texto",
  },
  {
    href: "/herramientas/localizador-municipios-hidalgo",
    label: "Explora municipios y regiones de Hidalgo",
  },
  {
    href: "/herramientas/conoces-hidalgo",
    label: "¿Conoces Hidalgo?",
  },
  {
    href: "/herramientas/descargar-logos-municipios-hidalgo",
    label: "Descargar logos de municipios de Hidalgo",
  },
  {
    href: "/herramientas/generador-codigos-qr",
    label: "Generador de codigos QR",
  },
  {
    href: "/herramientas/generador-marcas-agua",
    label: "Generador de marcas de agua",
  },
  {
    href: "/herramientas/unir-organizar-pdf",
    label: "Unir y organizar PDF",
  },
  {
    href: "/herramientas/optimizador-imagenes-web",
    label: "Optimizador de imagenes web",
  },
  {
    href: "/herramientas/generador-clamp",
    label: "Generador de clamp",
  },
  {
    href: "/herramientas/corner-shape-generador",
    label: "Generador de corner-shape",
  },
];

export const HEADER_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/#sobremi", label: "Sobre Mí" },
  { href: "/#portfolio", label: "Portafolio" },
  { href: "/hacks", label: "Hacks" },
  {
    label: "Herramientas",
    children: TOOLS_LINKS,
  },
  { href: "/#contacto", label: "Contacto" },
];

export const NAVBAR_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/portafolio", label: "Portafolio" },
  { href: "/hacks", label: "Hacks" },
  {
    label: "Herramientas",
    children: TOOLS_LINKS,
  },
];
