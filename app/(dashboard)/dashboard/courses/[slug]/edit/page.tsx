import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Course } from "@/models/Course";
import { notFound, redirect } from "next/navigation";
import CourseForm from "@/components/courses/course-form";

export default async function EditCoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const session = await getSession();
  if (!session || !["instructor", "admin"].includes(session.role)) redirect("/dashboard");

  const { slug } = await params;
  await connectDB();

  const course = await Course.findOne({ $or: [{ slug }, { _id: slug.match(/^[0-9a-fA-F]{24}$/) ? slug : null }] }).lean();
  if (!course) notFound();

  const c = JSON.parse(JSON.stringify(course));

  if (session.role !== "admin" && c.instructorId?.toString() !== session.userId) redirect("/dashboard/courses");

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h2 className="text-xl font-semibold">Edit Course</h2>
        <p className="text-muted-foreground text-sm mt-0.5">{c.title}</p>
      </div>
      <CourseForm defaultValues={{ ...c, _id: c._id.toString() }} />
    </div>
  );
}
