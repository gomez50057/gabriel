import path from "node:path";
import sharp from "sharp";

export async function socialCover(src) {
  if (!src) return new Response(null, { status: 404 });
  const image = await sharp(path.join(process.cwd(), "public", src))
    .resize(1200, 630, { fit: "contain", background: "#ffffff" })
    .flatten({ background: "#ffffff" })
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();

  return new Response(image, {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600" },
  });
}
