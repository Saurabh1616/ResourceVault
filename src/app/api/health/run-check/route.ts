import { NextResponse } from "next/server";
import { requireAdminOrMod } from "@/lib/auth";
import { db } from "@/lib/db";
import { pingResource } from "@/lib/healthChecker";

export async function POST() {
  try {
    const adminUser = await requireAdminOrMod();
    if (!adminUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const resources = await db.resource.findMany({
      where: { status: "APPROVED" },
      take: 10, // Check batch of 10
      select: { id: true, title: true, url: true },
    });

    const results = [];
    for (const res of resources) {
      const ping = await pingResource(res.url);

      const check = await db.resourceHealthCheck.create({
        data: {
          resourceId: res.id,
          httpStatus: ping.httpStatus || null,
          isAccessible: ping.isAccessible,
          responseTimeMs: ping.responseTimeMs || null,
          redirectUrl: ping.redirectUrl || null,
          errorMessage: ping.errorMessage || null,
        },
      });

      // If failed, we can optionally flag resource verificationStatus
      if (!ping.isAccessible) {
        await db.resource.update({
          where: { id: res.id },
          data: { verificationStatus: "REPORTED_ISSUE" },
        });
      }

      results.push({
        title: res.title,
        status: ping.httpStatus,
        accessible: ping.isAccessible,
        latency: ping.responseTimeMs,
      });
    }

    await db.moderationLog.create({
      data: {
        moderatorId: adminUser.id,
        action: "EDIT_RESOURCE",
        targetType: "RESOURCE",
        targetId: "HEALTH_CHECK_BATCH",
        details: `Ran automated link health check on ${results.length} resources.`,
      },
    });

    return NextResponse.json({ success: true, count: results.length, results });
  } catch (error) {
    console.error("Health check runner error:", error);
    return NextResponse.json({ error: "Failed to run health check" }, { status: 500 });
  }
}
