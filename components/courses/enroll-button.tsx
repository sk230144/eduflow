"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function EnrollButton({ courseId }: { courseId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const enroll = async () => {
    setLoading(true);
    const res = await fetch("/api/cohorts/enroll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId }),
    });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) {
      toast.error(json.error ?? "Enrollment failed");
      return;
    }
    toast.success(`Enrolled in ${json.cohort.name}!`);
    router.refresh();
  };

  return (
    <Button onClick={enroll} disabled={loading} className="w-full gap-2">
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookOpen className="w-4 h-4" />}
      Enroll Now
    </Button>
  );
}
