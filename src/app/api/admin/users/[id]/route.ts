import { NextResponse } from "next/server";
import { requireAdminOrMod } from "@/lib/auth";
import { db } from "@/lib/db";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const adminUser = await requireAdminOrMod();
    if (!adminUser || adminUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized. Admin role required." }, { status: 403 });
    }

    const { id: targetUserId } = await params;
    const { role, isSuspended } = await req.json();

    // Prevent modifying own admin role or suspending self
    if (targetUserId === adminUser.id && (isSuspended === true || role !== "ADMIN")) {
      return NextResponse.json({ error: "Cannot modify your own administrative privileges" }, { status: 400 });
    }

    const updated = await db.profile.update({
      where: { id: targetUserId },
      data: {
        ...(role ? { role } : {}),
        ...(isSuspended !== undefined ? { isSuspended } : {}),
      },
    });

    await db.moderationLog.create({
      data: {
        moderatorId: adminUser.id,
        action: isSuspended ? "SUSPEND_USER" : "EDIT_RESOURCE",
        targetType: "USER",
        targetId: targetUserId,
        details: `Updated user @${updated.username} (role: ${updated.role}, suspended: ${updated.isSuspended})`,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error("User management error:", error);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}
