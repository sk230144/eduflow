import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Submission } from "@/models/Submission";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, Star } from "lucide-react";
import SubmitAssignmentDialog from "@/components/submissions/submit-assignment-dialog";

export default async function MySubmissionsPage() {
  const session = await getSession();
  if (session?.role !== "learner") redirect("/dashboard");

  await connectDB();

  const submissions = await Submission.find({ learnerId: session.userId })
    .populate("courseId", "title")
    .populate("cohortId", "name")
    .sort({ submittedAt: -1 })
    .lean();

  const subs = JSON.parse(JSON.stringify(submissions));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">My Submissions</h2>
          <p className="text-muted-foreground text-sm mt-0.5">{subs.length} submission{subs.length !== 1 ? "s" : ""}</p>
        </div>
        <SubmitAssignmentDialog />
      </div>

      {subs.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <div className="text-5xl mb-4">📝</div>
          <h3 className="text-lg font-medium text-foreground mb-2">No submissions yet</h3>
          <p className="text-sm">Submit your first assignment above.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {subs.map((s: {
            _id: string;
            courseId?: { title: string };
            cohortId?: { name: string };
            content: string;
            status: string;
            score?: number;
            aiFeedback?: string;
            instructorFeedback?: string;
            submittedAt: string;
          }) => (
            <Card key={s._id} className="overflow-hidden">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="font-medium">{s.courseId?.title ?? "Unknown Course"}</div>
                    <div className="text-sm text-muted-foreground">{s.cohortId?.name}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {s.score !== undefined && (
                      <Badge variant="secondary" className="gap-1 bg-chart-4/10 text-chart-4 border-0">
                        <Star className="w-3 h-3" /> {s.score}/100
                      </Badge>
                    )}
                    <Badge
                      variant="secondary"
                      className={s.status === "reviewed" ? "bg-chart-3/10 text-chart-3 border-0" : "bg-chart-4/10 text-chart-4 border-0"}
                    >
                      {s.status}
                    </Badge>
                  </div>
                </div>
                <div className="text-sm text-muted-foreground line-clamp-2 bg-muted/30 rounded-lg p-3">
                  {s.content}
                </div>
                {s.aiFeedback && (
                  <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-primary mb-1.5">
                      <FileText className="w-3 h-3" /> AI Feedback
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-3">{s.aiFeedback}</p>
                  </div>
                )}
                {s.instructorFeedback && (
                  <div className="rounded-lg border border-chart-2/20 bg-chart-2/5 p-3">
                    <div className="text-xs font-medium text-chart-2 mb-1.5">Instructor Feedback</div>
                    <p className="text-sm text-muted-foreground">{s.instructorFeedback}</p>
                  </div>
                )}
                <div className="text-xs text-muted-foreground">
                  Submitted {new Date(s.submittedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
