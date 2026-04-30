import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import RoleBadge from "@/components/shared/role-badge";

export default async function UsersPage() {
  const session = await getSession();
  if (session?.role !== "admin") redirect("/dashboard");

  await connectDB();
  const users = await User.find({}).select("-passwordHash").sort({ createdAt: -1 }).lean();
  const us = JSON.parse(JSON.stringify(users));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">User Management</h2>
        <p className="text-muted-foreground text-sm mt-0.5">{us.length} user{us.length !== 1 ? "s" : ""} registered</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {us.map((u: { _id: string; name: string; email: string; role: string; createdAt: string }) => (
          <Card key={u._id} className="hover:shadow-sm transition-shadow">
            <CardContent className="p-4 flex items-center gap-3">
              <Avatar className="w-10 h-10 shrink-0">
                <AvatarFallback className="bg-primary/10 text-primary font-bold">
                  {u.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{u.name}</div>
                <div className="text-xs text-muted-foreground truncate">{u.email}</div>
                <div className="mt-1">
                  <RoleBadge role={u.role} />
                </div>
              </div>
              <div className="text-xs text-muted-foreground shrink-0">
                {new Date(u.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
