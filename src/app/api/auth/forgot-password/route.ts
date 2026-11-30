import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { db } from "@/lib/db";

const forgotSchema = z.object({
  email: z.string().email(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = forgotSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
    }

    const { email } = result.data;
    const user = await db.profile.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user) {
      // Don't disclose user non-existence for security
      return NextResponse.json({ success: true, message: "If an account exists with this email, password reset instructions have been generated." });
    }

    // In a production setup with Resend or SendGrid, send email with resetToken.
    // For seamless testing, return a demo reset token that can be clicked directly!
    const resetToken = Buffer.from(`${user.id}:${Date.now() + 3600000}`).toString("base64url");

    return NextResponse.json({
      success: true,
      message: "Password reset link generated successfully.",
      resetUrl: `/reset-password?token=${resetToken}&email=${encodeURIComponent(user.email)}`,
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 });
  }
}
