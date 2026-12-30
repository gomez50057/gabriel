import ToolLayout, { toolMetadata } from "@/shared/ToolLayout";

export const metadata = toolMetadata("descargar-logos-municipios-hidalgo");

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0b" },
  ],
  colorScheme: "light dark",
};

export default function Layout({ children }) {
  return <ToolLayout metadata={metadata} style={{ padding: "5rem 1rem" }}>{children}</ToolLayout>;
}
