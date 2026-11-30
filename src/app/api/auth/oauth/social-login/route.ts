import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { setSession } from "@/lib/auth";

const socialLoginSchema = z.object({
  provider: z.enum(["google", "github"]),
  email: z.string().email(),
  name: z.string().min(2),
  avatarUrl: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = socialLoginSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid social login payload" }, { status: 400 });
    }

    const { provider, email, name, avatarUrl } = result.data;
    const cleanEmail = email.toLowerCase().trim();

    // Check if user already exists
    let user = await db.profile.findUnique({
      where: { email: cleanEmail },
    });

    if (!user) {
      // Generate clean username from email or name
      const baseUser = (cleanEmail.split("@")[0] || name).toLowerCase().replace(/[^a-z0-9_]/g, "");
      let username = baseUser;
      let counter = 1;
      while (await db.profile.findUnique({ where: { username } })) {
        username = `${baseUser}${counter++}`;
      }

      user = await db.profile.create({
        data: {
          email: cleanEmail,
          name,
          username,
          avatarUrl: avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${username}`,
          role: "USER",
        },
      });
    }

    if (user.isSuspended) {
      return NextResponse.json({ error: "This account has been suspended" }, { status: 403 });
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
    console.error("Social login error:", error);
    return NextResponse.json({ error: "Social login failed" }, { status: 500 });
  }
}
