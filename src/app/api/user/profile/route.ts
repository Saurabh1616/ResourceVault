import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function PATCH(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, bio, githubUrl, twitterUrl, websiteUrl } = await req.json();

    const updated = await db.profile.update({
      where: { id: session.id },
      data: {
        ...(name ? { name: name.trim() } : {}),
        bio: bio !== undefined ? bio.trim() : undefined,
        githubUrl: githubUrl !== undefined ? githubUrl.trim() : undefined,
        twitterUrl: twitterUrl !== undefined ? twitterUrl.trim() : undefined,
        websiteUrl: websiteUrl !== undefined ? websiteUrl.trim() : undefined,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
