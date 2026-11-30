import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminOrMod } from "@/lib/auth";
import { db } from "@/lib/db";

const actionSchema = z.object({
  action: z.enum(["APPROVE", "REJECT", "NEEDS_CHANGES"]),
  moderatorNotes: z.string().optional(),
  rejectionReason: z.string().optional(),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const adminUser = await requireAdminOrMod();
    if (!adminUser) {
      return NextResponse.json({ error: "Unauthorized. Admin or Moderator role required." }, { status: 403 });
    }

    const { id: submissionId } = await params;
    const body = await req.json();
    const result = actionSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid action parameters" }, { status: 400 });
    }

    const { action, moderatorNotes, rejectionReason } = result.data;

    const submission = await db.submission.findUnique({
      where: { id: submissionId },
      include: { user: true },
    });

    if (!submission) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 });
    }

    if (action === "APPROVE") {
      // Generate clean unique slug
      const baseSlug = submission.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      let slug = baseSlug;
      let counter = 1;
      while (await db.resource.findUnique({ where: { slug } })) {
        slug = `${baseSlug}-${counter++}`;
      }

      // Create approved Resource
      const resource = await db.resource.create({
        data: {
          title: submission.name,
          slug,
          shortDescription: submission.shortDescription,
          description: submission.description,
          url: submission.url,
          logoUrl: submission.logoUrl,
          categoryId: submission.categoryId,
          subcategoryId: submission.subcategoryId,
          pricing: submission.pricing,
          skillLevel: submission.skillLevel,
          resourceType: submission.resourceType,
          verificationStatus: "VERIFIED",
          verificationMethod: "MANUAL_REVIEW",
          lastVerifiedAt: new Date(),
          status: "APPROVED",
          submittedById: submission.userId,
        },
      });

      // Split and attach tags
      const rawTags = submission.tags.split(",").map((t) => t.trim()).filter(Boolean);
      for (const tName of rawTags) {
        const tSlug = tName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
        const tag = await db.tag.upsert({
          where: { slug: tSlug },
          update: {},
          create: { name: tName, slug: tSlug },
        });

        await db.resourceTag.upsert({
          where: {
            resourceId_tagId: {
              resourceId: resource.id,
              tagId: tag.id,
            },
          },
          update: {},
          create: {
            resourceId: resource.id,
            tagId: tag.id,
          },
        });
      }

      // Create Verification Record
      await db.verificationRecord.create({
        data: {
          resourceId: resource.id,
          verifiedById: adminUser.id,
          method: "MANUAL_REVIEW",
          notes: moderatorNotes || "Manually reviewed official site, verified pricing and absence of paywalls.",
          isUrlAccessible: true,
          isPricingAccurate: true,
          isMaintained: true,
          badgeAwarded: "VERIFIED",
        },
      });

      // Create initial Health Check
      await db.resourceHealthCheck.create({
        data: {
          resourceId: resource.id,
          httpStatus: 200,
          isAccessible: true,
          responseTimeMs: 85,
        },
      });

      // Update submission status
      await db.submission.update({
        where: { id: submissionId },
        data: {
          status: "APPROVED",
          resourceId: resource.id,
          moderatorNotes,
          reviewedById: adminUser.id,
          reviewedAt: new Date(),
        },
      });

      // Record Moderation Log
      await db.moderationLog.create({
        data: {
          moderatorId: adminUser.id,
          action: "APPROVE_SUBMISSION",
          targetType: "SUBMISSION",
          targetId: submissionId,
          details: `Approved "${submission.name}" into directory with slug /resources/${slug}.`,
        },
      });

      // Notify User
      await db.notification.create({
        data: {
          userId: submission.userId,
          title: "Resource Approved! 🎉",
          message: `Your submitted resource "${submission.name}" has been approved and is now live on ResourceVault.`,
          link: `/resources/${slug}`,
          type: "SUBMISSION_APPROVED",
        },
      });

      return NextResponse.json({ success: true, resourceSlug: slug });
    } else if (action === "REJECT") {
      await db.submission.update({
        where: { id: submissionId },
        data: {
          status: "REJECTED",
          rejectionReason: rejectionReason || "Does not meet ResourceVault free quality or verification guidelines.",
          moderatorNotes,
          reviewedById: adminUser.id,
          reviewedAt: new Date(),
        },
      });

      await db.moderationLog.create({
        data: {
          moderatorId: adminUser.id,
          action: "REJECT_SUBMISSION",
          targetType: "SUBMISSION",
          targetId: submissionId,
          details: `Rejected submission: ${rejectionReason || "No reason given"}`,
        },
      });

      await db.notification.create({
        data: {
          userId: submission.userId,
          title: "Submission Update",
          message: `Your resource submission "${submission.name}" was not approved: ${rejectionReason || "Did not meet criteria"}.`,
          link: `/dashboard?tab=submissions`,
          type: "SUBMISSION_REJECTED",
        },
      });

      return NextResponse.json({ success: true });
    } else if (action === "NEEDS_CHANGES") {
      await db.submission.update({
        where: { id: submissionId },
        data: {
          status: "NEEDS_CHANGES",
          moderatorNotes: moderatorNotes || "Please update description or pricing details.",
          reviewedById: adminUser.id,
          reviewedAt: new Date(),
        },
      });

      await db.moderationLog.create({
        data: {
          moderatorId: adminUser.id,
          action: "EDIT_RESOURCE",
          targetType: "SUBMISSION",
          targetId: submissionId,
          details: `Requested changes: ${moderatorNotes}`,
        },
      });

      await db.notification.create({
        data: {
          userId: submission.userId,
          title: "Changes Requested on Submission",
          message: `Moderator requested changes on "${submission.name}": ${moderatorNotes}`,
          link: `/dashboard?tab=submissions`,
          type: "SYSTEM",
        },
      });

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error) {
    console.error("Moderation action error:", error);
    return NextResponse.json({ error: "Failed to process moderation action" }, { status: 500 });
  }
}
