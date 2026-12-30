export const PROJECTS_BASE = "/img/proyectos/";
export const PROJECTS_CASE = "/img/caseStudy/";

const galleryItems = [
  {
    id: "1",
    title: "Fresadora · Contornos",
    kind: "image",
    group: "CNC",
    src: `${PROJECTS_BASE}cncx4.webp`,
  },
  {
    id: "2",
    title: "DÁZABI playera",
    kind: "image",
    group: "Diseño Gráfico",
    src: `${PROJECTS_BASE}p-playera.png`,
  },
  {
    id: "3",
    title: "DÁZABI cartel",
    fit: "contain",
    kind: "image",
    group: "Diseño Gráfico",
    src: `${PROJECTS_BASE}cartel.png`,
  },
  {
    id: "4",
    title: "Torno · Perfil cónico",
    kind: "image",
    group: "CNC",
    src: `${PROJECTS_BASE}CNC-1605.png`,
  },
  {
    id: "5",
    title: "DÁZABI taza",
    kind: "image",
    group: "Diseño Gráfico",
    src: `${PROJECTS_BASE}p-taza.jpg`,
  },
  {
    id: "6",
    title: "Video de Copo de Nieve",
    group: "Diseño (Video)",
    kind: "link",
    src: `${PROJECTS_BASE}p-nieve-video.png`,
    href: "https://youtu.be/fnFx3II83Rk",
  },
  {
    id: "7",
    title: "DÁZABI video",
    group: "Diseño (Video)",
    kind: "link",
    src: `${PROJECTS_BASE}p-video.png`,
    href: "https://youtu.be/T_od3nS6WAU",
  },
  {
    id: "8",
    title: "Torno · Perfil escalonado",
    kind: "image",
    group: "CNC",
    src: `${PROJECTS_BASE}CNC-2405.png`,
  },
  {
    id: "9",
    title: "Invitación de boda (página web)",
    group: "Diseño Web",
    kind: "link",
    src: `${PROJECTS_BASE}boda.webp`,
    href: "https://gomez50057.github.io/Boda-de-Grisel-y-Edison/",
  },
  {
    id: "10",
    title: "DÁZABI logo",
    fit: "contain",
    kind: "image",
    group: "Diseño Gráfico",
    src: `${PROJECTS_BASE}p-logo.jpg`,
  },
  {
    id: "11",
    title: "Fresadora · Ranuras curvas",
    kind: "image",
    group: "CNC",
    src: `${PROJECTS_BASE}CNC-2306.png`,
  },
  {
    id: "12",
    title: "Torno · Perfil interior",
    kind: "image",
    group: "CNC",
    src: `${PROJECTS_BASE}CNC-1106.png`,
  },
  {
    id: "13",
    title: "Fuego (logo restaurante)",
    kind: "image",
    group: "Branding",
    src: `${PROJECTS_BASE}Logo-fuego.webp`,
  },
  {
    id: "14",
    title: "Abogados Mérida y Asociados (logo)",
    kind: "image",
    group: "Branding",
    src: `${PROJECTS_BASE}merida.webp`,
  },
  {
    id: "15",
    title: "Restaurante El Fuego",
    kind: "link",
    group: "Diseño Web",
    src: `${PROJECTS_BASE}fuego.webp`,
    href: "https://gomez50057.github.io/el-fuego/",
  },
];

export const portfolioRecentProjects = [
  {
    id: "p7",
    title: "Bajío Logistics",
    stack: "Sitio web para clientes y proveedores de transporte",
    image: `${PROJECTS_CASE}bajio-logistics-homepage.png`,
    links: [
      {
        href: "/caso-estudio/bajio-logistics-conexion-entre-clientes-y-proveedores-de-transporte",
        label: "Ver caso de estudio",
        icon: "external",
      },
    ],
  },
  {
    id: "p5",
    title: "Metrópoli",
    stack: "Plataforma integral para planeación y coordinación metropolitana",
    image: `${PROJECTS_CASE}metropoli-plataforma.webp`,
    links: [
      {
        href: "/caso-estudio/metropoli-plataforma-integral-para-planeacion-y-coordinacion-metropolitana",
        label: "Ver caso de estudio",
        icon: "external",
      },
    ],
  },
  {
    id: "p6",
    title: "Biblioteca Digital de Planeación",
    stack: "Consulta pública de instrumentos y documentos",
    image: `${PROJECTS_CASE}biblioteca-digital-planeacion.webp`,
    links: [
      {
        href: "/caso-estudio/biblioteca-digital-de-planeacion-consulta-publica-de-instrumentos-y-documentos",
        label: "Ver caso de estudio",
        icon: "external",
      },
    ],
  },
  {
    id: "p4",
    title: "Plan Hídrico del Valle del Mezquital",
    stack: "Difusión, participación y gestión de aportaciones",
    image: `${PROJECTS_CASE}plan-hidrico-mezquital.webp`,
    links: [
      {
        href: "/caso-estudio/plan-hidrico-del-valle-del-mezquital-difusion-participacion-y-gestion-de-aportaciones",
        label: "Ver caso de estudio",
        icon: "external",
      },
    ],
  },
  {
    id: "p3",
    title: "Casa",
    stack: "Modelo arquitectónico en SOLIDWORKS",
    image: "/img/proyectos/proyecto9.webp",
    links: [
      {
        href: "https://sketchfab.com/models/b74bb885a1c94f68822ae241e6b2207e/embed?ui_theme=dark",
        label: "Ver demo",
        icon: "external",
      },
    ],
  },
  {
    id: "p2",
    title: "Carrito de compras inteligente",
    stack: "Diseño de producto en SOLIDWORKS",
    image: "/img/proyectos/proyecto8.webp",
    links: [
      {
        href: "https://sketchfab.com/models/2453f8b6f65540bc8115f6906331edc9/embed",
        label: "Ver demo",
        icon: "external",
      },
    ],
  },
];

const recent = portfolioRecentProjects.map(({ id, title, image, links }) => {
  const { href, label } = links[0];
  const isCase = href.startsWith("/caso-estudio/");
  return {
    id, title, src: image, href, label,
    group: isCase ? "Diseño Web" : "Modelado 3D",
    kind: isCase ? "case" : "link",
  };
});

const details = {
  p7: {
    slug: "bajio-logistics",
    description: "Sitio bilingüe para quienes necesitan transportar mercancía y para quienes ofrecen servicios de transporte.",
    objective: "Separar las solicitudes de cotización del registro de proveedores.",
    result: "Dos recorridos en español e inglés. El formulario prepara una cotización que el visitante puede revisar y enviar por WhatsApp.",
    tools: ["React", "JavaScript", "Vinext", "Vite", "CSS Modules", "WhatsApp"],
    wide: true, rows: 6,
  },
  p5: {
    slug: "metropoli",
    description: "Plataforma de consulta pública y seguimiento interno de la coordinación metropolitana en Hidalgo.",
    objective: "Reunir acuerdos, minutas y evidencias que antes se consultaban por separado.",
    result: "Un portal con información territorial y un panel que vincula acuerdos, avances e indicadores.",
    tools: ["Next.js", "Django", "Python", "PostgreSQL"],
    rows: 4,
  },
  p6: {
    slug: "biblioteca-digital-de-planeacion",
    description: "Catálogo público de documentos e instrumentos de planeación.",
    objective: "Facilitar la búsqueda de un documento y la verificación de su fuente antes de descargarlo.",
    result: "Un catálogo con buscador, filtros y fichas de descarga que se puede consultar sin iniciar sesión.",
    tools: ["Next.js", "React", "JavaScript", "CSS Modules"],
    rows: 4,
  },
  p4: {
    slug: "plan-hidrico-valle-del-mezquital",
    description: "Plataforma para conocer el Plan Hídrico del Valle del Mezquital y participar en su elaboración.",
    objective: "Explicar los ejes del plan y abrir un canal para las aportaciones de la ciudadanía.",
    result: "Sitio de consulta con recepción de documentos y un módulo privado para analizar, dictaminar y reportar aportaciones.",
    tools: ["Next.js", "Django", "PostgreSQL"],
    wide: true, rows: 6,
  },
  p3: {
    slug: "casa-3d",
    description: "Maqueta digital de una vivienda modelada en SOLIDWORKS, con patio, accesos y pérgolas.",
    objective: "Mostrar la relación entre los volúmenes de la casa y el espacio exterior.",
    result: "Modelo tridimensional que se puede recorrer desde distintos ángulos en Sketchfab.",
    tools: ["SOLIDWORKS", "Modelado 3D", "Sketchfab"],
    rows: 4,
  },
  p2: {
    slug: "carrito-inteligente",
    description: "Carrito de compras diseñado en SOLIDWORKS, con canastilla perforada y base con ruedas.",
    objective: "Visualizar el conjunto y la posición de sus componentes antes de su fabricación.",
    result: "Una representación interactiva del producto que permite examinar su estructura y proporciones.",
    tools: ["SOLIDWORKS", "Diseño de producto", "Sketchfab"],
    rows: 4,
  },
  1: {
    slug: "fresadora-geometrias",
    description: "Simulación del fresado de varias figuras sobre una misma placa.",
    objective: "Comparar trayectorias rectas y curvas en la superficie de la pieza.",
    result: "Vista de los contornos mecanizados y de la posición de la herramienta de corte.",
    tools: ["CNC", "Fresado", "Simulación 3D"],
    rows: 5,
  },
  2: {
    slug: "dazabi-playera",
    description: "Aplicación de la identidad de DÁZABI en una playera blanca.",
    objective: "Evaluar el tamaño y la ubicación del símbolo sobre la prenda.",
    result: "Una vista de la playera en uso, con el emblema en el lado izquierdo del pecho.",
    tools: ["Diseño gráfico", "Identidad visual", "Mockup textil"],
    rows: 7,
  },
  3: {
    slug: "dazabi-cartel",
    description: "Cartel de DÁZABI sobre el cuidado de los océanos.",
    objective: "Invitar a reflexionar sobre la conservación del mar con una pregunta directa.",
    result: "Una composición con tipografía azul, ilustraciones marinas y la pregunta «¿Cómo cuidamos los océanos?».",
    tools: ["Ilustración", "Composición gráfica", "Tipografía"],
    rows: 6,
  },
  4: {
    slug: "torno-perfil-conico",
    description: "Simulación de una pieza de revolución con varios diámetros y una punta cónica.",
    objective: "Visualizar las transiciones entre tramos cilíndricos y cónicos.",
    result: "Vista del perfil exterior de la pieza junto a la herramienta de torneado.",
    tools: ["CNC", "Torneado", "Simulación 3D"],
    rows: 5,
  },
  5: {
    slug: "dazabi-taza",
    description: "Adaptación del emblema de DÁZABI a una taza.",
    objective: "Comprobar la legibilidad del símbolo en una superficie curva.",
    result: "Vista del diseño circular en turquesa sobre una taza blanca.",
    tools: ["Diseño gráfico", "Identidad visual", "Mockup de producto"],
    rows: 6,
  },
  6: {
    slug: "copo-de-nieve",
    description: "Pieza audiovisual de presentación para Copo de Nieve Repostería.",
    objective: "Relacionar la identidad del negocio con sus productos de repostería.",
    result: "Un video de marca publicado en YouTube, con el emblema de Copo de Nieve en la portada.",
    tools: ["Diseño audiovisual", "YouTube"],
    rows: 4,
  },
  7: {
    slug: "dazabi-video",
    description: "Presentación audiovisual de la marca DÁZABI.",
    objective: "Llevar la identidad gráfica de la marca al formato de video.",
    result: "Una pieza publicada en YouTube con el nombre de la marca sobre un paisaje marino.",
    tools: ["Diseño audiovisual", "YouTube"],
    rows: 4,
  },
  8: {
    slug: "torno-escalonado",
    description: "Ejercicio de torneado exterior con una sucesión de diámetros decrecientes.",
    objective: "Examinar la forma de los escalones y la transición hacia el extremo de la pieza.",
    result: "Modelo del perfil terminado con la herramienta situada junto al eje de trabajo.",
    tools: ["CNC", "Torneado", "Simulación 3D"],
    rows: 5,
  },
  9: {
    slug: "invitacion-boda",
    description: "Invitación digital para la boda de Grisel y Edison.",
    objective: "Compartir la invitación mediante un enlace que los invitados puedan abrir en su navegador.",
    result: "Una página web personalizada para la pareja y publicada en GitHub Pages.",
    tools: ["Diseño web", "GitHub Pages"],
    rows: 4,
  },
  10: {
    slug: "dazabi-logo",
    description: "Identidad gráfica de DÁZABI inspirada en el océano.",
    objective: "Crear un símbolo que funcione tanto en una prenda como en otros productos.",
    result: "Un emblema circular compuesto por olas y un horizonte, aplicado también en playera y taza.",
    tools: ["Identidad visual", "Ilustración", "Tipografía"],
    rows: 6,
  },
  11: {
    slug: "fresadora-ranuras",
    description: "Fresado de un patrón de ranuras curvas sobre una placa.",
    objective: "Visualizar la repetición de una trayectoria alrededor de un punto central.",
    result: "Simulación con cinco trazos curvos y la fresa situada sobre la pieza.",
    tools: ["CNC", "Fresado", "Simulación 3D"],
    rows: 5,
  },
  12: {
    slug: "torno-interior",
    description: "Vista en corte de una pieza mecanizada en torno.",
    objective: "Examinar el perfil interior que queda oculto en una vista exterior.",
    result: "Sección longitudinal que muestra los cambios de diámetro y la entrada de la herramienta.",
    tools: ["CNC", "Torneado interior", "Simulación 3D"],
    rows: 5,
  },
  13: {
    slug: "el-fuego-logo",
    description: "Aplicación del logotipo del restaurante El Fuego en una fachada.",
    objective: "Comprobar cómo se lee el nombre del restaurante a escala de un letrero.",
    result: "Una vista del rótulo iluminado con el símbolo de la llama y el nombre del restaurante.",
    tools: ["Branding", "Rotulación", "Mockup"],
    rows: 5,
  },
  14: {
    slug: "merida-asociados",
    description: "Identidad visual para el despacho de abogados Mérida y Asociados.",
    objective: "Combinar el nombre del despacho y el símbolo de la balanza en una sola composición.",
    result: "Aplicación del logotipo sobre una fachada con letras claras en contraste con el fondo oscuro.",
    tools: ["Branding", "Tipografía", "Mockup"],
    rows: 5,
  },
  15: {
    slug: "el-fuego-web",
    description: "Sitio web del restaurante El Fuego en Pachuca.",
    objective: "Presentar la propuesta del restaurante y acercar el menú a sus visitantes.",
    result: "Página publicada en GitHub Pages con fotografías, navegación y acceso al menú.",
    tools: ["Diseño web", "GitHub Pages"],
    rows: 4,
  },
};

// Alternar piezas de formatos distintos en la primera visita.
const catalog = [...recent, ...galleryItems];
const order = ["p7", "2", "p5", "p2", "3", "13", "p6", "1", "6", "p4", "5", "p3"];
const byId = new Map(catalog.map(item => [item.id, item]));

export const defaultItems = [
  ...order.map(id => byId.get(id)),
  ...catalog.filter(item => !order.includes(item.id)),
].map(item => ({
  ...item,
  ...details[item.id],
  videoId: item.href?.startsWith("https://youtu.be/") ? item.href.split("/").pop() : null,
}));
