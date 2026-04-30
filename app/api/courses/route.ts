import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Course } from "@/models/Course";
import { getSession } from "@/lib/auth";
import { courseSchema } from "@/lib/validations/course";

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();

  const filter =
    session.role === "instructor" ? { instructorId: session.userId } : {};
  const courses = await Course.find(filter)
    .populate("instructorId", "name email avatar")
    .sort({ createdAt: -1 });

  return NextResponse.json({ courses });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || !["instructor", "admin"].includes(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = courseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  await connectDB();

  let slug = slugify(parsed.data.title);
  const existing = await Course.findOne({ slug });
  if (existing) slug = `${slug}-${Date.now()}`;

  const course = await Course.create({
    ...parsed.data,
    slug,
    instructorId: session.userId,
  });

  return NextResponse.json({ course }, { status: 201 });
}
