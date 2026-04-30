import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  admin: "bg-chart-5/15 text-chart-5 border-chart-5/20",
  instructor: "bg-primary/10 text-primary border-primary/20",
  learner: "bg-chart-2/10 text-chart-2 border-chart-2/20",
};

export default function RoleBadge({ role }: { role: string }) {
  return (
    <Badge variant="outline" className={cn("capitalize text-xs", styles[role] ?? "")}>
      {role}
    </Badge>
  );
}
