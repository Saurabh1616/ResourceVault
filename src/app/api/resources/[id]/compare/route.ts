import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const resource = await db.resource.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: {
        category: { select: { name: true } },
        subcategory: { select: { name: true } },
      },
    });

    if (!resource) {
      return NextResponse.json({ error: "Resource not found" }, { status: 404 });
    }

    return NextResponse.json({ resource });
  } catch (error) {
    console.error("Compare fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch resource" }, { status: 500 });
  }
}
