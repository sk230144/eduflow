import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Submission } from "@/models/Submission";
import { getSession } from "@/lib/auth";

// Poll for AI feedback — returns it once generated
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const { id } = await params;
  const sub = await Submission.findById(id).select("aiFeedback status").lean();
  if (!sub) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ aiFeedback: sub.aiFeedback ?? null });
}
