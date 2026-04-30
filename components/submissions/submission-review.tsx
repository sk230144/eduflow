"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Star, FileText, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Submission {
  _id: string;
  learnerId: { name: string; email: string };
  courseId: { title: string };
  cohortId: { name: string };
  content: string;
  aiFeedback?: string;
  instructorFeedback?: string;
  score?: number;
  status: string;
  submittedAt: string;
}

export default function SubmissionReview({ submissions }: { submissions: Submission[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Submission | null>(submissions[0] ?? null);
  const [feedback, setFeedback] = useState(selected?.instructorFeedback ?? "");
  const [score, setScore] = useState<string>(selected?.score?.toString() ?? "");
  const [saving, setSaving] = useState(false);

  const select = (s: Submission) => {
    setSelected(s);
    setFeedback(s.instructorFeedback ?? "");
    setScore(s.score?.toString() ?? "");
  };

  const save = async () => {
    if (!selected) return;
    setSaving(true);
    const res = await fetch(`/api/submissions/${selected._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        instructorFeedback: feedback,
        score: score ? parseInt(score) : undefined,
      }),
    });
    setSaving(false);
    if (res.ok) {
      toast.success("Feedback saved");
      router.refresh();
    } else {
      toast.error("Failed to save");
    }
  };

  return (
    <div className="grid lg:grid-cols-5 gap-4 lg:h-[calc(100vh-220px)] lg:min-h-96">
      {/* List */}
      <div className="lg:col-span-2 border border-border rounded-xl overflow-y-auto max-h-72 lg:max-h-none">
        {submissions.map((s) => (
          <button
            key={s._id}
            onClick={() => select(s)}
            className={`w-full text-left p-4 border-b border-border transition-colors ${selected?._id === s._id ? "bg-primary/5 border-l-2 border-l-primary" : "hover:bg-muted/30"}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="font-medium text-sm truncate">{s.learnerId?.name}</div>
                <div className="text-xs text-muted-foreground truncate">{s.courseId?.title}</div>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <Badge
                  variant="secondary"
                  className={`text-xs ${s.status === "reviewed" ? "bg-chart-3/10 text-chart-3 border-0" : "bg-chart-4/10 text-chart-4 border-0"}`}
                >
                  {s.status}
                </Badge>
                {s.score !== undefined && <span className="text-xs text-muted-foreground">{s.score}/100</span>}
              </div>
            </div>
            <div className="text-xs text-muted-foreground mt-1 truncate">{s.content.slice(0, 60)}…</div>
          </button>
        ))}
      </div>

      {/* Detail */}
      <div className="lg:col-span-3 border border-border rounded-xl flex flex-col overflow-hidden min-h-96">
        {!selected ? (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">Select a submission</div>
        ) : (
          <>
            <div className="p-4 border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">{selected.learnerId?.name}</div>
                  <div className="text-sm text-muted-foreground">{selected.courseId?.title} · {selected.cohortId?.name}</div>
                </div>
                {selected.status === "reviewed" && (
                  <Badge className="bg-chart-3/10 text-chart-3 border-0 gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Reviewed
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <Tabs defaultValue="submission">
                <TabsList className="mb-4">
                  <TabsTrigger value="submission">Submission</TabsTrigger>
                  <TabsTrigger value="ai">AI Feedback</TabsTrigger>
                  <TabsTrigger value="grade">Grade</TabsTrigger>
                </TabsList>

                <TabsContent value="submission">
                  <div className="rounded-lg bg-muted/30 p-4 text-sm whitespace-pre-wrap">
                    {selected.content}
                  </div>
                </TabsContent>

                <TabsContent value="ai">
                  {selected.aiFeedback ? (
                    <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-primary mb-2">
                        <FileText className="w-3 h-3" /> AI Feedback
                      </div>
                      {selected.aiFeedback}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-sm">No AI feedback generated.</p>
                  )}
                </TabsContent>

                <TabsContent value="grade" className="space-y-4">
                  <div className="space-y-1.5">
                    <Label>Score (0–100)</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        className="w-28"
                        value={score}
                        onChange={(e) => setScore(e.target.value)}
                      />
                      {score && <div className="flex items-center gap-1 text-chart-4 text-sm font-medium"><Star className="w-4 h-4 fill-chart-4" />{score}/100</div>}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Instructor Feedback</Label>
                    <Textarea
                      rows={5}
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="Write detailed feedback for the learner..."
                    />
                  </div>
                  <Button onClick={save} disabled={saving || !feedback}>
                    {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Save Feedback
                  </Button>
                </TabsContent>
              </Tabs>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
