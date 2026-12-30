import { socialCover } from "@/lib/socialCover";
import { findPost, postParams } from "@/utils/blog/postRoutes";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = postParams;

export async function GET(_request, { params }) {
  const { name } = await params;
  return socialCover(findPost(name)?.image);
}
