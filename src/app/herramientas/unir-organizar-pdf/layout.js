import ToolLayout, { toolMetadata } from "@/shared/ToolLayout";

export const metadata = toolMetadata("unir-organizar-pdf");

export default function Layout({ children }) {
  return <ToolLayout metadata={metadata} style={{ padding: "6rem 1rem 2rem" }}>{children}</ToolLayout>;
}
