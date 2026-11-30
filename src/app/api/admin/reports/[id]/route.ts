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

    const { id: reportId } = await params;
    const { status, adminNotes, markResourceReported } = await req.json();

    const report = await db.report.update({
      where: { id: reportId },
      data: {
        status,
        adminNotes,
        resolvedById: adminUser.id,
        resolvedAt: new Date(),
      },
    });

    if (markResourceReported) {
      await db.resource.update({
        where: { id: report.resourceId },
        data: { verificationStatus: "REPORTED_ISSUE" },
      });
    }

    await db.moderationLog.create({
      data: {
        moderatorId: adminUser.id,
        action: "RESOLVE_REPORT",
        targetType: "REPORT",
        targetId: reportId,
        details: `Report status updated to ${status}. Notes: ${adminNotes || "None"}`,
      },
    });

    return NextResponse.json({ report });
  } catch (error) {
    console.error("Report action error:", error);
    return NextResponse.json({ error: "Failed to update report" }, { status: 500 });
  }
}
