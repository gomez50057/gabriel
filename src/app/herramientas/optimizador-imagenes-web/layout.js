import ToolLayout, { toolMetadata } from "@/shared/ToolLayout";

export const metadata = toolMetadata("optimizador-imagenes-web");

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#E7BD70" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0b" },
  ],
  colorScheme: "light dark",
};

export default function Layout({ children }) {
  return <ToolLayout metadata={metadata} style={{ padding: "6rem 1rem 2rem" }}>{children}</ToolLayout>;
}
