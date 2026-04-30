import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Cohort } from "@/models/Cohort";
import Link from "next/link";
import { Button } from "@/components/ui/button";
// Button is used in the learner empty state
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Users2, CalendarDays } from "lucide-react";
import CreateCohortDialog from "@/components/cohorts/create-cohort-dialog";

const statusStyle: Record<string, string> = {
  active: "bg-chart-3/10 text-chart-3 border-0",
  upcoming: "bg-primary/10 text-primary border-0",
  completed: "bg-muted text-muted-foreground border-0",
};

export default async function CohortsPage() {
  const session = await getSession();
  await connectDB();

  const filter =
    session?.role === "instructor"
      ? { instructorId: session?.userId }
      : session?.role === "learner"
      ? { learners: session?.userId }
      : {};

  const cohorts = await Cohort.find(filter)
    .populate("courseId", "title slug")
    .populate("instructorId", "name")
    .sort({ createdAt: -1 })
    .lean();

  const canCreate = session?.role === "instructor" || session?.role === "admin";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Cohorts</h2>
          <p className="text-muted-foreground text-sm mt-0.5">{cohorts.length} cohort{cohorts.length !== 1 ? "s" : ""}</p>
        </div>
        {canCreate && <CreateCohortDialog />}
      </div>

      {cohorts.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <div className="text-5xl mb-4">👥</div>
          <h3 className="text-lg font-medium text-foreground mb-2">No cohorts yet</h3>
          {canCreate
            ? <p className="text-sm">Create a cohort to group learners around a course.</p>
            : (
              <div className="space-y-2">
                <p className="text-sm">You are not enrolled in any cohorts yet.</p>
                <Button asChild size="sm" className="mt-2">
                  <Link href="/dashboard/courses">Browse Courses to Enroll</Link>
                </Button>
              </div>
            )
          }
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cohorts.map((cohort) => {
            const c = JSON.parse(JSON.stringify(cohort));
            return (
              <Link key={c._id} href={`/dashboard/cohorts/${c._id}`}>
                <Card className="hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer h-full">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold leading-snug">{c.name}</h3>
                      <Badge className={statusStyle[c.status] ?? ""} variant="secondary">{c.status}</Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      <span className="text-foreground font-medium">{c.courseId?.title ?? "—"}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border">
                      <span className="flex items-center gap-1.5"><Users2 className="w-3.5 h-3.5" />{c.learners?.length ?? 0} learners</span>
                      <span className="flex items-center gap-1.5">
                        <CalendarDays className="w-3.5 h-3.5" />
                        {new Date(c.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        {" — "}
                        {new Date(c.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
