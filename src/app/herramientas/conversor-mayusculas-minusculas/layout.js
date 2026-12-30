import ToolLayout, { toolMetadata } from "@/shared/ToolLayout";

export const metadata = toolMetadata("conversor-mayusculas-minusculas");

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#EF959D" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0b" },
  ],

  colorScheme: "light dark",
};

export default function Layout({ children }) {
  return <ToolLayout metadata={metadata} style={{ padding: "5rem 1rem" }}>{children}</ToolLayout>;
}
