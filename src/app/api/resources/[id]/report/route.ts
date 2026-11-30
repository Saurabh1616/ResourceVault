import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

const reportSchema = z.object({
  reason: z.enum(["BROKEN_LINK", "MISLEADING_INFO", "PAID_NOT_FREE", "ABUSIVE_CONTENT", "OTHER"]),
  details: z.string().min(5, "Please provide more details (minimum 5 characters)"),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    const { id: resourceId } = await params;
    const body = await req.json();

    const result = reportSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0]?.message || "Invalid report input" }, { status: 400 });
    }

    const report = await db.report.create({
      data: {
        resourceId,
        userId: session?.id || null,
        reason: result.data.reason,
        details: result.data.details,
        status: "OPEN",
      },
    });

    return NextResponse.json({ success: true, reportId: report.id });
  } catch (error) {
    console.error("Report submit error:", error);
    return NextResponse.json({ error: "Failed to submit report" }, { status: 500 });
  }
}
