import Link from "next/link";
import { BookOpen, Users, Zap, BarChart3, ArrowRight, Star, CheckCircle2, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold tracking-tight">EduFlow</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#how" className="hover:text-foreground transition-colors">How it works</a>
            <a href="#testimonials" className="hover:text-foreground transition-colors">Testimonials</a>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/login">Sign in</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/register">Get started</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-200 h-125 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute top-40 right-0 w-100 h-100 bg-chart-2/10 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto text-center">
          <Badge variant="secondary" className="mb-6 gap-1.5 px-3 py-1">
            <Zap className="w-3 h-3" /> AI-Powered EdTech Platform
          </Badge>
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight leading-tight mb-6">
            Manage courses.
            <br />
            <span className="text-primary">Scale learning.</span>
          </h1>
          <p className="text-base sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            EduFlow gives instructors, admins, and learners a unified platform to create courses,
            manage cohorts, and get AI-powered feedback — at any scale.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="h-12 px-8 text-base gap-2" asChild>
              <Link href="/register">
                Start for free <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-12 px-8 text-base" asChild>
              <Link href="/login">View demo</Link>
            </Button>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
            {["No credit card required", "3 roles out of the box", "AI feedback included"].map((t) => (
              <div key={t} className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                {t}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-6 border-y border-border bg-muted/30">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { label: "Courses created", value: "2,400+" },
            { label: "Active learners", value: "18,000+" },
            { label: "AI feedbacks", value: "95,000+" },
            { label: "Cohorts managed", value: "640+" },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-4xl font-bold text-foreground mb-1">{s.value}</div>
              <div className="text-sm text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Everything your EdTech needs</h2>
            <p className="text-muted-foreground text-base sm:text-lg max-w-xl mx-auto">
              From course creation to AI feedback, EduFlow handles the operational complexity
              so you can focus on teaching.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: BookOpen,
                title: "Course Builder",
                description:
                  "Drag-and-drop modules and lessons. Rich markdown editor. AI-generated descriptions.",
                color: "bg-primary/10 text-primary",
              },
              {
                icon: Users,
                title: "Cohort Management",
                description:
                  "Organize learners into cohorts. Track progress across courses. Manage enrollment instantly.",
                color: "bg-chart-2/10 text-chart-2",
              },
              {
                icon: Zap,
                title: "AI Feedback",
                description:
                  "Gemini-powered instant feedback on every submission. Streamed in real time.",
                color: "bg-chart-3/10 text-chart-3",
              },
              {
                icon: BarChart3,
                title: "Progress Analytics",
                description:
                  "Visual progress rings, submission scores, cohort-level insights at a glance.",
                color: "bg-chart-4/10 text-chart-4",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="group p-6 rounded-2xl border border-border bg-card hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <div className={`w-12 h-12 rounded-xl ${f.color} flex items-center justify-center mb-4`}>
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-24 px-6 bg-muted/20 border-y border-border">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">How EduFlow works</h2>
            <p className="text-muted-foreground text-base sm:text-lg">Three roles, one platform.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-10">
            {[
              {
                role: "Admin",
                badge: "bg-chart-5/15 text-chart-5",
                steps: ["Manage all users & roles", "Oversee all courses & cohorts", "Delete any content"],
              },
              {
                role: "Instructor",
                badge: "bg-primary/10 text-primary",
                steps: ["Create & publish courses", "Build cohorts & enroll learners", "Review & grade submissions"],
              },
              {
                role: "Learner",
                badge: "bg-chart-2/10 text-chart-2",
                steps: ["Join cohorts", "Complete lessons & assignments", "Receive AI + instructor feedback"],
              },
            ].map((r) => (
              <div key={r.role} className="flex flex-col gap-4">
                <Badge className={`${r.badge} border-0 w-fit text-sm px-3 py-1`}>{r.role}</Badge>
                {r.steps.map((s, i) => (
                  <div key={s} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-border flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <p className="text-sm text-muted-foreground">{s}</p>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Loved by educators</h2>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[
              {
                quote: "EduFlow cut our cohort admin time in half. The AI feedback is genuinely useful.",
                name: "Priya S.",
                role: "Senior Instructor, CodeCraft",
              },
              {
                quote: "My learners love getting instant feedback at 2 AM. Game-changer for async cohorts.",
                name: "Marcus T.",
                role: "Curriculum Lead, DevPath Academy",
              },
              {
                quote: "Clean UI, solid role system. I finally have visibility into what every learner is doing.",
                name: "Anjali R.",
                role: "EdTech Ops Manager",
              },
            ].map((t) => (
              <div key={t.name} className="p-6 rounded-2xl border border-border bg-card">
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-chart-4 text-chart-4" />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                <div>
                  <div className="font-medium text-sm">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 bg-primary text-primary-foreground">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to transform your EdTech?</h2>
          <p className="text-primary-foreground/80 text-base sm:text-lg mb-8">
            Join thousands of instructors already using EduFlow.
          </p>
          <Button size="lg" variant="secondary" className="h-12 px-8 text-base gap-2" asChild>
            <Link href="/register">
              Create your free account <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-border bg-muted/20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-foreground">EduFlow</span>
          </div>
          <div>
            Built by{" "}
            <span className="font-medium text-foreground">Saurabh Tiwari</span>
            {" · "}
            <a href="https://github.com/yourusername" className="hover:text-foreground transition-colors">
              GitHub
            </a>
            {" · "}
            <a href="https://linkedin.com/in/yourusername" className="hover:text-foreground transition-colors">
              LinkedIn
            </a>
          </div>
          <div>© 2026 EduFlow. House of Edtech Assignment.</div>
        </div>
      </footer>
    </div>
  );
}
