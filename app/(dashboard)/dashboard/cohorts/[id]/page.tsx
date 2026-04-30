import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Cohort } from "@/models/Cohort";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, CalendarDays, BookOpen, Users2 } from "lucide-react";
import LearnerManagement from "@/components/cohorts/learner-management";

const statusStyle: Record<string, string> = {
  active: "bg-chart-3/10 text-chart-3 border-0",
  upcoming: "bg-primary/10 text-primary border-0",
  completed: "bg-muted text-muted-foreground border-0",
};

export default async function CohortDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  const { id } = await params;
  await connectDB();

  const cohort = await Cohort.findById(id)
    .populate("courseId", "title slug modules")
    .populate("instructorId", "name email")
    .populate("learners", "name email avatar")
    .lean();

  if (!cohort) notFound();
  const c = JSON.parse(JSON.stringify(cohort));

  const isInstructor = c.instructorId?._id === session?.userId || session?.role === "admin";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/cohorts"><ArrowLeft className="w-4 h-4" /></Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-2xl font-bold">{c.name}</h2>
            <Badge className={statusStyle[c.status] ?? ""} variant="secondary">{c.status}</Badge>
          </div>
          <p className="text-muted-foreground text-sm mt-0.5">Managed by {c.instructorId?.name}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-5 space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <BookOpen className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">Course:</span>
              <Link href={`/dashboard/courses/${c.courseId?.slug}`} className="font-medium hover:text-primary">
                {c.courseId?.title}
              </Link>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Users2 className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">Learners:</span>
              <span className="font-medium">{c.learners?.length ?? 0}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <CalendarDays className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">Dates:</span>
              <span className="font-medium text-xs">
                {new Date(c.startDate).toLocaleDateString()} → {new Date(c.endDate).toLocaleDateString()}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Learners</CardTitle>
          </CardHeader>
          <CardContent>
            {c.learners?.length === 0 ? (
              <p className="text-muted-foreground text-sm">No learners enrolled yet.</p>
            ) : (
              <div className="space-y-2">
                {c.learners.map((l: { _id: string; name: string; email: string }) => (
                  <div key={l._id} className="flex items-center gap-3 py-2 px-3 rounded-lg bg-muted/30">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-bold shrink-0">
                      {l.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{l.name}</div>
                      <div className="text-xs text-muted-foreground truncate">{l.email}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {isInstructor && (
        <LearnerManagement cohortId={id} currentLearnerIds={c.learners?.map((l: { _id: string }) => l._id) ?? []} />
      )}
    </div>
  );
}
