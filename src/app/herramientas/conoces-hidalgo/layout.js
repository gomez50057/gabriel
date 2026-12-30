import ToolLayout, { toolMetadata } from "@/shared/ToolLayout";

export const metadata = toolMetadata("conoces-hidalgo");

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0b" },
  ],
  colorScheme: "light dark",
};

export default function Layout({ children }) {
  return <ToolLayout metadata={metadata} style={{ paddingTop: "var(--header-h, 72px)" }}>{children}</ToolLayout>;
}
