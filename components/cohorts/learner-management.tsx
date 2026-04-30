"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { UserPlus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
}

export default function LearnerManagement({ cohortId, currentLearnerIds }: { cohortId: string; currentLearnerIds: string[] }) {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/users")
      .then((r) => r.json())
      .then((d) => setUsers((d.users ?? []).filter((u: User) => u.role === "learner" && !currentLearnerIds.includes(u._id))));
  }, [currentLearnerIds]);

  const addLearner = async () => {
    if (!selected) return;
    setLoading(true);
    const res = await fetch(`/api/cohorts/${cohortId}/learners`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: selected }),
    });
    setLoading(false);
    if (res.ok) {
      toast.success("Learner added");
      setSelected("");
      router.refresh();
    } else {
      toast.error("Failed to add learner");
    }
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Add Learner</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-3">
          <Select value={selected} onValueChange={(v) => setSelected(String(v))}>
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="Select a learner to enroll" />
            </SelectTrigger>
            <SelectContent>
              {users.length === 0 ? (
                <div className="py-2 px-3 text-sm text-muted-foreground">No learners available</div>
              ) : (
                users.map((u) => (
                  <SelectItem key={u._id} value={u._id}>
                    {u.name} — {u.email}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
          <Button onClick={addLearner} disabled={!selected || loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
