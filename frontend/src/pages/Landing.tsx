import { useEffect, useState, type ReactNode } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Check, ChevronDown } from "lucide-react"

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

const ALSO = [
  ["Homework", "Collect photos or typed answers. You get a suggested mark and confirm it."],
  ["Flashcards", "Decks made from the notes. Cards come back when they're about to be forgotten."],
  ["Question papers", "Build a paper section by section and export it to PDF or Word with the key."],
  ["Doubts inbox", "Questions the notes can't answer land here for the teacher."],
  ["Class insights", "Accuracy by topic for each student, from tests and practice."],
  ["Lectures", "Live class links, recordings, transcripts and attendance."],
  ["Parent portal", "A read-only view of their child's tests and homework."],
  ["13 languages", "Students can ask in Hindi, Marathi, Tamil, Bengali and more."],
]

const FAQ: { q: string; a: string }[] = [
  { q: "Where do the answers come from?", a: "Only from the notes your school uploads to that subject. Each answer lists the file and pages it used. If the notes don't cover a question, ClassKit says so and passes it to the teacher." },
  { q: "Can I change what the AI writes?", a: "Yes. Courses and tests start as drafts. You can edit any lesson, question or answer, rewrite it, or delete it before students see anything." },
  { q: "Do students need to install an app?", a: "No. It runs in the browser on any phone or laptop. Students who use it daily can add it to their home screen." },
  { q: "What kind of notes work?", a: "PDF, Word and PowerPoint files, including scanned pages. A 40-page chapter is usually ready in under a minute." },
  { q: "Which plan should we start on?", a: "The free plan is enough for a few teachers to try it with one class. Most schools move to Standard when they add more classes." },
  { q: "Is our data shared with other schools?", a: "No. Each school is separate, and teachers and students only see the subjects they've been given." },
]

const btn = "inline-flex items-center justify-center rounded-full px-6 py-2.5 text-[15px] font-medium transition"
const btnPrimary = cn(btn, "bg-brand text-white hover:bg-[#0a4fc4]")
const btnSecondary = cn(btn, "border border-slate-300 text-brand hover:border-slate-400 hover:bg-slate-50")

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
    <div className="min-h-svh bg-white text-[#1f1f1f]">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-10 px-5">
          <BrandLogo size={28} wordmarkClassName="text-[20px] text-[#444]" />
          <nav className="hidden items-center gap-7 text-[15px] text-[#444] md:flex">
            <a href="#product" className="hover:text-black">Product</a>
            <a href="#pricing" className="hover:text-black">Pricing</a>
            <a href="#faq" className="hover:text-black">FAQ</a>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <Link to="/login" className="px-2 text-[15px] font-medium text-brand">Sign in</Link>
            <Link to="/onboard" className={cn(btnPrimary, "hidden px-5 py-2 sm:inline-flex")}>Create a school</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-[1200px] px-5 pt-16 md:pt-24">
        <div className="max-w-[640px]">
          <h1 className="text-[44px] font-normal leading-[1.1] tracking-[-0.02em] sm:text-[60px]">Turn your class notes into lessons and tests</h1>
          <p className="mt-6 max-w-[560px] text-lg leading-[1.6] text-[#555]">
            Upload a chapter. ClassKit drafts a short course, a mock test and flashcards from it, and answers students' questions from the same notes. Nothing reaches students until a teacher has checked it.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => navigate("/onboard")} className={btnPrimary}>Create a free school</button>
            <Link to="/join" className={btnSecondary}>I have a join code</Link>
          </div>
          <p className="mt-4 text-sm text-[#666]">Free for up to 5 users. No card needed.</p>
        </div>

        <div className="relative mt-14 pb-10 md:mt-16">
          <Shot src="/landing/desk-chat.webp" w={1400} h={1113} alt="ClassKit chat answering a calculus question with page references from the class notes" className="hidden md:mr-24 md:block" eager />
          <div className="flex justify-center rounded-3xl bg-[#f1f4f9] py-8 md:contents">
            <Phone src="/landing/phone-quiz.webp" alt="A lesson quiz on a phone showing the correct answer and its explanation" className="w-[240px] md:absolute md:-bottom-2 md:right-0 md:w-[230px] lg:w-[260px]" eager />
          </div>
        </div>
      </section>

      {/* Product */}
      <div id="product" className="scroll-mt-20">
        <Feature
          kicker="Courses"
          title="A chapter becomes a short course"
          body="Choose the notes and say what to cover. You get three to twelve short lessons, each with a few questions and revision cards. Lessons can unlock in order or stay open for revision. Edit anything, then publish to the class."
          media={<Shot src="/landing/desk-editor.webp" w={1400} h={908} alt="Teacher view of a three-lesson course with settings for lesson order and style" />}
        />
        <Feature
          flip
          kicker="For students"
          title="Five minutes at a time, on their phone"
          body="Read a short explanation, answer a few questions, and see why each answer is right. Exam prep kits show how many days are left. Students who finish lessons build a streak."
          media={
            <div className="flex justify-center gap-5 rounded-3xl bg-[#f1f4f9] px-6 py-10">
              <Phone src="/landing/phone-path.webp" alt="A student's revision course with an exam countdown and progress" className="w-[44%] max-w-[250px]" />
              <Phone src="/landing/phone-learn.webp" alt="A lesson explanation on a phone" className="mt-10 w-[44%] max-w-[250px]" />
            </div>
          }
        />
        <Feature
          kicker="Mock tests"
          title="Tests in the pattern your board uses"
          body="Set the number of objective and written questions, marks and time. Objective answers are marked as soon as a student submits. Written answers get a suggested score that the teacher confirms."
          media={<Shot src="/landing/desk-test.webp" w={1400} h={1113} alt="A 40-question maths mock test with marked answers" />}
        />
      </div>

      {/* Also included */}
      <section className="border-t border-slate-200">
        <div className="mx-auto max-w-[1200px] px-5 py-20">
          <h2 className="text-[32px] font-normal tracking-[-0.01em]">Also included</h2>
          <dl className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {ALSO.map(([t, d]) => (
              <div key={t}>
                <dt className="font-medium">{t}</dt>
                <dd className="mt-1.5 text-[15px] leading-relaxed text-[#555]">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-20 bg-[#f8f9fb]">
        <div className="mx-auto max-w-[1200px] px-5 py-20">
          <h2 className="text-[32px] font-normal tracking-[-0.01em] sm:text-[40px]">Pricing</h2>
          <p className="mt-3 text-[#555]">One price per school, not per student. Billed monthly in rupees.</p>
          {plans === null ? (
            <p className="mt-10 text-sm text-[#666]">Loading plans…</p>
          ) : plans.length ? (
            <div className="mt-10 grid overflow-hidden rounded-2xl border border-slate-200 bg-white md:grid-cols-3">
              {plans.map((p, i) => (
                <PlanColumn key={p.code} plan={p} previous={plans[i - 1]?.name} first={i === 0} onPick={() => navigate("/onboard")} />
              ))}
            </div>
          ) : (
            <button type="button" className={cn(btnPrimary, "mt-8")} onClick={() => navigate("/onboard")}>Start on the free plan</button>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-20 lg:grid-cols-[320px_1fr]">
          <h2 className="text-[32px] font-normal tracking-[-0.01em] sm:text-[40px]">Questions</h2>
          <FaqList />
        </div>
      </section>

      <section className="border-t border-slate-200">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-6 px-5 py-14">
          <p className="text-[28px] font-normal tracking-[-0.01em]">Try it with one chapter.</p>
          <div className="flex gap-3">
            <Link to="/onboard" className={btnPrimary}>Create a free school</Link>
            <Link to="/login" className={btnSecondary}>Sign in</Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-[#f8f9fb]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-[#666]">
          <BrandLogo size={22} wordmarkClassName="text-base text-[#444]" />
          <div className="flex flex-wrap gap-6">
            <a href="#product" className="hover:text-black">Product</a>
            <a href="#pricing" className="hover:text-black">Pricing</a>
            <a href="#faq" className="hover:text-black">FAQ</a>
            <Link to="/join" className="hover:text-black">Join a school</Link>
          </div>
          <span>© {new Date().getFullYear()} ClassKit</span>
        </div>
      </footer>
    </div>
  )
}

function Feature({ kicker, title, body, media, flip }: { kicker: string; title: string; body: string; media: ReactNode; flip?: boolean }) {
  return (
    <section className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 py-16 md:grid-cols-[5fr_7fr] md:gap-16 md:py-24">
      <div className={cn(flip && "md:order-2")}>
        <p className="text-sm font-medium text-brand">{kicker}</p>
        <h2 className="mt-3 text-[30px] font-normal leading-[1.2] tracking-[-0.01em] sm:text-[36px]">{title}</h2>
        <p className="mt-4 text-[17px] leading-[1.65] text-[#555]">{body}</p>
      </div>
      <div className={cn(flip && "md:order-1")}>{media}</div>
    </section>
  )
}

/** A real screenshot of the desktop app on a soft backdrop. */
function Shot({ src, w, h, alt, className, eager }: { src: string; w: number; h: number; alt: string; className?: string; eager?: boolean }) {
  return (
    <div className={cn("rounded-3xl bg-[#f1f4f9] p-3 sm:p-6", className)}>
      <img src={src} width={w} height={h} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" className="h-auto w-full rounded-xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)]" />
    </div>
  )
}

/** A real phone screenshot in a thin device frame. */
function Phone({ src, alt, className, eager }: { src: string; alt: string; className?: string; eager?: boolean }) {
  return (
    <div className={cn("overflow-hidden rounded-[28px] border-[5px] border-[#1f1f1f] bg-white shadow-[0_12px_32px_rgba(0,0,0,0.18)]", className)}>
      <img src={src} width={640} height={1385} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" className="block h-auto w-full" />
    </div>
  )
}

function PlanColumn({ plan, previous, first, onPick }: { plan: PublicPlan; previous?: string; first: boolean; onPick: () => void }) {
  const features = plan.features.filter((f) => !f.startsWith("Everything in"))
  return (
    <div className={cn("flex flex-col p-7", !first && "border-t border-slate-200 md:border-l md:border-t-0")}>
      <h3 className="text-xl font-medium">{plan.name}</h3>
      <p className="mt-3 text-[32px] font-normal">
        {plan.is_paid ? `₹${plan.price_inr_monthly.toLocaleString("en-IN")}` : "₹0"}
        <span className="text-base text-[#666]">{plan.is_paid ? " / month" : ""}</span>
      </p>
      <p className="text-sm text-[#666]">
        {plan.max_users ? `Up to ${plan.max_users.toLocaleString("en-IN")} users` : "Unlimited users"}, {plan.max_buckets} subjects
      </p>
      <button type="button" onClick={onPick} className={cn(first ? btnPrimary : btnSecondary, "mt-6 w-full")}>
        {plan.is_paid ? `Choose ${plan.name}` : "Start free"}
      </button>
      <p className="mt-7 text-sm font-medium">{previous ? `Everything in ${previous}, plus` : "Includes"}</p>
      <ul className="mt-3 space-y-2.5 text-[15px] text-[#444]">
        {features.map((f) => (
          <li key={f} className="flex gap-2.5">
            <Check className="mt-1 size-4 shrink-0 text-[#666]" />
            {f}
          </li>
        ))}
      </ul>
    </div>
  )
}

function FaqList() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <ul className="border-t border-slate-200">
      {FAQ.map((f, i) => (
        <li key={f.q} className="border-b border-slate-200">
          <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 py-5 text-left text-[18px]">
            {f.q}
            <ChevronDown className={cn("size-5 shrink-0 text-[#666] transition", open === i && "rotate-180")} />
          </button>
          {open === i ? <p className="-mt-1 max-w-[680px] pb-6 leading-[1.65] text-[#555]">{f.a}</p> : null}
        </li>
      ))}
    </ul>
  )
}
