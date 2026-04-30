import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Course } from "@/models/Course";
import { Cohort } from "@/models/Cohort";
import { Submission } from "@/models/Submission";
import { BookOpen, Users2, FileText, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default async function DashboardPage() {
  const session = await getSession();
  await connectDB();

  const [courseCount, cohortCount, submissionCount] = await Promise.all([
    session?.role === "instructor"
      ? Course.countDocuments({ instructorId: session.userId })
      : Course.countDocuments({}),
    session?.role === "instructor"
      ? Cohort.countDocuments({ instructorId: session.userId })
      : session?.role === "learner"
      ? Cohort.countDocuments({ learners: session?.userId })
      : Cohort.countDocuments({}),
    session?.role === "learner"
      ? Submission.countDocuments({ learnerId: session?.userId })
      : Submission.countDocuments({}),
  ]);

  const recentCourses = await Course.find(
    session?.role === "instructor" ? { instructorId: session?.userId } : {}
  )
    .sort({ createdAt: -1 })
    .limit(4)
    .populate("instructorId", "name");

  const stats = [
    { label: "Courses", value: courseCount, icon: BookOpen, href: "/dashboard/courses", color: "text-primary" },
    { label: "Cohorts", value: cohortCount, icon: Users2, href: "/dashboard/cohorts", color: "text-chart-2" },
    { label: "Submissions", value: submissionCount, icon: FileText, href: "/dashboard/submissions", color: "text-chart-3" },
    { label: "Completion Rate", value: "—", icon: TrendingUp, href: "#", color: "text-chart-4" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold mb-1">Welcome back!</h2>
        <p className="text-muted-foreground">Here&apos;s what&apos;s happening on your platform.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className="hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-muted-foreground">{s.label}</span>
                  <s.icon className={`w-5 h-5 ${s.color}`} />
                </div>
                <div className="text-3xl font-bold">{s.value}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Recent courses */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Recent Courses</h3>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/courses">View all</Link>
          </Button>
        </div>
        {recentCourses.length === 0 ? (
          <Card className="p-8 text-center text-muted-foreground">
            No courses yet.{" "}
            {(session?.role === "instructor" || session?.role === "admin") && (
              <Link href="/dashboard/courses/new" className="text-primary hover:underline">
                Create your first course
              </Link>
            )}
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentCourses.map((c) => (
              <Link key={c._id.toString()} href={`/dashboard/courses/${c.slug}`}>
                <Card className="hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer h-full">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base leading-snug line-clamp-2">{c.title}</CardTitle>
                      <Badge
                        variant="secondary"
                        className={
                          c.status === "published"
                            ? "bg-chart-3/10 text-chart-3 border-0 shrink-0"
                            : c.status === "archived"
                            ? "bg-muted text-muted-foreground border-0 shrink-0"
                            : "bg-chart-4/10 text-chart-4 border-0 shrink-0"
                        }
                      >
                        {c.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pb-4">
                    <p className="text-xs text-muted-foreground line-clamp-2">{c.description}</p>
                    <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                      <BookOpen className="w-3 h-3" />
                      {c.modules.length} module{c.modules.length !== 1 ? "s" : ""}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
