import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Course } from "@/models/Course";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import CourseCard from "@/components/courses/course-card";

export default async function CoursesPage() {
  const session = await getSession();
  await connectDB();

  const filter = session?.role === "instructor" ? { instructorId: session?.userId } : {};
  const courses = await Course.find(filter)
    .populate("instructorId", "name email")
    .sort({ createdAt: -1 })
    .lean();

  const canCreate = session?.role === "instructor" || session?.role === "admin";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">All Courses</h2>
          <p className="text-muted-foreground text-sm mt-0.5">{courses.length} course{courses.length !== 1 ? "s" : ""}</p>
        </div>
        {canCreate && (
          <Button asChild>
            <Link href="/dashboard/courses/new">
              <Plus className="w-4 h-4 mr-2" /> New Course
            </Link>
          </Button>
        )}
      </div>

      {courses.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <div className="text-5xl mb-4">📚</div>
          <h3 className="text-lg font-medium text-foreground mb-2">No courses yet</h3>
          {canCreate && (
            <Button asChild className="mt-4">
              <Link href="/dashboard/courses/new">Create your first course</Link>
            </Button>
          )}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.map((c) => (
            <CourseCard key={c._id.toString()} course={JSON.parse(JSON.stringify(c))} userRole={session?.role ?? "learner"} userId={session?.userId ?? ""} />
          ))}
        </div>
      )}
    </div>
  );
}
