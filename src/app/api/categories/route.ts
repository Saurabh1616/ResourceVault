import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const categories = await db.category.findMany({
      orderBy: { displayOrder: "asc" },
      include: {
        subcategories: {
          select: { id: true, name: true, slug: true },
        },
      },
    });

    return NextResponse.json({ categories });
  } catch (error) {
    console.error("GET categories error:", error);
    return NextResponse.json({ categories: [] });
  }
}
