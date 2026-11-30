import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

const collectionCreateSchema = z.object({
  name: z.string().min(2, "Collection name must be at least 2 characters"),
  description: z.string().optional(),
  isPublic: z.boolean().default(true),
});

export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const checkResourceId = searchParams.get("resourceId");

    const collections = await db.collection.findMany({
      where: { userId: session.id },
      orderBy: { updatedAt: "desc" },
      include: {
        _count: { select: { resources: true } },
        resources: checkResourceId
          ? {
              where: { resourceId: checkResourceId },
              select: { id: true },
            }
          : false,
      },
    });

    const formatted = collections.map((col: any) => ({
      id: col.id,
      name: col.name,
      slug: col.slug,
      description: col.description,
      isPublic: col.isPublic,
      count: col._count.resources,
      containsResource: checkResourceId ? col.resources && col.resources.length > 0 : false,
    }));

    return NextResponse.json({ collections: formatted });
  } catch (error) {
    console.error("GET collections error:", error);
    return NextResponse.json({ error: "Failed to fetch collections" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = collectionCreateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0]?.message || "Invalid input" }, { status: 400 });
    }

    const { name, description, isPublic } = result.data;
    const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const slug = `${baseSlug}-${Math.random().toString(36).substring(2, 6)}`;

    const collection = await db.collection.create({
      data: {
        userId: session.id,
        name,
        slug,
        description,
        isPublic,
      },
    });

    return NextResponse.json({ collection }, { status: 201 });
  } catch (error) {
    console.error("POST collection error:", error);
    return NextResponse.json({ error: "Failed to create collection" }, { status: 500 });
  }
}
