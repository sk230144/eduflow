import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Submission } from "@/models/Submission";
import { getSession } from "@/lib/auth";
import { submissionSchema } from "@/lib/validations/submission";
import { geminiFlash } from "@/lib/ai";
import { generateText } from "ai";
import { Course } from "@/models/Course";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const { searchParams } = new URL(req.url);
  const cohortId = searchParams.get("cohortId");

  let filter: Record<string, string> = {};
  if (session.role === "learner") {
    filter = { learnerId: session.userId };
  } else if (cohortId) {
    filter = { cohortId };
  }

  const submissions = await Submission.find(filter)
    .populate("learnerId", "name email avatar")
    .populate("courseId", "title slug")
    .populate("cohortId", "name")
    .sort({ submittedAt: -1 });

  return NextResponse.json({ submissions });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "learner") {
    return NextResponse.json({ error: "Only learners can submit" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = submissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  await connectDB();
  const { cohortId, courseId, lessonId, content } = parsed.data;

  // Get assignment prompt
  let assignmentPrompt = "Review this assignment submission.";
  try {
    const course = await Course.findById(courseId);
    if (course) {
      for (const mod of course.modules) {
        const lesson = mod.lessons.find(
          (l: { _id: { toString(): string }; assignment?: string }) => l._id.toString() === lessonId
        );
        if (lesson?.assignment) { assignmentPrompt = lesson.assignment; break; }
      }
    }
  } catch {}

  // Generate AI feedback first (Next.js kills background promises after response)
  let aiFeedback: string | undefined;
  let aiError: string | undefined;
  try {
    console.log("[AI] Calling Gemini with model gemini-1.5-flash…");
    const { text } = await generateText({
      model: geminiFlash,
      prompt: `You are an expert EdTech instructor. Review the following assignment and give constructive feedback in 3 clear sections:

**Strengths:** What the learner did well.
**Areas for Improvement:** Specific things to work on.
**Next Step:** One concrete action to deepen understanding.

Assignment Prompt: ${assignmentPrompt}

Learner's Answer:
${content}`,
    });
    console.log("[AI] Gemini responded, length:", text.length);
    aiFeedback = text;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[AI feedback error]", msg);
    aiError = msg;
  }

  const submission = await Submission.create({
    learnerId: session.userId,
    cohortId,
    courseId,
    lessonId,
    content,
    ...(aiFeedback ? { aiFeedback } : {}),
  });

  return NextResponse.json({
    submission: { _id: submission._id, aiFeedback: submission.aiFeedback ?? null },
    ...(aiError ? { aiError } : {}),
  }, { status: 201 });
}
