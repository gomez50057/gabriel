import Link from "next/link";
import { ArrowLeft, ArrowUpRight, BookOpen, FolderOpen, Signature, Files } from "lucide-react";
import Navbar from "@/shared/Navbar";
import Footer from "@/shared/Footer";
import styles from "./not-found.module.css";

export const metadata = { title: "Página no encontrada", robots: { index: false } };

const suggestions = [
  ["/portafolio", "Portafolio de proyectos", FolderOpen],
  ["/hacks", "Hacks y tutoriales", BookOpen],
  ["/herramientas/generador-firmas-correo", "Generador de firmas de correo", Signature],
  ["/herramientas/unir-organizar-pdf", "Unir y organizar PDF", Files],
];

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className={styles.missing}>
        <strong>404</strong>
        <h1>Página no encontrada</h1>
        <p>El enlace puede haber cambiado o la dirección está incompleta.</p>
        <Link className={styles.home} href="/"><ArrowLeft size={18} /> Volver al inicio</Link>
        <nav aria-label="Páginas recomendadas">
          <h2>También puedes visitar</h2>
          {suggestions.map(([href, label, Icon]) => (
            <Link href={href} key={href}><Icon size={20} />{label}<ArrowUpRight size={17} /></Link>
          ))}
        </nav>
      </main>
      <Footer />
    </>
  );
}
