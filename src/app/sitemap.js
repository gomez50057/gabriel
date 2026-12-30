import { TOOLS_LINKS } from "@/config/navigation";
import { absolute } from "@/lib/seo";
import { blogPosts } from "@/utils/blog/blogData";
import { blogPosts as cases } from "@/utils/portafolio/caseStudy";
import { defaultItems } from "@/utils/portafolio/portfolioBoardData";
import { normalizeName } from "@/utils/normalizeName";

export default function sitemap() {
  const pages = ["/", "/hacks", "/portafolio", "/caso-estudio", "/aguinaldo"];
  const entry = (path, image, lastModified) => ({
    url: absolute(path),
    changeFrequency: path === "/hacks" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.8,
    ...(image && { images: [absolute(image)] }),
    ...(lastModified && { lastModified }),
  });

  return [
    ...pages.map(path => entry(path)),
    ...TOOLS_LINKS.map(tool => entry(tool.href, "/portadas/" + tool.href.split("/").pop())),
    ...defaultItems.map(item => entry("/portafolio/" + item.slug, item.src)),
    ...cases.map(post => entry("/caso-estudio/" + normalizeName(post.name), post.image)),
    ...blogPosts.map(post => {
      const path = "/hacks/" + normalizeName(post.name);
      return entry(path, path + "/portada.jpg", post.updatedAt);
    }),
  ];
}
