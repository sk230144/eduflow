import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Cohort } from "@/models/Cohort";
import { getSession } from "@/lib/auth";

// Learner self-enrolls into the first active/upcoming cohort for a course
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "learner") {
    return NextResponse.json({ error: "Only learners can enroll" }, { status: 403 });
  }

  const { courseId } = await req.json();
  if (!courseId) return NextResponse.json({ error: "courseId required" }, { status: 400 });

  await connectDB();

  // Find an open cohort for this course
  const cohort = await Cohort.findOne({
    courseId,
    status: { $in: ["upcoming", "active"] },
    learners: { $ne: session.userId },
  });

  if (!cohort) {
    return NextResponse.json({ error: "No open cohort available for this course" }, { status: 404 });
  }

  cohort.learners.push(session.userId as unknown as import("mongoose").Types.ObjectId);
  await cohort.save();

  return NextResponse.json({ cohort: { _id: cohort._id, name: cohort.name } });
}
