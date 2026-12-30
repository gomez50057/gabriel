import { TOOLS_LINKS } from "@/config/navigation";
import { pageMetadata, structuredPage } from "@/lib/seo";
import Footer from "./Footer";
import Navbar from "./Navbar";
import JsonLd from "./JsonLd";

export function toolMetadata(slug) {
  const tool = TOOLS_LINKS.find(item => item.href === "/herramientas/" + slug);
  return pageMetadata(tool.href, tool.title || tool.label, tool.description, "/portadas/" + slug);
}

export default function ToolLayout({ metadata, style, children }) {
  return (
    <>
      <JsonLd data={structuredPage(metadata, "WebApplication", {
        applicationCategory: "UtilitiesApplication", operatingSystem: "Web",
        offers: { "@type": "Offer", price: 0, priceCurrency: "MXN" },
      })} />
      <Navbar />
      <main style={style}>{children}</main>
      <Footer />
    </>
  );
}
