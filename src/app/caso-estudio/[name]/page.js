import { notFound } from "next/navigation";
import FullPost from "@/shared/blogStructure/FullPost";
import Footer from "@/shared/Footer";
import JsonLd from "@/shared/JsonLd";
import { blogPosts } from "@/utils/portafolio/caseStudy";
import { normalizeName } from "@/utils/normalizeName";
import { pageMetadata, structuredPage } from "@/lib/seo";

export function generateStaticParams() {
  return blogPosts.map(post => ({ name: normalizeName(post.name) }));
}

function getCase(name) {
  const post = blogPosts.find(entry => normalizeName(entry.name) === name);
  if (!post) notFound();
  const path = "/caso-estudio/" + name;
  const text = post.description.find(block => block.type === "p" && block.text)?.text || post.name;
  const summary = text.replaceAll("*", "").replace(/\s+/g, " ").trim();
  const description = summary.length > 175 ? summary.slice(0, 172).replace(/\s+\S*$/, "") + "..." : summary;
  const metadata = pageMetadata(path, post.name, description, path + "/portada.jpg");
  metadata.openGraph.type = "article";
  return { post, metadata };
}

export async function generateMetadata({ params }) {
  return getCase((await params).name).metadata;
}

export default async function PostPage({ params }) {
  const { post, metadata } = getCase((await params).name);
  return (
    <>
      <JsonLd data={structuredPage(metadata, "Article", { headline: post.name, articleSection: post.category })} />
      <FullPost post={post} featuredPosts={blogPosts} />
      <Footer />
    </>
  );
}
