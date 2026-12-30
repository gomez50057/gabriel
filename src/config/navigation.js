export const TOOLS_LINKS = [
  {
    href: "/herramientas/conversor-mayusculas-minusculas",
    label: "Convertidor de texto",
    title: "Conversor de mayúsculas y minúsculas",
    description: "Cambia textos a mayúsculas, minúsculas o formato de oración y copia el resultado desde tu navegador sin volver a escribirlo.",
  },
  {
    href: "/herramientas/localizador-municipios-hidalgo",
    label: "Explora municipios y regiones de Hidalgo",
    description: "Localiza los municipios de Hidalgo por región, macrorregión o microrregión y consulta información sobre sus comunidades indígenas.",
  },
  {
    href: "/herramientas/conoces-hidalgo",
    label: "¿Conoces Hidalgo?",
    title: "¿Conoces Hidalgo? | Minijuegos de municipios",
    description: "Explora los 84 municipios de Hidalgo mediante minijuegos interactivos sobre geografía, regiones, historia y cultura. Pon a prueba tus conocimientos y descubre la organización territorial del estado.",
  },
  {
    href: "/herramientas/descargar-logos-municipios-hidalgo",
    label: "Descargar logos de municipios de Hidalgo",
    description: "Consulta y descarga los logotipos de los 84 municipios del estado de Hidalgo desde un catálogo organizado por municipio.",
  },
  {
    href: "/herramientas/generador-codigos-qr",
    label: "Generador de códigos QR",
    description: "Genera códigos QR estáticos de forma individual o por lotes a partir de archivos CSV, JSON y Excel directamente en el navegador.",
  },
  {
    href: "/herramientas/generador-marcas-agua",
    label: "Generador de marcas de agua",
    description: "Agrega marcas de agua a documentos PDF e imágenes desde tu navegador, conservando las dimensiones y la orientación de cada archivo.",
  },
  {
    href: "/herramientas/unir-organizar-pdf",
    label: "Unir y organizar PDF",
    title: "Unir, ordenar y separar PDF",
    description: "Combina documentos PDF, organiza páginas, extrae rangos, gira hojas y separa archivos desde tu navegador sin subirlos a un servidor.",
  },
  {
    href: "/herramientas/optimizador-imagenes-web",
    label: "Optimizador de imágenes web",
    description: "Convierte imágenes a WebP, ajusta el ancho y la calidad, compara los resultados y descarga tus archivos sin subirlos a un servidor.",
  },
  {
    href: "/herramientas/generador-firmas-correo",
    label: "Generador de firmas de correo",
    title: "Generador de firmas para correo electrónico",
    description: "Crea tu firma de correo con nombre, cargo, logotipo y enlaces. Personaliza los colores, copia la firma con formato o descárgala en HTML.",
  },
  {
    href: "/herramientas/generador-clamp",
    label: "Generador de clamp",
    title: "Generador de clamp() para tipografía CSS",
    description: "Genera valores de font-size con clamp() a partir de anchos mínimos y máximos del viewport y tamaños mínimos y máximos de fuente.",
  },
  {
    href: "/herramientas/corner-shape-generador",
    label: "Generador de corner-shape",
    title: "Generador de corner-shape en CSS",
    description: "Configura la forma y el radio de cada esquina, prueba distintas combinaciones y genera el código CSS de corner-shape y border-radius.",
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
