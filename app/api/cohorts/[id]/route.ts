import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Cohort } from "@/models/Cohort";
import { getSession } from "@/lib/auth";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const { id } = await params;
  const cohort = await Cohort.findById(id)
    .populate("courseId", "title slug thumbnail modules")
    .populate("instructorId", "name email avatar")
    .populate("learners", "name email avatar");

  if (!cohort) return NextResponse.json({ error: "Cohort not found" }, { status: 404 });

  const isInstructor = cohort.instructorId._id.toString() === session.userId;
  const isLearner = cohort.learners.some((l: { _id: { toString: () => string } }) => l._id.toString() === session.userId);
  const isAdmin = session.role === "admin";

  if (!isInstructor && !isLearner && !isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ cohort });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || !["instructor", "admin"].includes(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  const { id } = await params;
  const cohort = await Cohort.findById(id);
  if (!cohort) return NextResponse.json({ error: "Cohort not found" }, { status: 404 });

  if (session.role !== "admin" && cohort.instructorId.toString() !== session.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const updated = await Cohort.findByIdAndUpdate(id, body, { new: true });
  return NextResponse.json({ cohort: updated });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  const { id } = await params;
  await Cohort.findByIdAndDelete(id);
  return NextResponse.json({ message: "Cohort deleted" });
}
