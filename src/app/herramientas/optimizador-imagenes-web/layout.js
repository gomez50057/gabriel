import Navbar from "@/shared/Navbar";
import Footer from "@/shared/Footer";

export const metadata = {
  title: "Optimizador de imágenes web",
  description:
    "Convierte imágenes a WebP, ajusta el ancho y la calidad, compara los resultados y descarga tus archivos sin subirlos a un servidor.",
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#E7BD70" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0b" },
  ],
  colorScheme: "light dark",
};

export default function Layout({ children }) {
  return (
    <>
      <Navbar />
      <main style={{ padding: "6rem 1rem 2rem" }}>{children}</main>
      <Footer />
    </>
  );
}
