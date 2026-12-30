import { socialCover } from "@/lib/socialCover";
import { defaultItems } from "@/utils/portafolio/portfolioBoardData";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return defaultItems.map(({ slug }) => ({ slug }));
}

export async function GET(_request, { params }) {
  const { slug } = await params;
  return socialCover(defaultItems.find(item => item.slug === slug)?.src);
}
