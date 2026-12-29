import { useState, type FormEvent, type ReactNode } from "react"
import { Link, useLocation } from "react-router-dom"
import { ArrowRight, CalendarCheck, Check, Eye, FileLock2, KeyRound, Loader2, Lock, Quote, ServerCog, ShieldCheck, UsersRound } from "lucide-react"

import { cn } from "@/lib/utils"

import { Btn, Container, CtaBand, Kicker, SectionTitle, SiteLayout } from "./site"

function PageHero({ kicker, title, body, children }: { kicker: string; title: ReactNode; body: string; children?: ReactNode }) {
  return (
    <section className="border-b border-[#E6E9F0] bg-[linear-gradient(180deg,#F3F6FC,#fff)] pb-20 pt-16">
      <Container>
        <Kicker>{kicker}</Kicker>
        <h1 className="mk-display mk-balance mt-4 max-w-[900px] text-[40px] font-extrabold leading-[1.08] sm:text-[56px]">{title}</h1>
        <p className="mt-5 max-w-[680px] text-[18px] leading-[1.65] text-[#5B6478]">{body}</p>
        {children}
      </Container>
    </section>
  )
}

export function AboutPage() {
  const principles: [string, string][] = [
    ["Teachers stay in charge", "The AI drafts; teachers decide. Nothing reaches a student until a teacher has published it."],
    ["Your syllabus, not the internet's", "Every lesson and answer comes from the notes an institution uploads, with sources shown."],
    ["Built for Indian classrooms", "Board-pattern tests, rupee pricing, 13 languages and phones as the main device."],
    ["Fast enough to use in class", "Courses in seconds and notes indexed in under a minute, measured on modest hardware."],
  ]
  return (
    <SiteLayout>
      <PageHero kicker="About ClassKit" title="Teachers teach once. Every student learns at their own pace." body="ClassKit started from a simple observation: teachers already write excellent notes, but students only get them in class. We turn those notes into lessons, practice and answers that are available to every student, all the time." />
      <section className="py-24">
        <Container className="grid gap-14 lg:grid-cols-[1fr_1.2fr]">
          <SectionTitle kicker="What we believe" title="Four principles behind every feature" />
          <ol className="divide-y divide-[#E6E9F0] border-y border-[#E6E9F0]">
            {principles.map(([t, d], i) => (
              <li key={t} className="grid gap-3 py-7 sm:grid-cols-[64px_1fr]">
                <span className="mk-display mk-tabular text-[28px] font-extrabold text-[#0058DB]">0{i + 1}</span>
                <span><span className="mk-display block text-[21px] font-bold">{t}</span><span className="mt-1.5 block text-[16px] leading-relaxed text-[#5B6478]">{d}</span></span>
              </li>
            ))}
          </ol>
        </Container>
      </section>
      <section className="bg-[#0A1630] py-24 text-white">
        <Container className="grid items-center gap-12 lg:grid-cols-[auto_1fr]">
          <Quote className="size-14 text-[#8CB6FF]" strokeWidth={1.3} />
          <p className="mk-display mk-balance max-w-[960px] text-[28px] font-bold leading-[1.3] sm:text-[36px]">
            The best tutor for a student is their own teacher. ClassKit makes that teacher's notes available at eleven at night, in the student's own language.
          </p>
        </Container>
      </section>
      <CtaBand />
    </SiteLayout>
  )
}

export function SecurityPage() {
  const items: [typeof Lock, string, string][] = [
    [UsersRound, "Each institution is separate", "Every school or institute is its own space. Notes, students, tests and results are never shared across institutions."],
    [KeyRound, "Roles and access per subject", "Admins, managers, teachers and students have different permissions, and access is granted subject by subject."],
    [Eye, "Answers only from your notes", "The AI tutor searches only the notes of the subject being asked about, and shows the file and pages it used."],
    [FileLock2, "Private uploads", "Uploaded notes are visible only to people with access to that subject. Admins can remove any document."],
    [ShieldCheck, "Teacher review before release", "Generated courses, tests and papers start as drafts and are published by a teacher."],
    [ServerCog, "Usage visible to admins", "AI usage is metered per institution and shown on the Billing & Usage page."],
  ]
  return (
    <SiteLayout>
      <PageHero kicker="Security & privacy" title="Your notes and your students' data stay your institution's" body="ClassKit is designed so that each institution controls who sees what, and so that every AI answer can be traced back to its source." />
      <section className="py-24">
        <Container>
          <div className="grid gap-px overflow-hidden rounded-2xl border border-[#E6E9F0] bg-[#E6E9F0] md:grid-cols-2 lg:grid-cols-3">
            {items.map(([Icon, t, d]) => (
              <div key={t} className="bg-white p-8">
                <span className="flex size-11 items-center justify-center rounded-xl bg-[#EAF1FE] text-[#0058DB]"><Icon className="size-5" /></span>
                <p className="mk-display mt-5 text-[19px] font-bold">{t}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-[#5B6478]">{d}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-[#F6F8FB] p-8">
            <div>
              <p className="mk-display text-[21px] font-bold">Need a security review for your institution?</p>
              <p className="mt-1.5 text-[15px] text-[#5B6478]">Get in touch and we'll walk your IT team through how data is handled.</p>
            </div>
            <Btn to="/demo">Contact us <ArrowRight className="size-4" /></Btn>
          </div>
        </Container>
      </section>
    </SiteLayout>
  )
}

const TYPES = [["school", "School"], ["coaching", "Coaching institute"], ["college", "College"], ["tutor", "Independent tutor"]]
const ROLES = [["principal", "Principal / Director"], ["admin", "School administrator"], ["owner", "Coaching institute owner"], ["teacher", "Teacher"], ["other", "Other"]]
const SIZES = ["Under 100", "100–500", "500–2,000", "2,000–10,000", "10,000+"]

export function DemoPage() {
  const { pathname } = useLocation()
  const [form, setForm] = useState({ name: "", email: "", phone: "", institution: "", institution_type: "school", role: "principal", city: "", students: "100–500", message: "", website: "" })
  const [state, setState] = useState<"idle" | "sending" | "done">("idle")
  const [error, setError] = useState<string | null>(null)
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function submit(e: FormEvent) {
    e.preventDefault()
    setState("sending")
    setError(null)
    try {
      const r = await fetch("/api/leads/demo/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, source_path: pathname }) })
      if (r.status === 429) throw new Error("Too many requests from this network. Please try again in an hour.")
      if (!r.ok) {
        const d = await r.json().catch(() => ({}))
        const first = Object.values(d as Record<string, string[]>)[0]
        throw new Error(Array.isArray(first) ? first[0] : "Please check the form and try again.")
      }
      setState("done")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.")
      setState("idle")
    }
  }

  const field = "h-12 w-full rounded-[10px] border border-[#CBD3E1] bg-white px-4 text-[15px] outline-none transition placeholder:text-[#9AA3B5] focus:border-[#0058DB] focus:ring-4 focus:ring-[#0058DB]/10"
  return (
    <SiteLayout>
      <section className="bg-[linear-gradient(180deg,#F3F6FC,#fff)] py-16 lg:py-20">
        <Container className="grid gap-14 lg:grid-cols-[1fr_520px]">
          <div>
            <Kicker>Book a demo</Kicker>
            <h1 className="mk-display mk-balance mt-4 text-[40px] font-extrabold leading-[1.08] sm:text-[52px]">See ClassKit with your own notes</h1>
            <p className="mt-5 max-w-[540px] text-[18px] leading-[1.65] text-[#5B6478]">A 20-minute call with our team. Bring a chapter you're teaching and we'll turn it into a course, a mock test and a working AI tutor while you watch.</p>
            <ul className="mt-10 space-y-5">
              {[
                ["A walkthrough for your institution", "Schools, coaching institutes and tutors each see the parts that matter to them."],
                ["Your notes, live", "We upload one of your PDFs and draft a course and a test from it."],
                ["Rollout and pricing", "How to get teachers and students started, and which plan fits."],
              ].map(([t, d]) => (
                <li key={t} className="flex gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#EAF1FE] text-[#0058DB]"><Check className="size-4" strokeWidth={3} /></span>
                  <span><span className="block text-[16.5px] font-semibold">{t}</span><span className="mt-0.5 block text-[15px] text-[#5B6478]">{d}</span></span>
                </li>
              ))}
            </ul>
            <p className="mt-10 text-[15px] text-[#5B6478]">Prefer to explore on your own? <Link to="/onboard" className="font-semibold text-[#0058DB]">Start free</Link> in under ten minutes.</p>
          </div>

          <div className="rounded-[24px] border border-[#E6E9F0] bg-white p-7 shadow-[0_32px_64px_-32px_rgba(11,19,36,0.3)] sm:p-9">
            {state === "done" ? (
              <div className="py-10 text-center">
                <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#E8F7EE] text-[#16A34A]"><CalendarCheck className="size-7" /></span>
                <p className="mk-display mt-6 text-[26px] font-bold">Thank you, {form.name.split(" ")[0]}</p>
                <p className="mx-auto mt-3 max-w-[360px] text-[15.5px] leading-relaxed text-[#5B6478]">We've received your request for {form.institution}. Our team will call you to schedule the demo.</p>
                <Btn to="/" variant="secondary" className="mt-8">Back to home</Btn>
              </div>
            ) : (
              <form onSubmit={submit} className="grid gap-4">
                <p className="mk-display text-[21px] font-bold">Tell us about your institution</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Label text="Full name"><input required className={field} value={form.name} onChange={set("name")} autoComplete="name" /></Label>
                  <Label text="Phone"><input required className={field} value={form.phone} onChange={set("phone")} inputMode="tel" autoComplete="tel" placeholder="+91" /></Label>
                </div>
                <Label text="Work email"><input required type="email" className={field} value={form.email} onChange={set("email")} autoComplete="email" /></Label>
                <Label text="Institution name"><input required className={field} value={form.institution} onChange={set("institution")} autoComplete="organization" /></Label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Label text="Institution type"><select className={field} value={form.institution_type} onChange={set("institution_type")}>{TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Label>
                  <Label text="Your role"><select className={field} value={form.role} onChange={set("role")}>{ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Label text="City"><input className={field} value={form.city} onChange={set("city")} autoComplete="address-level2" /></Label>
                  <Label text="Number of students"><select className={field} value={form.students} onChange={set("students")}>{SIZES.map((s) => <option key={s}>{s}</option>)}</select></Label>
                </div>
                <Label text="Anything we should know? (optional)">
                  <textarea rows={3} className={cn(field, "h-auto py-3")} value={form.message} onChange={set("message")} placeholder="Boards, classes or exams you teach" />
                </Label>
                <input tabIndex={-1} aria-hidden autoComplete="off" className="absolute -left-[9999px] h-0 w-0 opacity-0" value={form.website} onChange={set("website")} name="website" />
                {error ? <p className="rounded-lg bg-[#FDECEC] px-4 py-3 text-[14px] text-[#B42318]">{error}</p> : null}
                <button type="submit" disabled={state === "sending"} className="mt-2 inline-flex h-14 items-center justify-center gap-2 rounded-[10px] bg-[#0058DB] text-[16px] font-semibold text-white transition hover:bg-[#004BC0] disabled:opacity-70">
                  {state === "sending" ? <Loader2 className="size-5 animate-spin" /> : null} Request a demo
                </button>
                <p className="text-center text-[12.5px] text-[#8A93A6]">We'll only use these details to contact you about ClassKit.</p>
              </form>
            )}
          </div>
        </Container>
      </section>
    </SiteLayout>
  )
}

function Label({ text, children }: { text: string; children: ReactNode }) {
  return (
    <label className="grid gap-1.5">
      <span className="text-[13.5px] font-medium text-[#3D4658]">{text}</span>
      {children}
    </label>
  )
}
