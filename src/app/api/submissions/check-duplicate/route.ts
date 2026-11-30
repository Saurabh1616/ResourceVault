import { NextResponse } from "next/server";
import { detectDuplicate } from "@/lib/duplicateDetector";

export async function POST(req: Request) {
  try {
    const { name, url } = await req.json();
    if (!url && !name) {
      return NextResponse.json({ isDuplicate: false });
    }

    const check = await detectDuplicate(name || "", url || "");
    return NextResponse.json(check);
  } catch (error) {
    console.error("Duplicate check error:", error);
    return NextResponse.json({ isDuplicate: false });
  }
}
