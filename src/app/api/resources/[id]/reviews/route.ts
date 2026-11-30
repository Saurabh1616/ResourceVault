import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().optional(),
  reviewText: z.string().min(10, "Review must be at least 10 characters"),
  pros: z.string().optional(),
  cons: z.string().optional(),
  useCase: z.string().optional(),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Please log in to write a review" }, { status: 401 });
    }

    const { id: resourceId } = await params;
    const body = await req.json();
    const result = reviewSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0]?.message || "Invalid review data" }, { status: 400 });
    }

    const { rating, title, reviewText, pros, cons, useCase } = result.data;

    // Create or update review (one per user per resource)
    const review = await db.review.upsert({
      where: {
        resourceId_userId: {
          resourceId,
          userId: session.id,
        },
      },
      update: {
        rating,
        title,
        reviewText,
        pros,
        cons,
        useCase,
        status: "ACTIVE",
      },
      create: {
        resourceId,
        userId: session.id,
        rating,
        title,
        reviewText,
        pros,
        cons,
        useCase,
        status: "ACTIVE",
      },
    });

    // Recalculate average rating and total reviews using real DB aggregation
    const agg = await db.review.aggregate({
      where: { resourceId, status: "ACTIVE" },
      _avg: { rating: true },
      _count: { rating: true },
    });

    const newAvg = Number((agg._avg.rating || 0).toFixed(2));
    const newCount = agg._count.rating || 0;

    await db.resource.update({
      where: { id: resourceId },
      data: {
        averageRating: newAvg,
        totalReviews: newCount,
      },
    });

    return NextResponse.json({ review, averageRating: newAvg, totalReviews: newCount });
  } catch (error) {
    console.error("Review submit error:", error);
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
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

    const { id: resourceId } = await params;

    const review = await db.review.findUnique({
      where: {
        resourceId_userId: {
          resourceId,
          userId: session.id,
        },
      },
    });

    if (!review) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }

    await db.review.delete({
      where: { id: review.id },
    });

    // Recalculate stats
    const agg = await db.review.aggregate({
      where: { resourceId, status: "ACTIVE" },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await db.resource.update({
      where: { id: resourceId },
      data: {
        averageRating: Number((agg._avg.rating || 0).toFixed(2)),
        totalReviews: agg._count.rating || 0,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete review error:", error);
    return NextResponse.json({ error: "Failed to delete review" }, { status: 500 });
  }
}
