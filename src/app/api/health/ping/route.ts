import { NextResponse } from "next/server";
import { pingResource } from "@/lib/healthChecker";

export async function POST(req: Request) {
  try {
    const { url } = await req.json();
    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    const result = await pingResource(url);
    return NextResponse.json({
      status: result.httpStatus,
      accessible: result.isAccessible,
      time: result.responseTimeMs,
      error: result.errorMessage,
    });
  } catch (error) {
    console.error("Ping error:", error);
    return NextResponse.json({ accessible: false, status: 500 }, { status: 500 });
  }
}
