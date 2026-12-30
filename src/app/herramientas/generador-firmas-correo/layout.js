import ToolLayout, { toolMetadata } from "@/shared/ToolLayout";

export const metadata = toolMetadata("generador-firmas-correo");

export default function Layout({ children }) {
  return <ToolLayout metadata={metadata} style={{ padding: "6rem 1rem 2rem" }}>{children}</ToolLayout>;
}
