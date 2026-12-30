import { pageMetadata } from "@/lib/seo";
import Portfolio from "@/components/portafolio/Portfolio";

export const metadata = pageMetadata("/portafolio", "Portafolio de proyectos",
  "Explora sitios web, plataformas públicas, proyectos de diseño gráfico, videos y modelos 3D de Gabriel Gómez. Consulta objetivos, resultados y tecnologías.");

export default function Pageportafolio() {
  return <Portfolio />;
}

