import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { setSession } from "@/lib/auth";

const quickLoginSchema = z.object({
  role: z.enum(["ADMIN", "MODERATOR", "USER"]),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = quickLoginSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid role selected" }, { status: 400 });
    }

    const { role } = result.data;
    const targetEmail =
      role === "ADMIN"
        ? "admin@resourcevault.io"
        : role === "MODERATOR"
        ? "moderator@resourcevault.io"
        : "demo@resourcevault.io";

    const user = await db.profile.findUnique({
      where: { email: targetEmail },
    });

    if (!user) {
      return NextResponse.json({ error: "Demo user not found in database" }, { status: 404 });
    }

    const sessionUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      username: user.username,
      role: user.role as "USER" | "MODERATOR" | "ADMIN",
      avatarUrl: user.avatarUrl,
    };

    await setSession(sessionUser);

    return NextResponse.json({ user: sessionUser, success: true });
  } catch (error) {
    console.error("Quick login error:", error);
    return NextResponse.json({ error: "Quick login failed" }, { status: 500 });
  }
}
