import { useEffect, useRef, useState, type ReactNode } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ArrowDown, ArrowUpRight, Plus } from "lucide-react"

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

/* Editorial palette: warm paper, warm ink, ClassKit blue for action, amber marker for emphasis. */
const C = {
  paper: "#F6F3EE",
  paper2: "#EFEAE2",
  ink: "#1A1714",
  muted: "#6B645C",
  rule: "rgba(26,23,20,0.12)",
  night: "#12110F",
}

const FONT_HREF =
  "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"

const serif = "ck-serif"
const mono = "ck-mono"
const FONT_CSS = `.ck-sans{font-family:Inter,ui-sans-serif,system-ui,sans-serif}.ck-serif{font-family:"Instrument Serif",Georgia,serif;font-weight:400}.ck-mono{font-family:"JetBrains Mono",ui-monospace,monospace}`

const NUMBERS: [string, string][] = [
  ["12s", "to draft a three-lesson course from a chapter"],
  ["22s", "to read and index a 40-page PDF of notes"],
  ["13", "languages students can ask questions in"],
  ["₹0", "to start, for up to five teachers and students"],
]

const INDEX: [string, string][] = [
  ["Homework", "Photos or typed answers, with a suggested mark you confirm."],
  ["Flashcards", "Spaced repetition decks generated from the notes."],
  ["Question papers", "Sectioned papers exported to PDF or Word, with the key."],
  ["Doubts inbox", "Questions the notes can't answer go to the teacher."],
  ["Class insights", "Accuracy by topic for every student, in one table."],
  ["Lectures", "Live class links, recordings, transcripts, attendance."],
  ["Parent portal", "A read-only view of a child's tests and homework."],
  ["Installable", "Runs in the browser; adds to a phone's home screen."],
]

const FAQ: [string, string][] = [
  ["Where do the answers come from?", "Only from the notes your school uploads to that subject. Each answer lists the file and pages it used. If the notes don't cover a question, ClassKit says so and passes it to the teacher."],
  ["Can teachers change what the AI writes?", "Yes. Courses and tests start as drafts. Edit any lesson, question or answer, regenerate it, or delete it before a student sees anything."],
  ["Do students need to install an app?", "No. It runs in the browser on any phone or laptop, and can be added to the home screen like an app."],
  ["What kind of notes work?", "PDF, Word and PowerPoint, including scanned pages. A 40-page chapter is usually ready in under a minute."],
  ["Is our data shared with other schools?", "No. Each school is separate, and people only see the subjects they've been given."],
]

export function LandingPage() {
  const navigate = useNavigate()
  const [plans, setPlans] = useState<PublicPlan[] | null>(null)

  useEffect(() => {
    if (!document.querySelector(`link[href="${FONT_HREF}"]`)) {
      const l = document.createElement("link")
      l.rel = "stylesheet"
      l.href = FONT_HREF
      document.head.appendChild(l)
    }
    const prevBg = document.body.style.background
    document.body.style.background = C.paper
    // Plain fetch (no auth header) so a stale saved token can't turn this public call into a 401.
    fetch("/api/billing/plans/")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { plans: PublicPlan[] }) => setPlans(d.plans))
      .catch(() => setPlans([]))
    return () => {
      document.body.style.background = prevBg
    }
  }, [])

  return (
    <div className="ck-sans min-h-svh antialiased" style={{ background: C.paper, color: C.ink }}>
      <style>{FONT_CSS}</style>
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b backdrop-blur-md" style={{ borderColor: C.rule, background: "rgba(246,243,238,0.85)" }}>
        <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-10 px-6">
          <BrandLogo size={26} wordmarkClassName="text-[19px] font-medium text-[#1A1714]" />
          <nav className="hidden items-center gap-8 text-[14px] md:flex" style={{ color: C.muted }}>
            <a href="#how" className="transition hover:text-[#1A1714]">How it works</a>
            <a href="#pricing" className="transition hover:text-[#1A1714]">Pricing</a>
            <a href="#faq" className="transition hover:text-[#1A1714]">Questions</a>
          </nav>
          <div className="ml-auto flex items-center gap-5">
            <Link to="/login" className="text-[14px] font-medium">Sign in</Link>
            <Link to="/onboard" className="hidden rounded-full bg-[#1A1714] px-5 py-2.5 text-[14px] font-medium text-[#F6F3EE] transition hover:bg-black sm:inline-flex">
              Create a school
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-[1240px] px-6 pt-16 md:pt-24">
        <Eyebrow>For schools and coaching centres · CBSE, ICSE and state boards</Eyebrow>
        <h1 className={cn(serif, "mt-6 max-w-[1050px] text-[clamp(3.4rem,8.6vw,7.6rem)] leading-[0.95] tracking-[-0.025em] [text-wrap:balance]")}>
          Your notes, <em className="italic text-[#0058db]">taught again</em> after the bell.
        </h1>
        <div className="mt-10 grid gap-10 md:grid-cols-[1fr_auto] md:items-end">
          <p className="max-w-[540px] text-[18px] leading-[1.65]" style={{ color: C.muted }}>
            Upload a chapter. ClassKit turns it into five-minute lessons, mock tests and flashcards, and answers students' doubts at night from the same pages. Teachers check everything before it goes out.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <button type="button" onClick={() => navigate("/onboard")} className="group inline-flex items-center gap-2 rounded-full bg-[#0058db] px-7 py-3.5 text-[15px] font-medium text-white transition hover:bg-[#0049b8]">
              Create a free school <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
            <a href="#how" className="inline-flex items-center gap-2 text-[15px] font-medium underline decoration-[1.5px] underline-offset-[6px]" style={{ textDecorationColor: C.rule }}>
              See how it works <ArrowDown className="size-4" />
            </a>
          </div>
        </div>

        {/* Product */}
        <div className="relative mt-16 md:mt-20">
          <div className="overflow-hidden rounded-[22px] border bg-white p-2 shadow-[0_40px_80px_-30px_rgba(26,23,20,0.35)]" style={{ borderColor: C.rule }}>
            <img src="/landing/desk-chat.webp" width={1400} height={1113} alt="ClassKit answering a calculus question with written-out maths and page references to the notes" className="hidden h-auto w-full rounded-[16px] md:block" />
            <img src="/landing/phone-quiz.webp" width={640} height={1385} alt="A lesson quiz on a phone" className="mx-auto block h-auto w-full max-w-[320px] rounded-[16px] md:hidden" />
          </div>
          <div className="absolute -bottom-10 -right-2 hidden w-[23%] max-w-[270px] overflow-hidden rounded-[30px] border-[6px] border-[#1A1714] bg-white shadow-[0_30px_60px_-20px_rgba(26,23,20,0.5)] md:block lg:-right-8">
            <img src="/landing/phone-quiz.webp" width={640} height={1385} alt="A lesson quiz on a phone showing the correct answer and why" className="block h-auto w-full" />
          </div>
        </div>
      </section>

      {/* Numbers */}
      <section className="mx-auto mt-20 max-w-[1240px] px-6 md:mt-28">
        <div className="grid grid-cols-2 gap-px border-y lg:grid-cols-4" style={{ borderColor: C.rule, background: C.rule }}>
          {NUMBERS.map(([n, label], i) => (
            <Reveal key={n} delay={i * 70} className={cn("py-8 pr-4 sm:px-6 sm:py-9", i % 2 === 1 && "pl-5")} style={{ background: C.paper }}>
              <p className={cn(serif, "text-[48px] leading-none tracking-[-0.02em] sm:text-[64px]")}>{n}</p>
              <p className="mt-3 max-w-[220px] text-[13.5px] leading-snug sm:text-[14px]" style={{ color: C.muted }}>{label}</p>
            </Reveal>
          ))}
        </div>
        <p className={cn(mono, "mt-3 text-[11px] uppercase tracking-[0.12em]")} style={{ color: C.muted }}>Measured on a two-core laptop with real school notes</p>
      </section>

      {/* How it works */}
      <div id="how" className="scroll-mt-16">
        <Chapter
          n="01"
          label="Courses"
          title={<>A chapter becomes a <em className="italic">short course</em></>}
          body="Choose the notes and say what to cover. You get three to twelve short lessons, each with a few questions and revision cards. Lessons can unlock in order or stay open for revision. Edit anything, then publish."
          media={<Frame src="/landing/desk-editor.webp" w={1400} h={908} alt="Teacher view of a three-lesson course with lesson order and style settings" />}
        />
        <Chapter
          flip
          n="02"
          label="Practice"
          title={<>Five minutes a day, <em className="italic">on their phone</em></>}
          body="Read a short explanation, answer four questions, see why each answer is right. Exam prep kits count down the days to the paper. Finished lessons build a streak."
          media={
            <div className="flex items-start justify-center gap-5 rounded-[22px] px-6 py-12" style={{ background: C.paper2 }}>
              <PhoneFrame src="/landing/phone-path.webp" alt="A student's revision course with an exam countdown" className="w-[44%] max-w-[240px]" />
              <PhoneFrame src="/landing/phone-learn.webp" alt="A lesson explanation on a phone" className="mt-14 w-[44%] max-w-[240px]" />
            </div>
          }
        />
      </div>

      {/* Tutor: the one dark section */}
      <section className="relative mt-10 overflow-hidden text-[#F2EEE8]" style={{ background: C.night }}>
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.05] mix-blend-screen" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")" }} />
        <div className="relative mx-auto grid max-w-[1240px] gap-14 px-6 py-20 md:py-28 lg:grid-cols-[6fr_6fr] lg:items-center">
          <Reveal>
            <Eyebrow dark>03 · Tutor</Eyebrow>
            <blockquote className={cn(serif, "mt-6 text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.08] tracking-[-0.015em]")}>
              “I didn't understand the fifth question. Can you explain it in simple terms?”
            </blockquote>
            <p className="mt-6 max-w-[460px] text-[17px] leading-[1.65] text-[#F2EEE8]/65">
              The questions students ask at eleven at night, when no teacher is around. ClassKit answers from your notes only, writes the maths out properly, and cites the file and page for every claim.
            </p>
            <p className={cn(mono, "mt-8 text-[12px] uppercase tracking-[0.12em] text-[#F2EEE8]/45")}>Hindi · Marathi · Tamil · Bengali · Telugu · +8 more</p>
          </Reveal>
          <Reveal delay={120}>
            <figure className="mx-auto max-w-[560px]">
              <div className="overflow-hidden rounded-[18px] border border-white/10 bg-white/[0.03] p-2 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.8)]">
                <img src="/landing/chat-detail.webp" width={1000} height={1281} alt="A ClassKit answer proving that differentiable functions are continuous, with five page citations" loading="lazy" decoding="async" className="h-auto w-full rounded-[12px]" />
              </div>
              <figcaption className="ck-mono mt-4 text-[11px] uppercase tracking-[0.12em] text-[#F2EEE8]/45">Unedited answer · Class 12 Maths, Chapter 5 notes</figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <Chapter
        n="04"
        label="Mock tests"
        title={<>Tests in the pattern <em className="italic">your board</em> uses</>}
        body="Set the number of objective and written questions, the marks and the time. Objective answers are marked the moment a student submits. Written answers get a suggested score that the teacher confirms."
        media={<Frame src="/landing/desk-test.webp" w={1400} h={1113} alt="A 40-question maths mock test with answers marked" />}
      />

      {/* Index of everything else */}
      <section className="mx-auto max-w-[1240px] px-6 pb-20 pt-6 md:pb-28">
        <div className="grid gap-10 lg:grid-cols-[4fr_8fr]">
          <div>
            <Eyebrow>05 · Also in the box</Eyebrow>
            <h2 className={cn(serif, "mt-5 text-[clamp(2.4rem,4vw,3.4rem)] leading-[1.02] tracking-[-0.015em]")}>Everything else a school runs on.</h2>
          </div>
          <ol className="grid border-t sm:grid-cols-2 sm:gap-x-12" style={{ borderColor: C.rule }}>
            {INDEX.map(([t, d], i) => (
              <li key={t} className="flex gap-5 border-b py-5" style={{ borderColor: C.rule }}>
                <span className={cn(mono, "pt-0.5 text-[12px]")} style={{ color: C.muted }}>{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <p className="font-medium">{t}</p>
                  <p className="mt-1 text-[14.5px] leading-relaxed" style={{ color: C.muted }}>{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-16 border-t" style={{ borderColor: C.rule, background: C.paper2 }}>
        <div className="mx-auto max-w-[1240px] px-6 py-20 md:py-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <Eyebrow>Pricing</Eyebrow>
              <h2 className={cn(serif, "mt-5 text-[clamp(2.6rem,5vw,4.2rem)] leading-none tracking-[-0.02em]")}>Priced per school, <em className="italic">not per student.</em></h2>
            </div>
            <p className="text-[14px]" style={{ color: C.muted }}>Billed monthly, in rupees.</p>
          </div>
          {plans === null ? (
            <p className="mt-12 text-sm" style={{ color: C.muted }}>Loading plans…</p>
          ) : plans.length ? (
            <div className="mt-14 grid border-t md:grid-cols-3" style={{ borderColor: C.ink }}>
              {plans.map((p, i) => (
                <Plan key={p.code} plan={p} previous={plans[i - 1]?.name} featured={i === 1} first={i === 0} onPick={() => navigate("/onboard")} />
              ))}
            </div>
          ) : (
            <button type="button" className="mt-10 rounded-full bg-[#0058db] px-7 py-3.5 text-[15px] font-medium text-white" onClick={() => navigate("/onboard")}>Start on the free plan</button>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto grid max-w-[1240px] scroll-mt-16 gap-10 px-6 py-20 md:py-28 lg:grid-cols-[4fr_8fr]">
        <div>
          <Eyebrow>Questions</Eyebrow>
          <h2 className={cn(serif, "mt-5 text-[clamp(2.4rem,4vw,3.4rem)] leading-[1.02] tracking-[-0.015em]")}>What principals ask us first.</h2>
        </div>
        <Faq />
      </section>

      {/* Close */}
      <section className="border-t" style={{ borderColor: C.rule }}>
        <div className="mx-auto max-w-[1240px] px-6 pb-10 pt-24">
          <div className="flex flex-wrap items-end justify-between gap-10">
            <h2 className={cn(serif, "max-w-[800px] text-[clamp(3rem,7vw,6rem)] leading-[0.95] tracking-[-0.025em]")}>
              Try it with <em className="italic text-[#0058db]">one chapter.</em>
            </h2>
            <div className="flex flex-wrap gap-4 pb-3">
              <Link to="/onboard" className="inline-flex items-center gap-2 rounded-full bg-[#0058db] px-7 py-3.5 text-[15px] font-medium text-white transition hover:bg-[#0049b8]">
                Create a free school <ArrowUpRight className="size-4" />
              </Link>
              <Link to="/join" className="inline-flex items-center rounded-full border px-7 py-3.5 text-[15px] font-medium transition hover:bg-[#EFEAE2]" style={{ borderColor: C.ink }}>
                I have a join code
              </Link>
            </div>
          </div>

          <footer className="mt-24 flex flex-wrap items-center justify-between gap-4 border-t pt-6 text-[13px]" style={{ borderColor: C.rule, color: C.muted }}>
            <span className={mono}>© {new Date().getFullYear()} CLASSKIT</span>
            <div className="flex gap-6">
              <a href="#how" className="hover:text-[#1A1714]">How it works</a>
              <a href="#pricing" className="hover:text-[#1A1714]">Pricing</a>
              <Link to="/login" className="hover:text-[#1A1714]">Sign in</Link>
              <Link to="/join" className="hover:text-[#1A1714]">Join a school</Link>
            </div>
          </footer>
          <p aria-hidden className={cn(serif, "pointer-events-none mt-8 select-none text-center text-[clamp(5rem,22vw,20rem)] leading-[0.8] tracking-[-0.04em] text-[#1A1714]/[0.06]")}>ClassKit</p>
        </div>
      </section>
    </div>
  )
}

function Eyebrow({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return <p className={cn(mono, "text-[12px] uppercase tracking-[0.14em]", dark ? "text-[#F2EEE8]/50" : "text-[#6B645C]")}>{children}</p>
}

function Chapter({ n, label, title, body, media, flip }: { n: string; label: string; title: ReactNode; body: string; media: ReactNode; flip?: boolean }) {
  return (
    <section className="mx-auto grid max-w-[1240px] items-center gap-10 px-6 py-14 md:py-24 lg:grid-cols-[5fr_7fr] lg:gap-20">
      <Reveal className={cn(flip && "lg:order-2")}>
        <div className="flex items-baseline gap-4">
          <span className={cn(serif, "text-[88px] leading-none tracking-[-0.03em] text-[#1A1714]/[0.12]")}>{n}</span>
          <Eyebrow>{label}</Eyebrow>
        </div>
        <h2 className={cn(serif, "mt-3 text-[clamp(2.4rem,4vw,3.5rem)] leading-[1.02] tracking-[-0.015em] [text-wrap:balance]")}>{title}</h2>
        <p className="mt-5 max-w-[460px] text-[17px] leading-[1.65]" style={{ color: C.muted }}>{body}</p>
      </Reveal>
      <Reveal delay={120} className={cn(flip && "lg:order-1")}>{media}</Reveal>
    </section>
  )
}

function Frame({ src, w, h, alt }: { src: string; w: number; h: number; alt: string }) {
  return (
    <div className="overflow-hidden rounded-[22px] border bg-white p-2 shadow-[0_30px_60px_-30px_rgba(26,23,20,0.3)]" style={{ borderColor: C.rule }}>
      <img src={src} width={w} height={h} alt={alt} loading="lazy" decoding="async" className="h-auto w-full rounded-[14px]" />
    </div>
  )
}

function PhoneFrame({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-[28px] border-[5px] border-[#1A1714] bg-white shadow-[0_24px_48px_-16px_rgba(26,23,20,0.4)]", className)}>
      <img src={src} width={640} height={1385} alt={alt} loading="lazy" decoding="async" className="block h-auto w-full" />
    </div>
  )
}

function Plan({ plan, previous, featured, first, onPick }: { plan: PublicPlan; previous?: string; featured: boolean; first: boolean; onPick: () => void }) {
  const features = plan.features.filter((f) => !f.startsWith("Everything in"))
  return (
    <div className={cn("flex flex-col py-10 md:px-8", !first && "border-t md:border-l md:border-t-0", first && "md:pl-0")} style={{ borderColor: C.rule }}>
      <div className="flex items-center justify-between">
        <p className={cn(mono, "text-[12px] uppercase tracking-[0.14em]")}>{plan.name}</p>
        {featured ? <span className={cn(mono, "rounded-full bg-[#1A1714] px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-[#F6F3EE]")}>Recommended</span> : null}
      </div>
      <p className={cn(serif, "mt-6 text-[72px] leading-none tracking-[-0.03em]")}>
        {plan.is_paid ? `₹${plan.price_inr_monthly.toLocaleString("en-IN")}` : "Free"}
      </p>
      <p className="mt-3 text-[14px]" style={{ color: C.muted }}>
        {plan.max_users ? `Up to ${plan.max_users.toLocaleString("en-IN")} people` : "Unlimited people"} · {plan.max_buckets} subjects{plan.is_paid ? " · per month" : ""}
      </p>
      <button
        type="button"
        onClick={onPick}
        className={cn("mt-8 rounded-full px-6 py-3 text-[14px] font-medium transition", featured ? "bg-[#0058db] text-white hover:bg-[#0049b8]" : "border hover:bg-[#F6F3EE]")}
        style={featured ? undefined : { borderColor: C.ink }}
      >
        {plan.is_paid ? `Choose ${plan.name}` : "Start free"}
      </button>
      <p className={cn(mono, "mt-9 text-[11px] uppercase tracking-[0.12em]")} style={{ color: C.muted }}>{previous ? `${previous}, plus` : "Includes"}</p>
      <ul className="mt-3">
        {features.map((f) => (
          <li key={f} className="border-b py-2.5 text-[15px]" style={{ borderColor: C.rule }}>{f}</li>
        ))}
      </ul>
    </div>
  )
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <ul className="border-t" style={{ borderColor: C.ink }}>
      {FAQ.map(([q, a], i) => (
        <li key={q} className="border-b" style={{ borderColor: C.rule }}>
          <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-6 py-6 text-left text-[19px]">
            {q}
            <Plus className={cn("size-5 shrink-0 transition duration-300", open === i && "rotate-45")} />
          </button>
          <div className={cn("grid transition-[grid-template-rows] duration-300", open === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
            <p className="max-w-[640px] overflow-hidden pb-0 leading-[1.7]" style={{ color: C.muted }}>
              <span className="block pb-7">{a}</span>
            </p>
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Fade-and-rise on first scroll into view. Respects reduced-motion. */
function Reveal({ children, className, delay = 0, style }: { children: ReactNode; className?: string; delay?: number; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setShown(true)
        io.disconnect()
      }
    }, { rootMargin: "0px 0px -8% 0px" })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      className={cn("transition-[opacity,transform] duration-700 ease-out", shown ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0", className)}
      style={{ transitionDelay: `${delay}ms`, ...style }}
    >
      {children}
    </div>
  )
}
