import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import CourseForm from "@/components/courses/course-form";

export default async function NewCoursePage() {
  const session = await getSession();
  if (!session || !["instructor", "admin"].includes(session.role)) redirect("/dashboard");

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h2 className="text-xl font-semibold">Create New Course</h2>
        <p className="text-muted-foreground text-sm mt-0.5">Fill in the details below to publish your course.</p>
      </div>
      <CourseForm />
    </div>
  );
}
