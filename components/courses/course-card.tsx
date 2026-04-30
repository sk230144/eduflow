"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { BookOpen, Clock, MoreVertical, Pencil, Trash2, Globe } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Props {
  course: {
    _id: string;
    title: string;
    description: string;
    slug: string;
    status: string;
    tags: string[];
    modules: { lessons: unknown[] }[];
    instructorId: { _id?: string; name: string };
    createdAt: string;
  };
  userRole: string;
  userId: string;
}

const statusStyle: Record<string, string> = {
  published: "bg-chart-3/10 text-chart-3 border-0",
  draft: "bg-chart-4/10 text-chart-4 border-0",
  archived: "bg-muted text-muted-foreground border-0",
};

export default function CourseCard({ course, userRole, userId }: Props) {
  const router = useRouter();
  const lessonCount = course.modules.reduce((acc, m) => acc + (m.lessons?.length ?? 0), 0);
  const canEdit =
    userRole === "admin" ||
    (userRole === "instructor" && course.instructorId?._id === userId);

  const handleDelete = async () => {
    if (!confirm("Delete this course?")) return;
    const res = await fetch(`/api/courses/${course._id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Course deleted");
      router.refresh();
    } else {
      toast.error("Failed to delete");
    }
  };

  return (
    <Card className="group flex flex-col hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200">
      {course.status === "published" && (
        <div className="h-1.5 rounded-t-xl bg-gradient-to-r from-primary to-chart-2" />
      )}
      <CardHeader className="pb-2 pt-4">
        <div className="flex items-start gap-2">
          <Link href={`/dashboard/courses/${course.slug}`} className="flex-1 min-w-0">
            <h3 className="font-semibold text-base leading-snug line-clamp-2 group-hover:text-primary transition-colors">
              {course.title}
            </h3>
          </Link>
          <div className="flex items-center gap-1 shrink-0">
            <Badge variant="secondary" className={statusStyle[course.status] ?? ""}>
              {course.status}
            </Badge>
            {canEdit && (
              <DropdownMenu>
                <DropdownMenuTrigger className="inline-flex items-center justify-center rounded-lg hover:bg-muted w-7 h-7 -mr-1 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <MoreVertical className="w-4 h-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => router.push(`/dashboard/courses/${course._id}/edit`)}>
                    <Pencil className="w-4 h-4 mr-2" /> Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={handleDelete}
                  >
                    <Trash2 className="w-4 h-4 mr-2" /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col flex-1 pb-4 gap-3">
        <p className="text-sm text-muted-foreground line-clamp-2 flex-1">{course.description}</p>
        {course.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {course.tags.slice(0, 3).map((t) => (
              <Badge key={t} variant="secondary" className="text-xs px-2 py-0">
                {t}
              </Badge>
            ))}
          </div>
        )}
        <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 border-t border-border">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <BookOpen className="w-3 h-3" /> {course.modules.length} modules
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" /> {lessonCount} lessons
            </span>
          </div>
          {course.status === "published" && <Globe className="w-3 h-3 text-chart-3" />}
        </div>
      </CardContent>
    </Card>
  );
}
