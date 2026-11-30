import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: resourceId } = await params;

    const existing = await db.bookmark.findUnique({
      where: {
        userId_resourceId: {
          userId: session.id,
          resourceId,
        },
      },
    });

    if (existing) {
      // Remove bookmark
      await db.$transaction([
        db.bookmark.delete({
          where: { id: existing.id },
        }),
        db.resource.update({
          where: { id: resourceId },
          data: { bookmarkCount: { decrement: 1 } },
        }),
      ]);
      return NextResponse.json({ bookmarked: false });
    } else {
      // Add bookmark
      await db.$transaction([
        db.bookmark.create({
          data: {
            userId: session.id,
            resourceId,
          },
        }),
        db.resource.update({
          where: { id: resourceId },
          data: { bookmarkCount: { increment: 1 } },
        }),
      ]);
      return NextResponse.json({ bookmarked: true });
    }
  } catch (error) {
    console.error("Bookmark toggle error:", error);
    return NextResponse.json({ error: "Failed to toggle bookmark" }, { status: 500 });
  }
}
