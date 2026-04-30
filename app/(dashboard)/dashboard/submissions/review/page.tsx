import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Submission } from "@/models/Submission";
import { redirect } from "next/navigation";
import SubmissionReview from "@/components/submissions/submission-review";

export default async function ReviewSubmissionsPage() {
  const session = await getSession();
  if (!session || !["instructor", "admin"].includes(session.role)) redirect("/dashboard");

  await connectDB();
  const submissions = await Submission.find({})
    .populate("learnerId", "name email avatar")
    .populate("courseId", "title")
    .populate("cohortId", "name")
    .sort({ submittedAt: -1 })
    .lean();

  const subs = JSON.parse(JSON.stringify(submissions));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Review Submissions</h2>
        <p className="text-muted-foreground text-sm mt-0.5">{subs.length} total submission{subs.length !== 1 ? "s" : ""}</p>
      </div>
      {subs.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <div className="text-5xl mb-4">📋</div>
          <h3 className="text-lg font-medium text-foreground mb-2">No submissions to review</h3>
        </div>
      ) : (
        <SubmissionReview submissions={subs} />
      )}
    </div>
  );
}
