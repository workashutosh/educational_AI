import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, Check, FileSearch, FileText, Quote, Send, ShieldCheck, UserRoundCheck } from "lucide-react"

import { cn } from "@/lib/utils"

import { FEATURES, GOALS, MORE_FEATURES, ROLES, SHOTS, STATS, type Feature } from "./content"
import { Btn, Container, CtaBand, DeskShot, FaqList, Kicker, PhoneShot, Reveal, SectionTitle, SiteLayout } from "./site"

type PublicPlan = { code: string; name: string; price_inr_monthly: number; max_buckets: number; max_users: number; features: string[]; is_paid: boolean }

const SHOWCASE = ["courses", "ai-tutor", "mock-tests", "insights"]

export function LandingPage() {
  return (
    <SiteLayout>
      <Hero />
      <Goals />
      <Showcase />
      <Stats />
      <Roles />
      <Everything />
      <Trust />
      <MobileApp />
      <PricingTeaser />
      <section className="bg-[#F6F8FB] py-24">
        <Container className="grid gap-12 lg:grid-cols-[380px_1fr]">
          <SectionTitle kicker="FAQ" title="Questions institutions ask first" body={<>Something else? <Link to="/demo" className="font-semibold text-[#0058DB]">Talk to us</Link>.</>} />
          <FaqList />
        </Container>
      </section>
      <CtaBand />
    </SiteLayout>
  )
}

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-[#E6E9F0]">
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: "radial-gradient(#D5DDEA 1px, transparent 1px)", backgroundSize: "22px 22px", maskImage: "linear-gradient(180deg, rgba(0,0,0,.55), transparent 70%)" }} />
      <Container className="relative grid items-center gap-14 pb-20 pt-14 lg:grid-cols-[1fr_1.05fr] lg:pb-24 lg:pt-20">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-[#D6E2F7] bg-white px-3 py-1.5 text-[13px] font-medium text-[#27324A]">
            <span className="size-2 rounded-full bg-[#16A34A]" /> For schools, coaching institutes and tutors
          </p>
          <h1 className="mk-display mk-balance mt-6 text-[42px] font-extrabold leading-[1.06] sm:text-[56px] lg:text-[64px]">
            Turn every chapter into lessons, tests and a <span className="text-[#0058DB]">24×7 tutor</span>
          </h1>
          <ul className="mt-7 space-y-3 text-[17px] text-[#3D4658]">
            {["Courses drafted from your own notes in seconds", "Mock tests in your board's or exam's pattern", "Doubts answered in 13 Indian languages, with page citations"].map((t) => (
              <li key={t} className="flex gap-3">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#EAF1FE] text-[#0058DB]"><Check className="size-3.5" strokeWidth={3} /></span>
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-wrap gap-3">
            <Btn to="/onboard" size="lg">Start free <ArrowRight className="size-4" /></Btn>
            <Btn to="/demo" variant="secondary" size="lg">Book a demo</Btn>
          </div>
          <p className="mt-5 text-[14px] text-[#6B7486]">Free for up to 5 users · No card required · Set up in 10 minutes</p>
        </div>

        <div className="relative lg:pl-4">
          <div className="hidden lg:block">
            <DeskShot shot={SHOTS.chat} eager className="lg:mr-[-40px]" />
            <PhoneShot shot={SHOTS.quiz} eager className="absolute -bottom-10 -left-8 w-[30%] max-w-[210px]" />
            <div className="absolute -top-6 right-[-20px] flex items-center gap-3 rounded-xl border border-[#E6E9F0] bg-white px-4 py-3 shadow-[0_16px_32px_-16px_rgba(11,19,36,0.3)]">
              <span className="flex size-9 items-center justify-center rounded-lg bg-[#E8F7EE] text-[#16A34A]"><Check className="size-5" strokeWidth={3} /></span>
              <span>
                <span className="block text-[13px] font-semibold">Answered from your notes</span>
                <span className="mk-tabular block text-[12px] text-[#6B7486]">5 sources cited · Class 12 Maths, Ch. 5</span>
              </span>
            </div>
          </div>
          <div className="flex justify-center lg:hidden">
            <PhoneShot shot={SHOTS.quiz} eager className="w-[72%] max-w-[300px]" />
          </div>
        </div>
      </Container>
    </section>
  )
}

function Goals() {
  return (
    <section className="py-24">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle kicker="Every syllabus" title="Built for the boards and exams your students sit" body="ClassKit works from your own notes, so it follows your syllabus exactly, whichever board or entrance exam you teach for." />
          <Btn to="/solutions/schools" variant="secondary">See solutions <ArrowRight className="size-4" /></Btn>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {GOALS.map((g, i) => (
            <Reveal key={g.name} delay={(i % 4) * 60}>
              <Link to={g.to} className="group flex h-full flex-col rounded-2xl border border-[#E6E9F0] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#0058DB]/40 hover:shadow-[0_20px_40px_-24px_rgba(0,88,219,0.45)] sm:p-6">
                <g.icon className="size-8 text-[#0058DB]" strokeWidth={1.6} />
                <p className="mk-display mt-4 text-[17px] font-bold leading-tight sm:mt-6 sm:text-[20px]">{g.name}</p>
                <p className="mt-1 text-[13.5px] text-[#6B7486]">{g.sub}</p>
                <ArrowRight className="mt-4 hidden size-4 text-[#9AA3B5] transition group-hover:translate-x-1 group-hover:text-[#0058DB] sm:block" />
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}

function Showcase() {
  const items = SHOWCASE.map((s) => FEATURES.find((f) => f.slug === s) as Feature)
  const [active, setActive] = useState(0)
  const f = items[active]
  const visual = f.slug === "insights" ? null : f.slug === "courses" ? "phones" : "desk"
  return (
    <section id="platform" className="scroll-mt-20 bg-[#F6F8FB] py-24">
      <Container>
        <SectionTitle center kicker="The platform" title="One platform from the first lesson to the final exam" />
        <div className="mt-14 grid gap-8 lg:grid-cols-[340px_1fr]">
          <div role="tablist" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {items.map((it, i) => (
              <button
                key={it.slug}
                type="button"
                role="tab"
                aria-selected={i === active}
                onClick={() => setActive(i)}
                className={cn(
                  "flex shrink-0 items-start gap-3.5 rounded-xl border p-4 text-left transition lg:w-full",
                  i === active ? "border-[#0058DB] bg-white shadow-[0_12px_28px_-18px_rgba(0,88,219,0.6)]" : "border-transparent hover:bg-white/70",
                )}
              >
                <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", i === active ? "bg-[#0058DB] text-white" : "bg-[#EAF1FE] text-[#0058DB]")}>
                  <it.icon className="size-5" />
                </span>
                <span>
                  <span className="block text-[16px] font-semibold">{it.name}</span>
                  <span className="mt-0.5 hidden text-[13.5px] leading-snug text-[#5B6478] lg:block">{it.menu}</span>
                </span>
              </button>
            ))}
          </div>

          <div key={f.slug} className="grid overflow-hidden rounded-[24px] border border-[#E6E9F0] bg-white lg:grid-cols-[1fr_1.25fr]">
            <div className="flex flex-col p-8 lg:p-10">
              <p className="mk-display text-[26px] font-bold leading-tight">{f.title}</p>
              <p className="mt-4 text-[16px] leading-[1.65] text-[#5B6478]">{f.intro}</p>
              <ul className="mt-6 space-y-3">
                {f.points.slice(0, 3).map(([t, d]) => (
                  <li key={t} className="flex gap-3 text-[15px]">
                    <Check className="mt-0.5 size-5 shrink-0 text-[#16A34A]" strokeWidth={2.5} />
                    <span><span className="font-semibold">{t}.</span> <span className="text-[#5B6478]">{d}</span></span>
                  </li>
                ))}
              </ul>
              <Link to={`/product/${f.slug}`} className="mt-auto inline-flex items-center gap-1.5 pt-8 text-[15px] font-semibold text-[#0058DB]">
                Explore {f.name.toLowerCase()} <ArrowRight className="size-4" />
              </Link>
            </div>
            <div className="relative flex min-h-[340px] items-end justify-center overflow-hidden bg-[linear-gradient(160deg,#EAF1FE,#F6F8FB)] px-6 pt-10">
              {visual === "phones" ? (
                <div className="flex gap-4">
                  <PhoneShot shot={SHOTS.path} className="w-[180px] translate-y-6" />
                  <PhoneShot shot={SHOTS.learn} className="w-[180px] translate-y-14" />
                </div>
              ) : visual === "desk" && f.shot ? (
                <DeskShot shot={f.slug === "ai-tutor" ? SHOTS.chatDetail : f.shot} className="w-[105%] translate-x-10 translate-y-6 rounded-b-none" />
              ) : (
                <TopicBars />
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}

/** Illustrative topic-accuracy table; labelled as an example, not a screenshot. */
function TopicBars() {
  const rows: [string, number][] = [["Partnership deed", 86], ["Interest on capital", 64], ["Guarantee of profits", 41], ["Goodwill", 72]]
  return (
    <div className="mb-10 w-full max-w-[420px] rounded-2xl border border-[#E6E9F0] bg-white p-6 shadow-[0_24px_48px_-24px_rgba(11,19,36,0.3)]">
      <div className="flex items-center justify-between">
        <p className="text-[14px] font-semibold">Class 12 B · topic accuracy</p>
        <span className="rounded bg-[#F3F6FC] px-2 py-0.5 text-[11px] font-medium text-[#6B7486]">Example</span>
      </div>
      <ul className="mt-5 space-y-4">
        {rows.map(([t, v]) => (
          <li key={t}>
            <div className="flex justify-between text-[13.5px]"><span>{t}</span><span className="mk-tabular font-semibold">{v}%</span></div>
            <div className="mt-1.5 h-2 rounded-full bg-[#EEF1F6]"><div className={cn("h-full rounded-full", v < 50 ? "bg-[#E5484D]" : v < 70 ? "bg-[#FFB020]" : "bg-[#16A34A]")} style={{ width: `${v}%` }} /></div>
          </li>
        ))}
      </ul>
      <p className="mt-5 inline-flex rounded-lg bg-[#0058DB] px-3.5 py-2 text-[13px] font-semibold text-white">Assign revision test</p>
    </div>
  )
}

function Stats() {
  return (
    <section className="bg-[#0A1630] py-20 text-white">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[1fr_2fr] lg:items-center">
          <SectionTitle light kicker="Measured, not marketed" title="Fast enough to use in the middle of a class" />
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10 lg:grid-cols-4">
            {STATS.map(([n, l], i) => (
              <Reveal key={n} delay={i * 70} className="bg-[#0A1630] p-6">
                <p className="mk-display mk-tabular text-[38px] font-extrabold leading-none sm:text-[44px]">{n}</p>
                <p className="mt-3 text-[14px] leading-snug text-white/65">{l}</p>
              </Reveal>
            ))}
          </div>
        </div>
        <p className="mt-6 text-[12.5px] text-white/40">Timings measured on a two-core laptop with real school notes.</p>
      </Container>
    </section>
  )
}

function Roles() {
  return (
    <section className="py-24">
      <Container>
        <SectionTitle center kicker="For the whole institution" title="Everyone gets what they need, and only that" />
        <div className="mt-14 grid overflow-hidden rounded-[24px] border border-[#E6E9F0] lg:grid-cols-3">
          {ROLES.map((r, i) => (
            <Reveal key={r.name} delay={i * 80} className={cn("p-8 lg:p-10", i > 0 && "border-t border-[#E6E9F0] lg:border-l lg:border-t-0", i === 1 && "bg-[#F6F8FB]")}>
              <r.icon className="size-8 text-[#0058DB]" strokeWidth={1.6} />
              <p className="mk-display mt-5 text-[22px] font-bold">{r.name}</p>
              <ul className="mt-5 space-y-3">
                {r.points.map((p) => (
                  <li key={p} className="flex gap-3 text-[15px] text-[#3D4658]">
                    <Check className="mt-0.5 size-5 shrink-0 text-[#0058DB]" strokeWidth={2.5} />
                    {p}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}

function Everything() {
  return (
    <section className="border-y border-[#E6E9F0] bg-[#F6F8FB] py-24">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle kicker="Everything included" title="Twelve tools. One login. One bill." />
          <Btn to="/pricing" variant="secondary">Compare plans <ArrowRight className="size-4" /></Btn>
        </div>
        <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-[#E6E9F0] bg-[#E6E9F0] sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <Link key={f.slug} to={`/product/${f.slug}`} className="group bg-white p-6 transition hover:bg-[#FBFCFE]">
              <f.icon className="size-6 text-[#0058DB]" />
              <p className="mt-4 flex items-center gap-1.5 text-[16px] font-semibold">
                {f.name} <ArrowRight className="size-4 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
              </p>
              <p className="mt-1 text-[14px] leading-snug text-[#5B6478]">{f.menu}</p>
            </Link>
          ))}
          {MORE_FEATURES.map((f) => (
            <div key={f.name} className="bg-white p-6">
              <f.icon className="size-6 text-[#0058DB]" />
              <p className="mt-4 text-[16px] font-semibold">{f.name}</p>
              <p className="mt-1 text-[14px] leading-snug text-[#5B6478]">{f.body}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}

function Trust() {
  const steps: [typeof FileSearch, string, string][] = [
    [FileSearch, "Search your notes", "The question is matched against the pages of that subject's notes only."],
    [FileText, "Answer from those pages", "The answer is written from the matching pages, not from the open internet."],
    [Quote, "Cite every source", "File names and page numbers are shown under the answer."],
    [Send, "Unsure? Ask a teacher", "If the notes don't cover it, the question goes to the doubts inbox."],
  ]
  return (
    <section className="py-24">
      <Container className="grid items-center gap-14 lg:grid-cols-2">
        <div>
          <SectionTitle kicker="Trust and accuracy" title="Answers your teachers can check, line by line" body="Generic chatbots guess. ClassKit only uses the notes your institution uploads, shows where every answer came from, and keeps each institution's data separate." />
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              [ShieldCheck, "Separate by design", "Every institution is its own space."],
              [UserRoundCheck, "Access per subject", "People only see what they've been given."],
            ].map(([Icon, t, d]) => {
              const I = Icon as typeof ShieldCheck
              return (
                <div key={t as string} className="flex gap-3 rounded-xl border border-[#E6E9F0] p-4">
                  <I className="size-6 shrink-0 text-[#0058DB]" />
                  <span><span className="block text-[15px] font-semibold">{t as string}</span><span className="text-[14px] text-[#5B6478]">{d as string}</span></span>
                </div>
              )
            })}
          </div>
          <Link to="/security" className="mt-8 inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#0058DB]">Read about security <ArrowRight className="size-4" /></Link>
        </div>
        <div className="rounded-[24px] bg-[#0A1630] p-8 text-white sm:p-10">
          <Kicker light>How an answer is made</Kicker>
          <ol className="mt-6 space-y-1">
            {steps.map(([Icon, t, d], i) => (
              <li key={t} className="relative flex gap-4 pb-6 last:pb-0">
                {i < steps.length - 1 ? <span aria-hidden className="absolute left-5 top-11 h-[calc(100%-2.75rem)] w-px bg-white/15" /> : null}
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#8CB6FF]"><Icon className="size-5" /></span>
                <span className="pt-1">
                  <span className="block text-[16px] font-semibold">{i + 1}. {t}</span>
                  <span className="mt-1 block text-[14.5px] leading-relaxed text-white/65">{d}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  )
}

function MobileApp() {
  return (
    <section className="overflow-hidden bg-[#F6F8FB]">
      <Container className="grid items-center gap-12 pt-20 lg:grid-cols-2">
        <div className="pb-0 lg:pb-20">
          <SectionTitle kicker="On every phone" title="Students learn where they already are" body="Five-minute lessons, quizzes and flashcards designed for phones. ClassKit installs from the browser onto any Android phone or iPhone, with no app store and no large download." />
          <ul className="mt-7 grid gap-3 sm:grid-cols-2">
            {["Streaks and XP for daily practice", "Exam countdowns on prep kits", "Bottom tab bar, one-thumb use", "Installs in one tap"].map((t) => (
              <li key={t} className="flex gap-2.5 text-[15px] text-[#3D4658]"><Check className="mt-0.5 size-5 shrink-0 text-[#16A34A]" strokeWidth={2.5} />{t}</li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Btn to="/join">Join your institution</Btn>
            <Btn to="/product/courses" variant="secondary">How courses work</Btn>
          </div>
        </div>
        <div className="flex justify-center gap-5 self-end">
          <PhoneShot shot={SHOTS.path} className="w-[44%] max-w-[250px] translate-y-10 rounded-b-none border-b-0" />
          <PhoneShot shot={SHOTS.quiz} className="w-[44%] max-w-[250px] translate-y-24 rounded-b-none border-b-0" />
        </div>
      </Container>
    </section>
  )
}

function PricingTeaser() {
  const [plans, setPlans] = useState<PublicPlan[] | null>(null)
  useEffect(() => {
    // Plain fetch (no auth header) so a stale saved token can't turn this public call into a 401.
    fetch("/api/billing/plans/")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { plans: PublicPlan[] }) => setPlans(d.plans))
      .catch(() => setPlans([]))
  }, [])
  return (
    <section className="py-24">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle kicker="Pricing" title="One price per institution, not per student" body="Start free. Upgrade when you add more classes, subjects and teachers." />
          <Btn to="/pricing" variant="secondary">See full comparison <ArrowRight className="size-4" /></Btn>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {(plans ?? []).map((p, i) => (
            <div key={p.code} className={cn("flex flex-col rounded-2xl border p-7", i === 1 ? "border-[#0058DB] shadow-[0_24px_48px_-28px_rgba(0,88,219,0.6)]" : "border-[#E6E9F0]")}>
              <div className="flex items-center justify-between">
                <p className="text-[16px] font-semibold">{p.name}</p>
                {i === 1 ? <span className="rounded-full bg-[#EAF1FE] px-2.5 py-1 text-[12px] font-semibold text-[#0058DB]">Recommended</span> : null}
              </div>
              <p className="mk-display mk-tabular mt-4 text-[40px] font-extrabold leading-none">
                {p.is_paid ? `₹${p.price_inr_monthly.toLocaleString("en-IN")}` : "₹0"}
                <span className="text-[15px] font-medium text-[#6B7486]">{p.is_paid ? " /month" : ""}</span>
              </p>
              <p className="mt-2 text-[14px] text-[#6B7486]">Up to {p.max_users.toLocaleString("en-IN")} users · {p.max_buckets} subjects</p>
              <Btn to="/onboard" variant={i === 1 ? "primary" : "secondary"} className="mt-6 w-full">{p.is_paid ? `Choose ${p.name}` : "Start free"}</Btn>
            </div>
          ))}
          {plans === null ? <p className="text-[14px] text-[#6B7486]">Loading plans…</p> : null}
        </div>
      </Container>
    </section>
  )
}
