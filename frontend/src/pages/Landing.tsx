import { useEffect, useState, type ReactNode } from "react"
import { Link, useNavigate } from "react-router-dom"
import {
  BarChart3,
  BookOpenCheck,
  Check,
  ClipboardList,
  FileText,
  GraduationCap,
  Languages,
  Layers,
  MessageSquareText,
  NotebookPen,
  Smartphone,
  Upload,
  Users,
  Video,
  Wand2,
  type LucideIcon,
} from "lucide-react"

import { BrandLogo } from "@/components/BrandLogo"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type PublicPlan = {
  code: string
  name: string
  price_inr_monthly: number
  max_buckets: number
  max_users: number
  features: string[]
  is_paid: boolean
}

const FEATURES: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: GraduationCap, title: "Courses & prep kits", body: "The AI turns a chapter into bite-sized lessons: a short explanation, quick questions and flashcards. Prep kits add an exam countdown." },
  { icon: MessageSquareText, title: "AI tutor on your notes", body: "Students ask anything and get answers only from what you taught, with the page it came from. Unanswered questions go to the teacher." },
  { icon: ClipboardList, title: "Mock tests", body: "Generate timed tests from notes or past papers. Objective answers mark themselves; written answers get a suggested score you confirm." },
  { icon: NotebookPen, title: "Homework", body: "Assign work, collect photos or typed answers, and review AI-suggested marks before returning them." },
  { icon: Layers, title: "Flashcards", body: "Spaced repetition brings each card back just before it's forgotten. Decks are generated from notes in seconds." },
  { icon: FileText, title: "Question papers", body: "Build papers with sections from a question bank, then export to PDF or Word with an answer key." },
  { icon: BarChart3, title: "Weak-topic insights", body: "See which topics a class is struggling with and send a revision test in one click." },
  { icon: Video, title: "Lectures & attendance", body: "Run lectures with the notes beside you, record and transcribe them, and take attendance from who joined." },
]

const ROLES: { icon: LucideIcon; title: string; points: string[] }[] = [
  { icon: BookOpenCheck, title: "Teachers", points: ["Courses, tests and slides drafted from your notes", "Edit everything before students see it", "Doubts inbox and class insights"] },
  { icon: GraduationCap, title: "Students", points: ["Short lessons with instant feedback", "XP, streaks and badges (teachers can switch to a calm look)", "An AI tutor that sticks to the syllabus"] },
  { icon: Users, title: "Parents & school leaders", points: ["Read-only parent portal for each child", "Roles and access per subject", "Plans, usage and AI cost in one place"] },
]

const FAQ: { q: string; a: string }[] = [
  { q: "Does the AI make things up?", a: "Answers and lessons are built only from the notes uploaded to that subject. If the notes don't cover a question, ClassKit says so and routes it to a teacher instead of guessing." },
  { q: "Do students need to install anything?", a: "No. ClassKit runs in any browser. On phones and laptops it can also be installed like an app from the browser, with no app store needed." },
  { q: "Which languages are supported?", a: "Students can ask in English and 12 Indian languages, including Hindi, Marathi, Bengali, Tamil and Telugu, and get answers in the same language." },
  { q: "Is each school's data kept separate?", a: "Yes. Every school is its own space, and teachers and students only see the subjects they've been given access to." },
]

export function LandingPage() {
  const navigate = useNavigate()
  const [plans, setPlans] = useState<PublicPlan[] | null>(null)

  useEffect(() => {
    // Plain fetch (no auth header) so a stale saved token can't turn this public call into a 401.
    fetch("/api/billing/plans/")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { plans: PublicPlan[] }) => setPlans(d.plans))
      .catch(() => setPlans([]))
  }, [])

  return (
    <div className="min-h-svh bg-[#f7f9fc] text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <BrandLogo size={30} wordmarkClassName="text-lg text-brand" />
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#how" className="hover:text-foreground">How it works</a>
            <a href="#pricing" className="hover:text-foreground">Pricing</a>
            <a href="#faq" className="hover:text-foreground">FAQ</a>
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => navigate("/login")}>Sign in</Button>
            <Button className="hidden sm:inline-flex" onClick={() => navigate("/onboard")}>Start free</Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(ellipse 70% 60% at 15% 10%, #d6e4f9 0%, transparent 60%), radial-gradient(ellipse 50% 50% at 90% 30%, #fdecc8 0%, transparent 55%)" }}
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-14 md:grid-cols-[1.1fr_1fr] md:pt-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-white/80 px-3 py-1 text-xs font-medium text-brand">
              <Wand2 className="size-3.5" /> AI built on your own class notes
            </p>
            <h1 className="mt-5 font-display text-4xl leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
              Turn class notes into courses students <span className="text-brand">actually finish</span>.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Upload your notes once. ClassKit builds bite-sized lessons, quizzes, mock tests and flashcards from them, and gives every student an AI tutor that sticks to what you taught.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" onClick={() => navigate("/onboard")}>Create your school, free</Button>
              <Button size="lg" variant="outline" onClick={() => navigate("/join")}>Join with a code</Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              No card needed · Free plan for up to 5 users · Already using ClassKit?{" "}
              <Link to="/login" className="font-medium text-brand">Sign in</Link>
            </p>
          </div>
          <HeroMock />
        </div>
      </section>

      {/* Proof points */}
      <section className="border-y border-border/60 bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-8 sm:grid-cols-3">
          <Point icon={BookOpenCheck} title="Grounded in your notes" body="Every answer and lesson links back to the page it came from." />
          <Point icon={Languages} title="13 languages" body="Students ask in English, Hindi, Tamil, Bengali and more." />
          <Point icon={Smartphone} title="Works on any phone" body="Runs in the browser and installs like an app." />
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
        <SectionTitle kicker="Everything in one place" title="From notes to learning, without the busywork" />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-2xl border border-border/70 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md">
              <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <f.icon className="size-5" />
              </span>
              <h3 className="mt-4 font-medium">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-20 bg-white py-20">
        <div className="mx-auto max-w-6xl px-5">
          <SectionTitle kicker="How it works" title="Up and running in an afternoon" />
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            <Step n={1} icon={Upload} title="Upload your notes" body="PDFs, Word, PowerPoint or scanned pages, organised by subject. They're ready in minutes." />
            <Step n={2} icon={Wand2} title="Let the AI draft" body="Courses, prep kits, mock tests and flashcards, written only from your notes. Review and edit, then publish." />
            <Step n={3} icon={BarChart3} title="Students learn, you see it" body="Students work through short lessons on any device. You see who's finished and which topics need revision." />
          </ol>
        </div>
      </section>

      {/* Roles */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <SectionTitle kicker="Built for the whole school" title="One place for teachers, students and parents" />
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {ROLES.map((r) => (
            <div key={r.title} className="rounded-2xl border border-border/70 bg-white p-6">
              <r.icon className="size-6 text-brand" />
              <h3 className="mt-3 text-lg font-medium">{r.title}</h3>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {r.points.map((p) => (
                  <li key={p} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-brand" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-20 bg-white py-20">
        <div className="mx-auto max-w-6xl px-5">
          <SectionTitle kicker="Pricing" title="Start free. Upgrade when your school grows." />
          {plans === null ? (
            <p className="mt-10 text-center text-sm text-muted-foreground">Loading plans…</p>
          ) : plans.length ? (
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {plans.map((p, i) => (
                <PlanCard key={p.code} plan={p} highlight={i === 1} onPick={() => navigate("/onboard")} />
              ))}
            </div>
          ) : (
            <div className="mt-10 text-center">
              <Button onClick={() => navigate("/onboard")}>Start with the free plan</Button>
            </div>
          )}
          <p className="mt-6 text-center text-xs text-muted-foreground">Prices in INR per school per month. Every plan includes courses, the AI tutor and mock tests.</p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-5 py-20">
        <SectionTitle kicker="FAQ" title="Questions schools ask" />
        <div className="mt-10 space-y-3">
          {FAQ.map((f) => (
            <details key={f.q} className="group rounded-2xl border border-border/70 bg-white p-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                {f.q}
                <span className="text-xl leading-none text-muted-foreground transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-5 pb-20">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-brand px-6 py-14 text-center text-white">
          <h2 className="font-display text-3xl tracking-tight sm:text-4xl">Give every student a tutor that knows your syllabus</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/80">Set up your school in a few minutes. Invite teachers and students with a join code.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/onboard" className={cn(buttonVariants({ size: "lg" }), "bg-white text-brand hover:bg-white/90")}>Create your school</Link>
            <Link to="/join" className={cn(buttonVariants({ size: "lg", variant: "outline" }), "border-white/40 bg-transparent text-white hover:bg-white/10")}>Join with a code</Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/60 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-sm text-muted-foreground">
          <BrandLogo size={24} wordmarkClassName="text-base text-brand" />
          <p>Making learning easy · © {new Date().getFullYear()} ClassKit</p>
          <div className="flex gap-4">
            <Link to="/login" className="hover:text-foreground">Sign in</Link>
            <Link to="/join" className="hover:text-foreground">Join</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

function SectionTitle({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-medium uppercase tracking-[0.14em] text-brand">{kicker}</p>
      <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">{title}</h2>
    </div>
  )
}

function Point({ icon: Icon, title, body }: { icon: LucideIcon; title: string; body: string }) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 size-5 shrink-0 text-brand" />
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{body}</p>
      </div>
    </div>
  )
}

function Step({ n, icon: Icon, title, body }: { n: number; icon: LucideIcon; title: string; body: string }) {
  return (
    <li className="relative rounded-2xl border border-border/70 bg-[#f7f9fc] p-6">
      <span className="absolute right-5 top-5 font-display text-4xl text-brand/15">{n}</span>
      <Icon className="size-6 text-brand" />
      <h3 className="mt-4 text-lg font-medium">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
    </li>
  )
}

function PlanCard({ plan, highlight, onPick }: { plan: PublicPlan; highlight: boolean; onPick: () => void }) {
  return (
    <div className={cn("flex flex-col rounded-2xl border bg-white p-6", highlight ? "border-brand shadow-lg ring-1 ring-brand/30" : "border-border/70")}>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">{plan.name}</h3>
        {highlight ? <span className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand">Most popular</span> : null}
      </div>
      <p className="mt-3">
        <span className="font-display text-4xl">{plan.is_paid ? `₹${plan.price_inr_monthly.toLocaleString("en-IN")}` : "Free"}</span>
        {plan.is_paid ? <span className="text-sm text-muted-foreground"> /month</span> : null}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        {plan.max_users ? `Up to ${plan.max_users.toLocaleString("en-IN")} users` : "Unlimited users"} · {plan.max_buckets} subjects
      </p>
      <ul className="mt-5 flex-1 space-y-2 text-sm">
        {plan.features.map((f) => (
          <li key={f} className="flex gap-2">
            <Check className="mt-0.5 size-4 shrink-0 text-brand" />
            {f}
          </li>
        ))}
      </ul>
      <Button className="mt-6" variant={highlight ? "default" : "outline"} onClick={onPick}>
        {plan.is_paid ? `Start with ${plan.name}` : "Start free"}
      </Button>
    </div>
  )
}

/** Static product illustration: a student's course path with a quiz moment. */
function HeroMock(): ReactNode {
  return (
    <div className="relative mx-auto mb-12 w-full max-w-md" aria-hidden>
      <div className="rounded-3xl border border-border/70 bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Accountancy · Class 12</p>
          <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700">⏰ Exam in 12 days</span>
        </div>
        <p className="mt-1 font-display text-2xl">Partnership: Board Revision</p>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-2/3 rounded-full bg-amber-400" />
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">2/3 lessons · ⚡ 20 XP · 🔥 4-day streak</p>
        <ul className="mt-4 space-y-2">
          {[
            ["⭐", "Meaning of partnership", "4/4 correct"],
            ["⭐", "The partnership deed", "3/4 correct"],
            ["3", "Guarantee of profits", "4 questions"],
          ].map(([icon, title, sub], i) => (
            <li key={title} className={cn("flex items-center gap-3 rounded-2xl border p-2.5", i === 2 ? "border-brand/40 bg-brand-soft/40" : "border-border/70")}>
              <span className={cn("flex size-9 items-center justify-center rounded-full text-sm font-semibold", i < 2 ? "bg-amber-400 text-white" : "bg-white text-brand ring-2 ring-brand")}>{icon}</span>
              <div>
                <p className="text-sm font-medium">{title}</p>
                <p className="text-xs text-muted-foreground">{sub}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="absolute -bottom-16 -left-2 w-56 rounded-2xl border border-border/70 bg-white p-3 shadow-lg sm:-left-10">
        <p className="text-xs font-medium">C's share at 3:2:1 of ₹60,000?</p>
        <div className="mt-2 space-y-1.5 text-xs">
          <p className="rounded-lg border border-border px-2 py-1.5">₹15,000</p>
          <p className="flex items-center justify-between rounded-lg border-2 border-brand bg-brand-soft px-2 py-1.5 font-medium text-brand">
            ₹10,000 <Check className="size-3.5" />
          </p>
        </div>
        <p className="mt-2 text-[11px] font-medium text-brand">Nice one! 🎯 +10 XP</p>
      </div>
    </div>
  )
}
