import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Course } from "@/models/Course";
import { Cohort } from "@/models/Cohort";
import { Submission } from "@/models/Submission";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Clock, Pencil, ArrowLeft } from "lucide-react";
import ProgressRing from "@/components/shared/progress-ring";
import EnrollButton from "@/components/courses/enroll-button";
import LessonSubmitButton from "@/components/courses/lesson-submit-button";

interface Lesson {
  _id: string;
  title: string;
  content: string;
  order?: number;
  duration: number;
  assignment?: string;
}
interface Mod {
  _id: string;
  title: string;
  order: number;
  lessons: Lesson[];
}

export default async function CourseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const session = await getSession();
  const { slug } = await params;
  await connectDB();

  const course = await Course.findOne({ slug }).populate("instructorId", "name email avatar").lean();
  if (!course) notFound();

  const c = JSON.parse(JSON.stringify(course));
  const totalLessons = c.modules.reduce((a: number, m: Mod) => a + m.lessons.length, 0);

  const canEdit = session?.role === "admin" ||
    (session?.role === "instructor" && c.instructorId?._id === session?.userId);

  // Learner-specific data
  let enrolledCohort: { _id: string; name: string } | null = null;
  let submittedLessonIds: string[] = [];
  let progress = 0;
  let hasOpenCohort = false;

  if (session?.role === "learner") {
    const cohort = await Cohort.findOne({ courseId: c._id, learners: session.userId }).lean();
    if (cohort) {
      enrolledCohort = JSON.parse(JSON.stringify(cohort));
      const subs = await Submission.find({ learnerId: session.userId, courseId: c._id }).select("lessonId").lean();
      submittedLessonIds = subs.map((s) => s.lessonId.toString());
      progress = totalLessons > 0 ? Math.min((submittedLessonIds.length / totalLessons) * 100, 100) : 0;
    } else {
      const open = await Cohort.findOne({ courseId: c._id, status: { $in: ["upcoming", "active"] } }).lean();
      hasOpenCohort = !!open;
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/courses"><ArrowLeft className="w-4 h-4" /></Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-2xl font-bold">{c.title}</h2>
            <Badge className={c.status === "published" ? "bg-chart-3/10 text-chart-3 border-0" : "bg-chart-4/10 text-chart-4 border-0"}>
              {c.status}
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm mt-0.5">by {c.instructorId?.name}</p>
        </div>
        {canEdit && (
          <Button variant="outline" size="sm" asChild>
            <Link href={`/dashboard/courses/${c._id}/edit`}><Pencil className="w-4 h-4 mr-2" />Edit</Link>
          </Button>
        )}
      </div>

      {/* Info cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card className="md:col-span-2">
          <CardContent className="pt-5 space-y-4">
            <p className="text-muted-foreground leading-relaxed">{c.description}</p>
            {c.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {c.tags.map((t: string) => <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>)}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5 flex flex-col items-center gap-4">
            {session?.role === "learner" ? (
              enrolledCohort ? (
                <>
                  <ProgressRing percent={progress} size={100} label="Progress" />
                  <div className="text-sm text-muted-foreground text-center">
                    {submittedLessonIds.length} / {totalLessons} submitted
                  </div>
                  <Badge className="bg-chart-3/10 text-chart-3 border-0 w-full justify-center">
                    Enrolled · {enrolledCohort.name}
                  </Badge>
                </>
              ) : (
                <div className="flex flex-col items-center gap-3 text-center">
                  <div className="text-4xl">🎓</div>
                  <p className="text-sm text-muted-foreground">
                    {hasOpenCohort ? "A cohort is open for this course." : "No open cohorts right now."}
                  </p>
                  {hasOpenCohort && <EnrollButton courseId={c._id} />}
                </div>
              )
            ) : (
              <div className="text-center space-y-2">
                <div className="text-3xl font-bold">{totalLessons}</div>
                <div className="text-sm text-muted-foreground">Total lessons</div>
                <div className="text-3xl font-bold">{c.modules.length}</div>
                <div className="text-sm text-muted-foreground">Modules</div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modules & Lessons */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">Course Content</h3>
        {c.modules.length === 0 ? (
          <Card className="p-8 text-center text-muted-foreground">No modules yet.</Card>
        ) : (
          [...c.modules]
            .sort((a: Mod, b: Mod) => a.order - b.order)
            .map((mod: Mod, mi: number) => (
              <Card key={mod._id}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-bold shrink-0">
                      {mi + 1}
                    </span>
                    {mod.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pb-3 space-y-2">
                  {[...mod.lessons]
                    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                    .map((lesson: Lesson, li: number) => {
                      const submitted = submittedLessonIds.includes(lesson._id);
                      return (
                        <div key={lesson._id} className="rounded-lg bg-muted/30 border border-border/50 overflow-hidden">
                          <div className="flex items-center gap-2 py-2.5 px-3 text-sm flex-wrap">
                            <span className="text-muted-foreground w-5 text-center shrink-0">{li + 1}</span>
                            <BookOpen className="w-4 h-4 text-muted-foreground shrink-0" />
                            <span className="flex-1 font-medium min-w-0">{lesson.title}</span>
                            <div className="flex items-center gap-2 shrink-0">
                              {lesson.assignment && (
                                submitted ? (
                                  <Badge className="text-xs bg-chart-3/10 text-chart-3 border-0">✓ Submitted</Badge>
                                ) : (
                                  <Badge variant="secondary" className="text-xs">Assignment</Badge>
                                )
                              )}
                              <span className="flex items-center gap-1 text-muted-foreground text-xs">
                                <Clock className="w-3 h-3" /> {lesson.duration}m
                              </span>
                            </div>
                          </div>

                          {/* Lesson content visible when enrolled */}
                          {enrolledCohort && (
                            <div className="px-4 pb-4 pt-1 border-t border-border/40 space-y-3">
                              <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                                {lesson.content}
                              </p>
                              {lesson.assignment && !submitted && (
                                <LessonSubmitButton
                                  cohortId={enrolledCohort._id}
                                  courseId={c._id}
                                  lessonId={lesson._id}
                                  assignmentPrompt={lesson.assignment}
                                />
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                </CardContent>
              </Card>
            ))
        )}
      </div>

      {/* Not enrolled nudge */}
      {session?.role === "learner" && !enrolledCohort && (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center text-muted-foreground">
            <p className="text-sm">Enroll in this course to see lesson content and submit assignments.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
