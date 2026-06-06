import type { Config, Context } from "@netlify/functions";
import { getStore } from "@netlify/blobs";
import { db } from "../../db/index.js";
import { images } from "../../db/schema.js";
import { eq } from "drizzle-orm";

export default async (req: Request, context: Context) => {
  const { id } = context.params;
  const store = getStore("slime-images");

  if (req.method === "PUT") {
    let body: { title?: string; price?: string };
    try {
      body = await req.json();
    } catch {
      return Response.json({ error: "Invalid JSON" }, { status: 400 });
    }

    await db
      .update(images)
      .set({ title: body.title ?? "", price: body.price ?? "" })
      .where(eq(images.id, id));

    return Response.json({ ok: true });
  }

  if (req.method === "DELETE") {
    const [img] = await db
      .select({ blobKey: images.blobKey })
      .from(images)
      .where(eq(images.id, id));

    if (img) {
      await store.delete(img.blobKey);
      await db.delete(images).where(eq(images.id, id));
    }

    return Response.json({ ok: true });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = {
  path: "/api/images/:id",
};
