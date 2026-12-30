import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { TOOLS_LINKS } from "@/config/navigation";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLS_LINKS.map(tool => ({ slug: tool.href.split("/").pop() }));
}

export async function GET(request, { params }) {
  const { slug } = await params;
  const tool = TOOLS_LINKS.find(item => item.href === "/herramientas/" + slug);
  if (!tool) return new Response(null, { status: 404 });
  const logo = await readFile(path.join(process.cwd(), "public/pwa/icon-192.png"), "base64");
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between",
      width: "100%", height: "100%", padding: "60px 80px", background: "#141419", color: "white" }}>
      <div style={{ display: "flex", alignItems: "center", fontSize: 34, color: "#e7bd70" }}>
        {/* El renderizador de next/og necesita el logotipo incrustado en la imagen estática. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" width={76} height={76} src={"data:image/png;base64," + logo} />
        Gabriel Gómez
      </div>
      <div style={{ display: "flex", fontSize: 74, lineHeight: 1.1, fontWeight: 700 }}>{tool.title || tool.label}</div>
      <div style={{ fontSize: 30, borderTop: "2px solid #b69157", paddingTop: 24 }}>Herramientas web · gabrielgomez.site</div>
    </div>,
    { width: 1200, height: 630 }
  );
}
