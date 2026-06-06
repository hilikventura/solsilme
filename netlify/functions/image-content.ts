import type { Config, Context } from "@netlify/functions";
import { getStore } from "@netlify/blobs";
import { db } from "../../db/index.js";
import { images } from "../../db/schema.js";
import { eq } from "drizzle-orm";

export default async (req: Request, context: Context) => {
  const { id } = context.params;
  const store = getStore("slime-images");

  const [img] = await db
    .select({ blobKey: images.blobKey, contentType: images.contentType })
    .from(images)
    .where(eq(images.id, id));

  if (!img) {
    return new Response("Not found", { status: 404 });
  }

  const blob = await store.get(img.blobKey, { type: "blob" });

  if (!blob) {
    return new Response("Image data not found", { status: 404 });
  }

  return new Response(blob, {
    headers: {
      "Content-Type": img.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
};

export const config: Config = {
  path: "/api/images/:id/content",
};
