"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  Users2,
  FileText,
  CheckSquare,
  UserCog,
  User,
  LogOut,
  ChevronRight,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/store";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useEffect } from "react";

const navItems = (role: string) => {
  const items = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "instructor", "learner"] },
    { href: "/dashboard/courses", label: "Courses", icon: BookOpen, roles: ["admin", "instructor", "learner"] },
    { href: "/dashboard/cohorts", label: "Cohorts", icon: Users2, roles: ["admin", "instructor", "learner"] },
    { href: "/dashboard/submissions", label: "My Submissions", icon: FileText, roles: ["learner"] },
    { href: "/dashboard/submissions/review", label: "Review Submissions", icon: CheckSquare, roles: ["admin", "instructor"] },
    { href: "/dashboard/users", label: "Users", icon: UserCog, roles: ["admin"] },
    { href: "/dashboard/profile", label: "Profile", icon: User, roles: ["admin", "instructor", "learner"] },
  ];
  return items.filter((i) => i.roles.includes(role));
};

function SidebarContent({ role, onClose }: { role: string; onClose?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    logout();
    toast.success("Signed out");
    router.push("/login");
  };

  return (
    <aside className="w-64 flex flex-col bg-sidebar border-r border-sidebar-border h-full">
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-sidebar-border shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-bold text-sidebar-foreground">EduFlow</span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-md text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems(role).map((item) => {
          const isActive = item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span className="flex-1">{item.label}</span>
              {isActive && <ChevronRight className="w-3 h-3 opacity-60" />}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-sidebar-border space-y-1 shrink-0">
        <div className="px-3 py-2 rounded-lg bg-sidebar-accent/50">
          <div className="text-sm font-medium text-sidebar-foreground truncate">{user?.name ?? "User"}</div>
          <div className="text-xs text-sidebar-foreground/50 capitalize">{role}</div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-sidebar-foreground/60 hover:bg-destructive/10 hover:text-destructive transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}

interface SidebarProps {
  role: string;
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ role, open, onClose }: SidebarProps) {
  const pathname = usePathname();

  // Close drawer on navigation
  useEffect(() => { onClose(); }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  // Lock body scroll when open on mobile
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      {/* Desktop — always visible */}
      <div className="hidden lg:flex h-full shrink-0">
        <SidebarContent role={role} />
      </div>

      {/* Mobile backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/50 lg:hidden transition-opacity duration-300",
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Mobile drawer */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 lg:hidden transition-transform duration-300 ease-in-out",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <SidebarContent role={role} onClose={onClose} />
      </div>
    </>
  );
}
