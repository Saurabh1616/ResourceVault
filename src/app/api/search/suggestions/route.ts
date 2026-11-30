import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q")?.trim() || "";

    if (query.length < 2) {
      return NextResponse.json({ suggestions: [] });
    }

    const suggestions = await db.resource.findMany({
      where: {
        status: "APPROVED",
        OR: [
          { title: { contains: query } },
          { shortDescription: { contains: query } },
        ],
      },
      select: {
        id: true,
        title: true,
        slug: true,
        pricing: true,
        category: {
          select: { name: true },
        },
      },
      take: 6,
    });

    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error("Suggestions error:", error);
    return NextResponse.json({ suggestions: [] });
  }
}
