import { socialCover } from "@/lib/socialCover";
import { blogPosts } from "@/utils/portafolio/caseStudy";
import { normalizeName } from "@/utils/normalizeName";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return blogPosts.map(post => ({ name: normalizeName(post.name) }));
}

export async function GET(_request, { params }) {
  const { name } = await params;
  return socialCover(blogPosts.find(post => normalizeName(post.name) === name)?.image);
}
