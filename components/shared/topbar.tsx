"use client";

import { usePathname } from "next/navigation";
import { Bell, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/store";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import RoleBadge from "@/components/shared/role-badge";

const titles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/courses": "Courses",
  "/dashboard/courses/new": "Create Course",
  "/dashboard/cohorts": "Cohorts",
  "/dashboard/submissions": "My Submissions",
  "/dashboard/submissions/review": "Review Submissions",
  "/dashboard/users": "User Management",
  "/dashboard/profile": "Profile",
};

function getTitle(pathname: string) {
  if (titles[pathname]) return titles[pathname];
  if (pathname.includes("/edit")) return "Edit Course";
  if (pathname.includes("/courses/")) return "Course Detail";
  if (pathname.includes("/cohorts/")) return "Cohort Detail";
  return "EduFlow";
}

export default function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);

  return (
    <header className="h-16 border-b border-border bg-background/80 backdrop-blur-sm flex items-center justify-between px-4 sm:px-6 shrink-0">
      <div className="flex items-center gap-3">
        {/* Hamburger — mobile only */}
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-base sm:text-lg font-semibold">{getTitle(pathname)}</h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {user && (
          <span className="hidden sm:block">
            <RoleBadge role={user.role} />
          </span>
        )}
        <Button variant="ghost" size="icon" className="relative w-8 h-8 sm:w-9 sm:h-9">
          <Bell className="w-4 h-4" />
        </Button>
        <Avatar className="w-8 h-8">
          <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
            {user?.name?.slice(0, 2).toUpperCase() ?? "U"}
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
