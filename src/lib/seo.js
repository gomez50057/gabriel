import { AUTHOR_NAME, SITE_NAME, SITE_URL } from "@/config/site";

export const absolute = path => new URL(path, SITE_URL).href;

export function pageMetadata(path, title, description, cover = "/img/social/gabriel-gomez-open-graph.png") {
  const url = absolute(path);
  const image = { url: absolute(cover), alt: title };
  return {
    title, description,
    alternates: { canonical: url },
    openGraph: {
      type: "website", locale: "es_MX", siteName: SITE_NAME, url, title, description,
      images: [{ ...image, secureUrl: image.url, width: 1200, height: 630,
        type: cover.endsWith(".jpg") ? "image/jpeg" : "image/png" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export function structuredPage(metadata, type, fields = {}) {
  const { title, description, alternates, openGraph } = metadata;
  return {
    "@context": "https://schema.org",
    "@type": type,
    name: title, description, url: alternates.canonical,
    image: openGraph.images[0].url,
    inLanguage: "es-MX",
    author: { "@type": "Person", name: AUTHOR_NAME, url: SITE_URL },
    ...fields,
  };
}
