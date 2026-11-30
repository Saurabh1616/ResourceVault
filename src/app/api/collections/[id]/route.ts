import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: collectionId } = await params;

    const collection = await db.collection.findUnique({
      where: { id: collectionId },
    });

    if (!collection || collection.userId !== session.id) {
      return NextResponse.json({ error: "Collection not found or access denied" }, { status: 403 });
    }

    await db.collection.delete({
      where: { id: collectionId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete collection error:", error);
    return NextResponse.json({ error: "Failed to delete collection" }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: collectionId } = await params;
    const { name, description, isPublic } = await req.json();

    const collection = await db.collection.findUnique({
      where: { id: collectionId },
    });

    if (!collection || collection.userId !== session.id) {
      return NextResponse.json({ error: "Collection not found or access denied" }, { status: 403 });
    }

    const updated = await db.collection.update({
      where: { id: collectionId },
      data: {
        ...(name ? { name: name.trim() } : {}),
        description: description !== undefined ? description.trim() : undefined,
        isPublic: isPublic !== undefined ? isPublic : undefined,
      },
    });

    return NextResponse.json({ collection: updated });
  } catch (error) {
    console.error("Update collection error:", error);
    return NextResponse.json({ error: "Failed to update collection" }, { status: 500 });
  }
}
