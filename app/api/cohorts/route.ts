import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Cohort } from "@/models/Cohort";
import { getSession } from "@/lib/auth";
import { cohortSchema } from "@/lib/validations/cohort";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();

  const filter =
    session.role === "instructor" ? { instructorId: session.userId } :
    session.role === "learner" ? { learners: session.userId } : {};

  const cohorts = await Cohort.find(filter)
    .populate("courseId", "title slug thumbnail")
    .populate("instructorId", "name email")
    .sort({ createdAt: -1 });

  return NextResponse.json({ cohorts });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || !["instructor", "admin"].includes(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = cohortSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  await connectDB();

  const cohort = await Cohort.create({
    ...parsed.data,
    instructorId: session.userId,
    learners: [],
  });

  return NextResponse.json({ cohort }, { status: 201 });
}
