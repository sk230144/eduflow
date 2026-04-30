"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Plus, Loader2, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { SubmissionInput } from "@/lib/validations/submission";

interface Lesson {
  _id: string;
  title: string;
  assignment?: string;
}

interface CourseModule {
  _id: string;
  title: string;
  lessons: Lesson[];
}

interface Cohort {
  _id: string;
  name: string;
  courseId: { _id: string; title: string; modules: CourseModule[] };
}

export default function SubmitAssignmentDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [selectedCohort, setSelectedCohort] = useState<Cohort | null>(null);
  const [lessonId, setLessonId] = useState("");
  const [aiGenerating, setAiGenerating] = useState(false);

  useEffect(() => {
    if (open) {
      fetch("/api/cohorts").then((r) => r.json()).then((d) => setCohorts(d.cohorts ?? []));
    }
  }, [open]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<SubmissionInput>();

  const allLessons = selectedCohort?.courseId.modules.flatMap((m) => m.lessons) ?? [];
  const selectedLesson = allLessons.find((l) => l._id === lessonId);

  const onSubmit = async (data: SubmissionInput) => {
    const res = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...data,
        cohortId: selectedCohort?._id,
        courseId: selectedCohort?.courseId._id,
        lessonId,
      }),
    });
    const json = await res.json();
    if (!res.ok) { toast.error(json.error ?? "Failed to submit"); return; }
    toast.success("Assignment submitted! AI feedback is being generated.");
    setOpen(false);
    reset();
    setSelectedCohort(null);
    setLessonId("");
    router.refresh();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding bg-primary text-primary-foreground text-sm font-medium whitespace-nowrap h-8 gap-1.5 px-2.5 transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50">
        <Plus className="w-4 h-4" /> Submit Assignment
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Submit Assignment</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label>Cohort</Label>
            <Select onValueChange={(v) => {
              const coh = cohorts.find((c) => c._id === String(v));
              setSelectedCohort(coh ?? null);
              setLessonId("");
            }}>
              <SelectTrigger><SelectValue placeholder="Select your cohort" /></SelectTrigger>
              <SelectContent>
                {cohorts.map((c) => <SelectItem key={c._id} value={c._id}>{c.name} — {c.courseId?.title}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {selectedCohort && (
            <div className="space-y-1.5">
              <Label>Lesson</Label>
              <Select value={lessonId} onValueChange={(v) => setLessonId(String(v))}>
                <SelectTrigger><SelectValue placeholder="Select lesson" /></SelectTrigger>
                <SelectContent>
                  {selectedCohort.courseId.modules.map((mod) =>
                    mod.lessons.filter((l) => l.assignment).map((l) => (
                      <SelectItem key={l._id} value={l._id}>{l.title}</SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          )}

          {selectedLesson?.assignment && (
            <div className="rounded-lg bg-muted/40 p-3 border border-border text-sm">
              <div className="font-medium text-xs text-muted-foreground mb-1">Assignment Prompt</div>
              {selectedLesson.assignment}
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label>Your Answer</Label>
              {aiGenerating && <span className="text-xs text-muted-foreground flex items-center gap-1"><Wand2 className="w-3 h-3 animate-pulse" /> AI reviewing on submit...</span>}
            </div>
            <Textarea rows={5} placeholder="Write your answer here..." {...register("content", { required: true })} />
            {errors.content && <p className="text-destructive text-sm">Answer is required</p>}
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting} onMouseEnter={() => setAiGenerating(true)} onMouseLeave={() => setAiGenerating(false)}>
            {isSubmitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting & generating AI feedback...</> : "Submit Assignment"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
