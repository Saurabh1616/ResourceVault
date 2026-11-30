import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { detectDuplicate } from "@/lib/duplicateDetector";

const submissionSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  url: z.string().url("Please provide a valid website URL"),
  shortDescription: z.string().min(10, "Short description must be at least 10 characters"),
  description: z.string().min(20, "Detailed description must be at least 20 characters"),
  categoryId: z.string().min(1, "Please select a category"),
  subcategoryId: z.string().optional().nullable(),
  tags: z.string().min(2, "Please provide at least one tag"),
  pricing: z.enum(["FREE", "FREEMIUM", "FREE_TRIAL", "PAID"]),
  skillLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "ALL_LEVELS"]),
  resourceType: z.enum(["COURSE", "SOFTWARE", "API", "TEMPLATE", "DATASET", "TOOL", "DOCUMENTATION", "EBOOK"]),
  logoUrl: z.string().optional().nullable(),
  whyUseThis: z.string().min(10, "Explain why the community should use this resource"),
  supportingDoc: z.string().optional().nullable(),
});

function isSafeUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    // Block private network ranges & SSRF targets
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "0.0.0.0" ||
      host === "::1" ||
      host.startsWith("192.168.") ||
      host.startsWith("10.") ||
      host.startsWith("172.16.") ||
      host.startsWith("169.254.")
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Please log in to submit a resource" }, { status: 401 });
    }

    const body = await req.json();
    const result = submissionSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0]?.message || "Invalid submission data" }, { status: 400 });
    }

    const data = result.data;

    // Security check against SSRF
    if (!isSafeUrl(data.url)) {
      return NextResponse.json({ error: "Invalid or restricted URL host provided" }, { status: 400 });
    }

    // Check duplicate
    const duplicate = await detectDuplicate(data.name, data.url);
    if (duplicate.isDuplicate && duplicate.type === "EXACT_URL") {
      return NextResponse.json(
        { error: `This exact resource URL is already registered as "${duplicate.matchedTitle}".` },
        { status: 409 }
      );
    }

    // Create submission record
    const submission = await db.submission.create({
      data: {
        userId: session.id,
        name: data.name,
        url: data.url,
        shortDescription: data.shortDescription,
        description: data.description,
        categoryId: data.categoryId,
        subcategoryId: data.subcategoryId || null,
        tags: data.tags,
        pricing: data.pricing,
        skillLevel: data.skillLevel,
        resourceType: data.resourceType,
        logoUrl: data.logoUrl || null,
        whyUseThis: data.whyUseThis,
        supportingDoc: data.supportingDoc || null,
        status: "PENDING",
      },
    });

    // Create user notification
    await db.notification.create({
      data: {
        userId: session.id,
        title: "Submission Received",
        message: `Your resource submission "${data.name}" has entered the moderation queue.`,
        link: "/dashboard?tab=submissions",
        type: "SYSTEM",
      },
    });

    return NextResponse.json({ success: true, submissionId: submission.id }, { status: 201 });
  } catch (error) {
    console.error("Submission error:", error);
    return NextResponse.json({ error: "Failed to submit resource" }, { status: 500 });
  }
}
