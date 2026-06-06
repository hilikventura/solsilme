import type { Config } from "@netlify/functions";
import { getStore } from "@netlify/blobs";
import { db } from "../../db/index.js";
import { images } from "../../db/schema.js";
import { asc } from "drizzle-orm";

export default async (req: Request) => {
  const store = getStore("slime-images");

  if (req.method === "GET") {
    const allImages = await db
      .select({
        id: images.id,
        name: images.name,
        title: images.title,
        price: images.price,
        createdAt: images.createdAt,
      })
      .from(images)
      .orderBy(asc(images.createdAt));

    return Response.json({ images: allImages });
  }

  if (req.method === "POST") {
    let formData: FormData;
    try {
      formData = await req.formData();
    } catch {
      return Response.json({ error: "Invalid form data" }, { status: 400 });
    }

    const file = formData.get("image") as File | null;
    if (!file || typeof file === "string") {
      return Response.json({ error: "No image provided" }, { status: 400 });
    }

    const id = crypto.randomUUID();
    const blobKey = `images/${id}`;
    const contentType = file.type || "image/jpeg";

    const arrayBuffer = await file.arrayBuffer();
    await store.set(blobKey, arrayBuffer);

    const [inserted] = await db
      .insert(images)
      .values({ id, name: file.name, title: "", price: "", contentType, blobKey })
      .returning();

    return Response.json({ id: inserted.id, name: inserted.name }, { status: 201 });
  }

  if (req.method === "DELETE") {
    const allImages = await db
      .select({ id: images.id, blobKey: images.blobKey })
      .from(images);

    await Promise.all(allImages.map((img) => store.delete(img.blobKey)));
    await db.delete(images);

    return Response.json({ ok: true });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = {
  path: "/api/images",
};
