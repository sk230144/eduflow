import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Cohort } from "@/models/Cohort";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || !["instructor", "admin"].includes(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  const { id } = await params;
  const { userId } = await req.json();

  const cohort = await Cohort.findById(id);
  if (!cohort) return NextResponse.json({ error: "Cohort not found" }, { status: 404 });

  if (cohort.learners.includes(userId)) {
    return NextResponse.json({ error: "Learner already enrolled" }, { status: 409 });
  }

  cohort.learners.push(userId);
  await cohort.save();

  return NextResponse.json({ message: "Learner added" });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || !["instructor", "admin"].includes(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  const { id } = await params;
  const { userId } = await req.json();

  const cohort = await Cohort.findByIdAndUpdate(
    id,
    { $pull: { learners: userId } },
    { new: true }
  );

  if (!cohort) return NextResponse.json({ error: "Cohort not found" }, { status: 404 });
  return NextResponse.json({ message: "Learner removed" });
}
