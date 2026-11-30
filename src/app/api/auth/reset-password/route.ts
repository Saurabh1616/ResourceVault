import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

const resetSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  token: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = resetSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0]?.message || "Invalid input" }, { status: 400 });
    }

    const { email, password, token } = result.data;

    // Verify token structure
    try {
      const decoded = Buffer.from(token, "base64url").toString("utf-8");
      const [userId, expiresAtStr] = decoded.split(":");
      const expiresAt = parseInt(expiresAtStr, 10);
      if (Date.now() > expiresAt) {
        return NextResponse.json({ error: "Reset link has expired. Please request a new one." }, { status: 400 });
      }

      const user = await db.profile.findUnique({
        where: { id: userId },
      });

      if (!user || user.email.toLowerCase() !== email.toLowerCase()) {
        return NextResponse.json({ error: "Invalid reset token or email mismatch" }, { status: 400 });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      await db.profile.update({
        where: { id: user.id },
        data: { passwordHash },
      });

      return NextResponse.json({ success: true, message: "Password updated successfully. You can now sign in." });
    } catch {
      return NextResponse.json({ error: "Malformed or invalid reset token" }, { status: 400 });
    }
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json({ error: "Failed to reset password" }, { status: 500 });
  }
}
