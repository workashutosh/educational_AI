import { useEffect, useRef, useState, type ReactNode } from "react"
import { Link, useNavigate } from "react-router-dom"
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  ChevronDown,
  ChevronsUpDown,
  ClipboardList,
  FileText,
  GraduationCap,
  HelpCircle,
  Layers,
  Lock,
  MessageSquareText,
  NotebookPen,
  ShieldCheck,
  Sparkles,
  Upload,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react"

import { BrandLogo } from "@/components/BrandLogo"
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

type Tool = { key: string; name: string; icon: LucideIcon; tile: string }

/** ClassKit's own tools, each with its own colour, like an app family. */
const TOOLS: Tool[] = [
  { key: "courses", name: "Courses", icon: GraduationCap, tile: "bg-blue-500" },
  { key: "tutor", name: "AI Tutor", icon: MessageSquareText, tile: "bg-emerald-500" },
  { key: "tests", name: "Mock Tests", icon: ClipboardList, tile: "bg-amber-500" },
  { key: "homework", name: "Homework", icon: NotebookPen, tile: "bg-rose-500" },
  { key: "cards", name: "Flashcards", icon: Layers, tile: "bg-violet-500" },
  { key: "papers", name: "Papers", icon: FileText, tile: "bg-sky-500" },
  { key: "lectures", name: "Lectures", icon: Video, tile: "bg-orange-500" },
  { key: "insights", name: "Insights", icon: BarChart3, tile: "bg-teal-500" },
  { key: "doubts", name: "Doubts", icon: HelpCircle, tile: "bg-pink-500" },
  { key: "parents", name: "Parents", icon: Users, tile: "bg-indigo-500" },
]
const tool = (key: string) => TOOLS.find((t) => t.key === key) as Tool

const SHOWCASE: { tool: string; title: string; body: string; mock: ReactNode }[] = [
  { tool: "courses", title: "Turn a chapter into a course in seconds", body: "Pick the notes and a topic. The AI drafts short lessons with questions and flashcards. You edit, then publish.", mock: <QuizMock /> },
  { tool: "tutor", title: "Answers that stick to your syllabus", body: "Students ask in their own words and language. Every answer shows the page of the notes it came from.", mock: <ChatMock /> },
  { tool: "tests", title: "Mock tests that mark themselves", body: "Generate timed tests from notes or past papers. Students see their score and the right answers straight away.", mock: <TestMock /> },
  { tool: "insights", title: "Spot weak topics before the exam", body: "See which topics a class is struggling with and send a revision test in one click.", mock: <InsightsMock /> },
  { tool: "cards", title: "Revision that remembers for them", body: "Spaced repetition brings each flashcard back just before it's forgotten.", mock: <CardMock /> },
]

const FAQ: { q: string; a: string }[] = [
  { q: "What's included with ClassKit?", a: "Every school gets courses and exam prep kits, the AI tutor, mock tests, flashcards and a question bank. Paid plans add homework with AI-suggested marks, question-paper export, lecture transcription and the parent portal." },
  { q: "Does the AI make things up?", a: "Answers and lessons are built only from the notes uploaded to that subject. If the notes don't cover a question, ClassKit says so and sends it to the teacher instead of guessing." },
  { q: "Which plan is right for my school?", a: "Start on the free plan to try it with a few teachers. Standard suits most schools; Pro is for larger schools that need more subjects, users and AI usage." },
  { q: "Do students need to install anything?", a: "No. ClassKit works in any browser. On phones and laptops it can also be installed like an app from the browser, with no app store needed." },
  { q: "Which languages are supported?", a: "Students can ask in English and 12 Indian languages, including Hindi, Marathi, Bengali, Tamil and Telugu, and get answers in the same language." },
  { q: "Is each school's data kept separate?", a: "Yes. Every school is its own space, and teachers and students only see the subjects they've been given access to." },
]

const pill = "inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium transition"
const pillFilled = cn(pill, "bg-brand text-white shadow-sm hover:bg-brand/90 hover:shadow")
const pillOutline = cn(pill, "border border-slate-300 bg-white text-brand hover:bg-brand-soft/60")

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
    <div className="min-h-svh bg-white text-slate-900">
      {/* Top nav */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-5">
          <BrandLogo size={30} wordmarkClassName="text-xl text-slate-800" />
          <nav className="hidden items-center gap-7 text-[15px] text-slate-600 lg:flex">
            <a href="#included" className="hover:text-slate-900">Product</a>
            <a href="#features" className="hover:text-slate-900">Features</a>
            <a href="#pricing" className="hover:text-slate-900">Pricing</a>
            <a href="#faq" className="hover:text-slate-900">FAQ</a>
          </nav>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <Link to="/login" className="px-2 text-sm font-medium text-brand hover:underline">Sign in</Link>
            <Link to="/join" className={cn(pillOutline, "hidden px-5 py-2 md:inline-flex")}>Join with code</Link>
            <Link to="/onboard" className={cn(pillFilled, "px-5 py-2")}>Start free</Link>
          </div>
        </div>
      </header>

      {/* Announcement bar */}
      <a href="#features" className="block bg-brand px-4 py-2.5 text-center text-sm text-white">
        New: exam prep kits with a countdown for every student. <span className="ml-1 underline underline-offset-2">Learn more</span>
      </a>

      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-12 pt-14 md:grid-cols-2 md:pt-20 lg:px-16">
        <div>
          <h1 className="text-5xl font-medium leading-[1.08] tracking-tight sm:text-6xl">
            The easier
            <br />
            way to learn
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-600">
            Join schools that turn their own class notes into short courses, mock tests and flashcards. Every student gets an AI tutor that sticks to what was taught.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => navigate("/onboard")} className={cn(pillFilled, "px-7 py-3 text-base")}>Create your school, free</button>
          </div>
          <p className="mt-4 text-sm text-slate-500">No card needed. Free for up to 5 users.</p>
        </div>
        <HeroMock />
      </section>

      {/* Section switcher */}
      <div className="flex justify-center px-5 pb-6">
        <nav className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-slate-200 bg-white p-1.5 text-sm shadow-sm">
          {[["#included", "What's included"], ["#features", "Features"], ["#pricing", "Plans and pricing"], ["#faq", "FAQ"]].map(([href, label], i) => (
            <a key={href} href={href} className={cn("whitespace-nowrap rounded-full px-5 py-2 transition", i === 0 ? "bg-slate-100 font-medium text-slate-900" : "text-slate-600 hover:bg-slate-50")}>
              {label}
            </a>
          ))}
        </nav>
      </div>

      {/* What's included */}
      <section id="included" className="relative scroll-mt-24 overflow-hidden py-20">
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse 60% 50% at 85% 60%, #e6ecfd 0%, transparent 65%), radial-gradient(ellipse 50% 45% at 10% 90%, #fdf0dc 0%, transparent 60%)" }} />
        <div className="relative mx-auto max-w-6xl px-5">
          <h2 className="mx-auto max-w-3xl text-center text-4xl font-medium leading-tight tracking-tight sm:text-[44px]">
            All the tools a classroom needs, built on the notes you already have.
          </h2>
          <div className="mt-14 grid gap-10 text-center md:grid-cols-3">
            <Value title="AI that knows your syllabus" body="Lessons, tests and answers come only from your school's notes, with the source page shown." />
            <Value title="Learning in small steps" body="Five-minute lessons, instant feedback, streaks and XP keep students coming back." />
            <Value title="Every school kept separate" body="Each school is its own space. People only see the subjects they've been given." />
          </div>
          <p className="mt-16 text-center text-lg font-medium">ClassKit includes:</p>
          <Carousel className="mt-6" itemsClassName="gap-2 sm:gap-4">
            {TOOLS.map((t) => (
              <a key={t.key} href="#features" className="flex w-20 shrink-0 snap-start flex-col items-center gap-2 rounded-2xl py-2 text-sm text-slate-700 hover:bg-white/70">
                <ToolIcon tool={t} size="lg" />
                {t.name}
              </a>
            ))}
          </Carousel>
        </div>
      </section>

      {/* Feature showcase */}
      <section id="features" className="scroll-mt-24 py-20">
        <h2 className="px-5 text-center text-4xl font-medium tracking-tight sm:text-[44px]">One login. So much more for every student.</h2>
        <Carousel className="mx-auto mt-14 max-w-7xl" itemsClassName="gap-5 px-5" arrowsOnTop>
          {SHOWCASE.map((s) => {
            const t = tool(s.tool)
            return (
              <article key={s.title} className="flex w-[300px] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white sm:w-[380px]">
                <div className="flex h-60 items-center justify-center bg-slate-50 p-6">{s.mock}</div>
                <div className="p-7">
                  <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-700">
                    <ToolIcon tool={t} size="xs" /> {t.name}
                  </span>
                  <h3 className="mt-4 text-2xl font-medium leading-snug">{s.title}</h3>
                  <p className="mt-2 text-slate-600">{s.body}</p>
                </div>
              </article>
            )
          })}
        </Carousel>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-24 py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="mx-auto max-w-3xl text-center text-4xl font-medium leading-tight tracking-tight sm:text-[44px]">Find the right plan for your school. Start free today.</h2>
          <p className="mt-4 text-center text-slate-600">Every plan includes courses, the AI tutor and mock tests.</p>
          <div className="mt-12 rounded-[2rem] bg-slate-100 p-3 sm:p-5">
            <div className="flex items-center gap-2 px-2 pb-4">
              {TOOLS.slice(0, 6).map((t) => (
                <ToolIcon key={t.key} tool={t} size="sm" />
              ))}
            </div>
            {plans === null ? (
              <p className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">Loading plans…</p>
            ) : plans.length ? (
              <div className="grid gap-3 rounded-2xl bg-white p-3 md:grid-cols-3 md:gap-0 md:p-2">
                {plans.map((p, i) => (
                  <PlanColumn key={p.code} plan={p} previous={plans[i - 1]?.name} highlight={i === 0} onPick={() => navigate("/onboard")} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl bg-white p-10 text-center">
                <button type="button" className={pillFilled} onClick={() => navigate("/onboard")}>Start with the free plan</button>
              </div>
            )}
            <div className="flex justify-between px-3 pt-3 text-xs text-slate-500">
              <span>Prices per school, billed monthly</span>
              <span>All prices in ₹ INR</span>
            </div>
          </div>
        </div>
      </section>

      {/* Bring your notes */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 md:grid-cols-2">
        <div>
          <h2 className="text-3xl font-medium leading-tight tracking-tight sm:text-4xl">
            Bring your notes
            <br />
            with confidence
          </h2>
          <p className="mt-5 max-w-md leading-relaxed text-slate-600">
            Upload PDFs, Word files, slides or scanned pages. ClassKit reads them in minutes, keeps them private to your school, and never mixes them with anyone else's.
          </p>
          <Link to="/onboard" className={cn(pillOutline, "mt-7")}>Set up your school</Link>
        </div>
        <ShieldArt />
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 bg-slate-50 py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-center text-4xl font-medium tracking-tight sm:text-[44px]">Find the answers you need</h2>
          <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_320px]">
            <FaqList />
            <div className="space-y-4">
              <SideCard title="New to ClassKit?" body="Create your school, upload one chapter of notes and draft your first course. It takes about ten minutes." cta="Create your school" to="/onboard" />
              <SideCard title="Already have a code?" body="Teachers and students join their school with the code their admin shares." cta="Join with code" to="/join" outline />
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-4 py-16">
        <div className="mx-auto max-w-7xl rounded-[2rem] bg-slate-100 px-6 py-16 text-center">
          <div className="flex justify-center gap-3">
            {TOOLS.slice(0, 6).map((t) => (
              <ToolIcon key={t.key} tool={t} size="sm" />
            ))}
          </div>
          <h2 className="mx-auto mt-6 max-w-md text-4xl font-medium leading-tight tracking-tight sm:text-5xl">Start your school at no cost today.</h2>
          <Link to="/onboard" className={cn(pillFilled, "mt-8")}>Create your school</Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-5 py-12">
          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
            <FooterCol title="Included tools" links={TOOLS.slice(0, 6).map((t) => [t.name, "#features"])} />
            <FooterCol title="For your school" links={[["Teachers", "#included"], ["Students", "#included"], ["Parents", "#included"], ["School leaders", "#pricing"]]} />
            <FooterCol title="Pricing" links={[["Compare plans", "#pricing"], ["Start free", "/onboard"]]} />
            <FooterCol title="Help" links={[["FAQ", "#faq"], ["Sign in", "/login"], ["Join with code", "/join"]]} />
          </div>
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 text-sm text-slate-500">
            <div className="flex items-center gap-6">
              <BrandLogo size={22} wordmarkClassName="text-base text-slate-700" />
              <span>Making learning easy</span>
            </div>
            <span>© {new Date().getFullYear()} ClassKit · English – India</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

function ToolIcon({ tool: t, size }: { tool: Tool; size: "xs" | "sm" | "lg" }) {
  const box = { xs: "size-5 rounded-md", sm: "size-8 rounded-lg", lg: "size-12 rounded-2xl" }[size]
  const ic = { xs: "size-3", sm: "size-4", lg: "size-6" }[size]
  return (
    <span className={cn("inline-flex shrink-0 items-center justify-center text-white shadow-sm", box, t.tile)}>
      <t.icon className={ic} />
    </span>
  )
}

function Value({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <h3 className="text-2xl font-medium">{title}</h3>
      <p className="mx-auto mt-3 max-w-xs leading-relaxed text-slate-600">{body}</p>
    </div>
  )
}

/** Horizontal scroller with round arrow buttons, like an app shelf. */
function Carousel({ children, className, itemsClassName, arrowsOnTop }: { children: ReactNode; className?: string; itemsClassName?: string; arrowsOnTop?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" })
  const arrow = (dir: 1 | -1) => (
    <button
      type="button"
      aria-label={dir === 1 ? "Next" : "Previous"}
      onClick={() => scroll(dir)}
      className="flex size-12 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md transition hover:bg-slate-50"
    >
      {dir === 1 ? <ArrowRight className="size-5" /> : <ArrowLeft className="size-5" />}
    </button>
  )
  if (arrowsOnTop) {
    return (
      <div className={className}>
        <div ref={ref} className={cn("flex snap-x snap-mandatory overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none]", itemsClassName)}>
          {children}
        </div>
        <div className="mt-6 flex justify-center gap-3">
          {arrow(-1)}
          {arrow(1)}
        </div>
      </div>
    )
  }
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span className="hidden sm:block">{arrow(-1)}</span>
      <div ref={ref} className={cn("flex flex-1 snap-x snap-mandatory justify-start overflow-x-auto scroll-smooth [scrollbar-width:none] lg:justify-center", itemsClassName)}>
        {children}
      </div>
      <span className="hidden sm:block">{arrow(1)}</span>
    </div>
  )
}

function PlanColumn({ plan, previous, highlight, onPick }: { plan: PublicPlan; previous?: string; highlight: boolean; onPick: () => void }) {
  const features = plan.features.filter((f) => !f.startsWith("Everything in"))
  return (
    <div className={cn("flex flex-col rounded-2xl p-5", highlight ? "border-2 border-brand" : "border border-transparent md:border-l-slate-100")}>
      <h3 className="text-2xl font-medium">{plan.name}</h3>
      <p className="mt-1 text-3xl font-medium">{plan.is_paid ? `₹${plan.price_inr_monthly.toLocaleString("en-IN")}` : "₹0"}</p>
      <p className="text-sm text-slate-500">{plan.is_paid ? "per school/month" : "free, no card needed"}</p>
      <button type="button" onClick={onPick} className={cn(highlight ? pillFilled : pillOutline, "mt-5 w-full")}>
        {plan.is_paid ? "Get started" : "Start free"}
      </button>
      <p className="mt-6 font-medium">{previous ? `All of ${previous}, and:` : `${plan.name} includes:`}</p>
      <ul className="mt-4 space-y-4 text-sm">
        <li className="flex gap-3">
          <Users className="mt-0.5 size-4 shrink-0 text-brand" />
          <span>
            <span className="font-medium">{plan.max_users ? `Up to ${plan.max_users.toLocaleString("en-IN")} users` : "Unlimited users"}</span>
            <span className="block text-slate-500">{plan.max_buckets} subjects</span>
          </span>
        </li>
        {features.map((f) => (
          <li key={f} className="flex gap-3">
            <Check className="mt-0.5 size-4 shrink-0 text-brand" />
            {f}
          </li>
        ))}
      </ul>
    </div>
  )
}

function FaqList() {
  const [open, setOpen] = useState<Set<number>>(new Set())
  const all = open.size === FAQ.length
  const toggle = (i: number) => setOpen((s) => {
    const n = new Set(s)
    if (n.has(i)) n.delete(i)
    else n.add(i)
    return n
  })
  return (
    <div>
      <div className="flex justify-end pb-3">
        <button type="button" onClick={() => setOpen(all ? new Set() : new Set(FAQ.map((_, i) => i)))} className="inline-flex items-center gap-1 text-sm font-medium text-brand">
          {all ? "Collapse all" : "Expand all"} <ChevronsUpDown className="size-4" />
        </button>
      </div>
      <ul className="border-t border-slate-200">
        {FAQ.map((f, i) => (
          <li key={f.q} className="border-b border-slate-200">
            <button type="button" onClick={() => toggle(i)} aria-expanded={open.has(i)} className="flex w-full items-center justify-between gap-4 py-6 text-left text-lg font-medium">
              {f.q}
              <ChevronDown className={cn("size-5 shrink-0 text-brand transition", open.has(i) && "rotate-180")} />
            </button>
            {open.has(i) ? <p className="-mt-2 pb-6 leading-relaxed text-slate-600">{f.a}</p> : null}
          </li>
        ))}
      </ul>
    </div>
  )
}

function SideCard({ title, body, cta, to, outline }: { title: string; body: string; cta: string; to: string; outline?: boolean }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <h3 className="text-xl font-medium">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{body}</p>
      <Link to={to} className={cn(outline ? pillOutline : pillFilled, "mt-5 px-5 py-2")}>{cta}</Link>
    </div>
  )
}

function FooterCol({ title, links }: { title: string; links: string[][] }) {
  return (
    <div>
      <p className="font-medium text-slate-800">{title}</p>
      <ul className="mt-4 space-y-3 text-sm text-slate-600">
        {links.map(([label, href]) => (
          <li key={label}>
            {href.startsWith("/") ? <Link to={href} className="hover:text-slate-900">{label}</Link> : <a href={href} className="hover:text-slate-900">{label}</a>}
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ---------- Illustrations (pure markup, no images) ---------- */

function HeroMock() {
  return (
    <div className="relative mx-auto w-full max-w-md pb-10" aria-hidden>
      <span className="absolute -left-2 top-8 z-10 hidden sm:block"><ToolIcon tool={tool("tests")} size="lg" /></span>
      <span className="absolute -right-3 top-1/2 z-10 hidden sm:block"><ToolIcon tool={tool("cards")} size="lg" /></span>
      <div className="flex justify-center pb-4">
        <span className="flex size-10 items-center justify-center rounded-full bg-brand text-white shadow-lg"><Sparkles className="size-5" /></span>
      </div>
      <div className="mx-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between">
          <p className="truncate text-xs uppercase tracking-wide text-slate-500">Accountancy · Class 12</p>
          <span className="shrink-0 whitespace-nowrap rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700">⏰ Exam in 12 days</span>
        </div>
        <p className="mt-2 text-xl font-medium">Hi Riya, ready for lesson 3?</p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full w-2/3 rounded-full bg-amber-400" />
        </div>
        <p className="mt-1.5 text-xs text-slate-500">2/3 lessons · ⚡ 20 XP · 🔥 4-day streak</p>
        <ul className="mt-4 space-y-2 text-sm">
          {["Meaning of partnership", "The partnership deed", "Guarantee of profits"].map((t, i) => (
            <li key={t} className={cn("flex items-center gap-3 rounded-xl px-3 py-2", i === 2 ? "bg-brand-soft/60 font-medium text-brand" : "bg-slate-50")}>
              <span className={cn("flex size-6 items-center justify-center rounded-full text-[11px] font-semibold", i < 2 ? "bg-amber-400 text-white" : "bg-white text-brand ring-2 ring-brand")}>{i < 2 ? "★" : 3}</span>
              {t}
            </li>
          ))}
        </ul>
      </div>
      <div className="mx-auto mt-4 flex w-64 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-400 shadow-md">
        <MessageSquareText className="size-4 text-emerald-500" /> Ask anything about your notes…
      </div>
    </div>
  )
}

function QuizMock() {
  return (
    <div className="w-full max-w-[260px] rounded-2xl bg-white p-4 text-xs shadow-md">
      <p className="font-medium">C's share at 3:2:1 of ₹60,000?</p>
      <p className="mt-3 rounded-lg border border-slate-200 px-3 py-2">₹15,000</p>
      <p className="mt-2 flex items-center justify-between rounded-lg border-2 border-brand bg-brand-soft px-3 py-2 font-medium text-brand">₹10,000 <Check className="size-3.5" /></p>
      <p className="mt-3 font-medium text-brand">Nice one! 🎯 +10 XP</p>
    </div>
  )
}

function ChatMock() {
  return (
    <div className="w-full max-w-[280px] space-y-2 text-xs">
      <p className="ml-auto w-fit rounded-2xl rounded-br-sm bg-brand px-3 py-2 text-white">What is a partnership deed?</p>
      <div className="w-fit max-w-[240px] rounded-2xl rounded-bl-sm bg-white p-3 shadow-md">
        <p>A written agreement between partners that sets out the profit ratio, capital and interest terms.</p>
        <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700"><FileText className="size-3" /> Chapter 1 · p. 4</span>
      </div>
    </div>
  )
}

function TestMock() {
  return (
    <div className="w-full max-w-[260px] rounded-2xl bg-white p-4 text-xs shadow-md">
      <div className="flex items-center justify-between">
        <p className="font-medium">Unit test: Partnership</p>
        <span className="rounded-full bg-amber-50 px-2 py-0.5 font-medium text-amber-700">⏱ 12:40</span>
      </div>
      <div className="mt-4 flex items-end gap-3">
        <p className="text-3xl font-medium">18<span className="text-base text-slate-400">/20</span></p>
        <p className="pb-1 text-emerald-600">Top 10% of class</p>
      </div>
      <div className="mt-3 grid grid-cols-10 gap-1">
        {Array.from({ length: 20 }, (_, i) => (
          <span key={i} className={cn("h-2 rounded-full", i === 6 || i === 13 ? "bg-red-300" : "bg-emerald-400")} />
        ))}
      </div>
    </div>
  )
}

function InsightsMock() {
  const rows: [string, number, string][] = [["Partnership deed", 86, "bg-emerald-400"], ["Interest on capital", 64, "bg-amber-400"], ["Guarantee of profits", 38, "bg-red-400"]]
  return (
    <div className="w-full max-w-[270px] rounded-2xl bg-white p-4 text-xs shadow-md">
      <p className="font-medium">Class 12 B · topic scores</p>
      <ul className="mt-3 space-y-2.5">
        {rows.map(([label, v, c]) => (
          <li key={label}>
            <div className="flex justify-between"><span>{label}</span><span className="text-slate-500">{v}%</span></div>
            <div className="mt-1 h-2 rounded-full bg-slate-100"><div className={cn("h-full rounded-full", c)} style={{ width: `${v}%` }} /></div>
          </li>
        ))}
      </ul>
      <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-brand px-3 py-1 font-medium text-white">Send revision test</p>
    </div>
  )
}

function CardMock() {
  return (
    <div className="relative h-36 w-56" aria-hidden>
      <div className="absolute inset-0 translate-x-3 translate-y-3 rotate-3 rounded-2xl bg-violet-200" />
      <div className="absolute inset-0 flex flex-col justify-between rounded-2xl bg-white p-4 text-xs shadow-md">
        <p className="text-[10px] uppercase tracking-wide text-violet-600">Flashcard · due today</p>
        <p className="text-sm font-medium">What happens to goodwill when a partner retires?</p>
        <div className="flex gap-1.5">
          {["Again", "Good", "Easy"].map((l, i) => (
            <span key={l} className={cn("rounded-full px-2 py-0.5", i === 1 ? "bg-violet-500 text-white" : "bg-slate-100")}>{l}</span>
          ))}
        </div>
      </div>
    </div>
  )
}

function ShieldArt() {
  return (
    <div className="relative mx-auto h-72 w-full max-w-md" aria-hidden>
      <div className="absolute left-0 top-4 space-y-4">
        {[70, 55, 80, 45, 65, 50].map((w, i) => (
          <div key={i} className="flex items-center gap-3 opacity-60">
            <span className="size-5 rounded-full bg-slate-100" />
            <span className="h-2 rounded-full bg-slate-100" style={{ width: `${w * 1.4}px` }} />
          </div>
        ))}
      </div>
      <div className="absolute left-1/2 top-1/2 flex size-44 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[2.5rem] bg-brand-soft">
        <div className="flex size-28 items-center justify-center rounded-[2rem] bg-brand text-white shadow-xl">
          <ShieldCheck className="size-14" />
        </div>
      </div>
      <span className="absolute right-10 top-6 flex size-10 items-center justify-center rounded-full bg-sky-100 text-sky-700"><Upload className="size-5" /></span>
      <span className="absolute right-2 top-24 flex size-10 items-center justify-center rounded-full bg-violet-100 text-violet-700"><Lock className="size-5" /></span>
      <div className="absolute bottom-6 right-4 flex w-56 items-center gap-2 rounded-xl bg-white px-3 py-2.5 text-xs shadow-lg">
        <span className="rounded bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">PDF</span>
        <span className="flex-1">Chapter-1-notes.pdf</span>
        <span className="font-medium text-emerald-600">Ready</span>
      </div>
    </div>
  )
}
