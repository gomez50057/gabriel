import path from "node:path";
import sharp from "sharp";
import { coverHeight, coverWidth, findPost, postParams } from "@/utils/blog/postRoutes";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = postParams;

export async function GET(_request, { params }) {
  const { name } = await params;
  const post = findPost(name);
  if (!post?.image) return new Response(null, { status: 404 });

  const image = await sharp(path.join(process.cwd(), "public", post.image))
    .resize(coverWidth, coverHeight, { fit: "contain", background: "#ffffff" })
    .flatten({ background: "#ffffff" })
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();

  return new Response(image, {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600" },
  });
}
