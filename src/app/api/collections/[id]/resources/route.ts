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

    const { id: collectionId } = await params;
    const { resourceId, note } = await req.json();

    if (!resourceId) {
      return NextResponse.json({ error: "resourceId is required" }, { status: 400 });
    }

    // Verify user owns collection
    const collection = await db.collection.findUnique({
      where: { id: collectionId },
    });

    if (!collection || collection.userId !== session.id) {
      return NextResponse.json({ error: "Collection not found or access denied" }, { status: 403 });
    }

    // Upsert into collection_resources
    await db.collectionResource.upsert({
      where: {
        collectionId_resourceId: {
          collectionId,
          resourceId,
        },
      },
      update: { note },
      create: {
        collectionId,
        resourceId,
        note,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Add resource to collection error:", error);
    return NextResponse.json({ error: "Failed to add to collection" }, { status: 500 });
  }
}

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
    const { resourceId } = await req.json();

    // Verify user owns collection
    const collection = await db.collection.findUnique({
      where: { id: collectionId },
    });

    if (!collection || collection.userId !== session.id) {
      return NextResponse.json({ error: "Collection not found or access denied" }, { status: 403 });
    }

    await db.collectionResource.deleteMany({
      where: {
        collectionId,
        resourceId,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Remove resource from collection error:", error);
    return NextResponse.json({ error: "Failed to remove from collection" }, { status: 500 });
  }
}
