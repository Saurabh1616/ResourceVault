import { NextResponse } from "next/server";
import { requireAdminOrMod } from "@/lib/auth";
import { db } from "@/lib/db";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const adminUser = await requireAdminOrMod();
    if (!adminUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { id: resourceId } = await params;
    const body = await req.json();

    const allowedFields = [
      "isFeatured",
      "isTrending",
      "isEditorsPick",
      "verificationStatus",
      "pricing",
      "status",
      "title",
      "shortDescription",
      "description",
      "url",
    ];

    const dataToUpdate: any = {};
    for (const key of allowedFields) {
      if (body[key] !== undefined) {
        dataToUpdate[key] = body[key];
      }
    }

    if (body.verificationStatus) {
      dataToUpdate.lastVerifiedAt = new Date();
      // Record verification log
      await db.verificationRecord.create({
        data: {
          resourceId,
          verifiedById: adminUser.id,
          method: "MANUAL_REVIEW",
          notes: body.verificationNotes || "Moderator updated verification badge status.",
          badgeAwarded: body.verificationStatus,
        },
      });
    }

    const updated = await db.resource.update({
      where: { id: resourceId },
      data: dataToUpdate,
    });

    await db.moderationLog.create({
      data: {
        moderatorId: adminUser.id,
        action: "EDIT_RESOURCE",
        targetType: "RESOURCE",
        targetId: resourceId,
        details: `Updated fields: ${Object.keys(dataToUpdate).join(", ")}`,
      },
    });

    return NextResponse.json({ resource: updated });
  } catch (error) {
    console.error("Update resource error:", error);
    return NextResponse.json({ error: "Failed to update resource" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const adminUser = await requireAdminOrMod();
    if (!adminUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { id: resourceId } = await params;

    const resource = await db.resource.findUnique({
      where: { id: resourceId },
    });

    if (!resource) {
      return NextResponse.json({ error: "Resource not found" }, { status: 404 });
    }

    await db.resource.delete({
      where: { id: resourceId },
    });

    await db.moderationLog.create({
      data: {
        moderatorId: adminUser.id,
        action: "DELETE_RESOURCE",
        targetType: "RESOURCE",
        targetId: resourceId,
        details: `Deleted resource "${resource.title}".`,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete resource error:", error);
    return NextResponse.json({ error: "Failed to delete resource" }, { status: 500 });
  }
}
