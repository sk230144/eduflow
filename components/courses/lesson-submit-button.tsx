"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Send, Wand2, CheckCircle2, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Props {
  cohortId: string;
  courseId: string;
  lessonId: string;
  assignmentPrompt: string;
}

type Step = "idle" | "writing" | "submitting" | "waiting_ai" | "done";

export default function LessonSubmitButton({ cohortId, courseId, lessonId, assignmentPrompt }: Props) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("idle");
  const [answer, setAnswer] = useState("");
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Poll for AI feedback after submission
  useEffect(() => {
    if (step !== "waiting_ai" || !submissionId) return;

    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/submissions/${submissionId}/feedback`);
        const data = await res.json();
        if (data.aiFeedback) {
          setAiFeedback(data.aiFeedback);
          setStep("done");
          clearInterval(pollRef.current!);
          router.refresh();
        }
      } catch {}
    }, 2000);

    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [step, submissionId, router]);

  const submit = async () => {
    if (answer.trim().length < 10) {
      toast.error("Write at least 10 characters before submitting");
      return;
    }
    setStep("submitting");

    const res = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cohortId, courseId, lessonId, content: answer }),
    });
    const json = await res.json();

    if (!res.ok) {
      toast.error(json.error ?? "Submission failed");
      setStep("writing");
      return;
    }

    // Surface AI error immediately if Gemini failed
    if (json.aiError) {
      toast.error(`AI error: ${json.aiError}`);
      setStep("idle");
      return;
    }

    // If AI feedback already generated synchronously, skip polling
    if (json.submission.aiFeedback) {
      setAiFeedback(json.submission.aiFeedback);
      setStep("done");
      toast.success("Submitted! AI feedback ready.");
      router.refresh();
      return;
    }

    setSubmissionId(json.submission._id);
    setStep("waiting_ai");
    toast.success("Submitted! Generating AI feedback…");
  };

  // IDLE — just the button
  if (step === "idle") {
    return (
      <Button size="sm" variant="outline" className="gap-2" onClick={() => setStep("writing")}>
        <Send className="w-3.5 h-3.5" /> Submit Assignment
      </Button>
    );
  }

  // DONE — show feedback card
  if (step === "done" && aiFeedback) {
    return (
      <Card className="border-chart-3/30 bg-chart-3/5">
        <CardContent className="pt-4 space-y-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-chart-3 shrink-0" />
            <span className="text-sm font-semibold text-chart-3">Submitted — AI Feedback Ready</span>
          </div>

          <button
            onClick={() => setShowAnswer((p) => !p)}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            {showAnswer ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            {showAnswer ? "Hide" : "Show"} your answer
          </button>
          {showAnswer && (
            <div className="rounded-lg bg-muted/40 p-3 text-sm text-muted-foreground whitespace-pre-wrap border border-border">
              {answer}
            </div>
          )}

          <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
              <Wand2 className="w-3 h-3" /> AI Feedback
            </div>
            <div className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
              {aiFeedback}
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            Your instructor may also leave feedback. Check <a href="/dashboard/submissions" className="text-primary underline">My Submissions</a> for updates.
          </p>
        </CardContent>
      </Card>
    );
  }

  // WRITING / SUBMITTING / WAITING
  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="pt-4 space-y-3">
        {/* Assignment prompt */}
        <div>
          <Badge variant="secondary" className="text-xs mb-1.5">Assignment</Badge>
          <p className="text-sm font-medium leading-snug">{assignmentPrompt}</p>
        </div>

        {step === "writing" && (
          <>
            <Textarea
              rows={5}
              placeholder="Write your answer here…"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              autoFocus
              className="resize-none"
            />
            <div className="flex items-center justify-between">
              <span className={`text-xs ${answer.trim().length < 10 ? "text-muted-foreground" : "text-chart-3"}`}>
                {answer.trim().length} chars {answer.trim().length < 10 ? `(need ${10 - answer.trim().length} more)` : "✓"}
              </span>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => { setStep("idle"); setAnswer(""); }}>
                  Cancel
                </Button>
                <Button size="sm" onClick={submit} disabled={answer.trim().length < 10} className="gap-2">
                  <Wand2 className="w-3.5 h-3.5" /> Submit for AI Feedback
                </Button>
              </div>
            </div>
          </>
        )}

        {(step === "submitting" || step === "waiting_ai") && (
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <div className="relative">
              <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
              <Wand2 className="w-5 h-5 text-primary absolute inset-0 m-auto" />
            </div>
            <div>
              <p className="font-medium text-sm">
                {step === "submitting" ? "Saving your answer…" : "Gemini is reviewing your answer…"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {step === "waiting_ai" && "This usually takes 5–15 seconds"}
              </p>
            </div>
            {step === "waiting_ai" && (
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-2 rounded-full bg-primary animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
