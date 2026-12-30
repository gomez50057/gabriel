import { notFound } from "next/navigation";
import Portfolio from "@/components/portafolio/Portfolio";
import JsonLd from "@/shared/JsonLd";
import { pageMetadata, structuredPage } from "@/lib/seo";
import { defaultItems } from "@/utils/portafolio/portfolioBoardData";

export function generateStaticParams() {
  return defaultItems.map(({ slug }) => ({ slug }));
}

function project(slug) {
  const item = defaultItems.find(entry => entry.slug === slug);
  if (!item) notFound();
  return item;
}

function projectMetadata(item) {
  const path = "/portafolio/" + item.slug;
  return pageMetadata(path, item.title + " | " + item.group, item.description + " " + item.result, path + "/portada.jpg");
}

export async function generateMetadata({ params }) {
  return projectMetadata(project((await params).slug));
}

export default async function ProjectPage({ params }) {
  const item = project((await params).slug);
  return (
    <>
      <JsonLd data={structuredPage(projectMetadata(item), "CreativeWork", {
        name: item.title, genre: item.group, keywords: item.tools,
      })} />
      <Portfolio projectId={item.id} />
    </>
  );
}
