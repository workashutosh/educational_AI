import { Link, Navigate, useParams } from "react-router-dom"
import { ArrowRight, Check, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"

import { featureBySlug, solutionBySlug, type Feature } from "./content"
import { Btn, Container, CtaBand, DeskShot, Kicker, PhoneShot, Reveal, SectionTitle, SiteLayout } from "./site"

function Crumbs({ trail }: { trail: [string, string?][] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[13.5px] text-[#6B7486]">
      {trail.map(([label, to], i) => (
        <span key={label} className="inline-flex items-center gap-1.5">
          {i > 0 ? <ChevronRight className="size-3.5" /> : null}
          {to ? <Link to={to} className="hover:text-[#0058DB]">{label}</Link> : <span className="text-[#27324A]">{label}</span>}
        </span>
      ))}
    </nav>
  )
}

function FeatureVisual({ f, eager }: { f: Feature; eager?: boolean }) {
  if (f.shot) return <DeskShot shot={f.shot} eager={eager} />
  // No screenshot yet for this tool: a typographic panel listing what it does.
  return (
    <div className="relative overflow-hidden rounded-[24px] bg-[#0A1630] p-10 text-white">
      <f.icon className="size-12 text-[#8CB6FF]" strokeWidth={1.4} />
      <ol className="mt-8 space-y-5">
        {f.steps.map(([t, d], i) => (
          <li key={t} className="flex gap-4">
            <span className="mk-display mk-tabular text-[28px] font-extrabold leading-none text-white/25">0{i + 1}</span>
            <span><span className="block text-[17px] font-semibold">{t}</span><span className="mt-1 block text-[14.5px] leading-relaxed text-white/65">{d}</span></span>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function FeaturePage() {
  const { slug = "" } = useParams()
  const f = featureBySlug(slug)
  if (!f) return <Navigate to="/" replace />
  const related = f.related.map((r) => featureBySlug(r)).filter(Boolean) as Feature[]
  return (
    <SiteLayout>
      <section className="border-b border-[#E6E9F0] bg-[linear-gradient(180deg,#F3F6FC,#fff)]">
        <Container className="grid items-center gap-12 pb-20 pt-10 lg:grid-cols-[1fr_1.1fr] lg:pt-14">
          <div>
            <Crumbs trail={[["Home", "/"], ["Product", "/#platform"], [f.name]]} />
            <div className="mt-8 flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-[#0058DB] text-white"><f.icon className="size-6" /></span>
              <Kicker>{f.name}</Kicker>
            </div>
            <h1 className="mk-display mk-balance mt-5 text-[40px] font-extrabold leading-[1.08] sm:text-[52px]">{f.title}</h1>
            <p className="mt-5 max-w-[560px] text-[18px] leading-[1.65] text-[#5B6478]">{f.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Btn to="/onboard" size="lg">Start free <ArrowRight className="size-4" /></Btn>
              <Btn to="/demo" variant="secondary" size="lg">Book a demo</Btn>
            </div>
            <p className="mt-5 inline-flex items-center gap-2 text-[14px] text-[#6B7486]"><Check className="size-4 text-[#16A34A]" strokeWidth={3} /> {f.plan}</p>
          </div>
          <FeatureVisual f={f} eager />
        </Container>
      </section>

      {f.shot ? (
        <section className="py-24">
          <Container>
            <SectionTitle kicker="How it works" title="Three steps, a few minutes" />
            <ol className="mt-12 grid gap-4 md:grid-cols-3">
              {f.steps.map(([t, d], i) => (
                <Reveal key={t} delay={i * 80} className="rounded-2xl border border-[#E6E9F0] p-7">
                  <span className="mk-display mk-tabular text-[15px] font-bold text-[#0058DB]">Step {i + 1}</span>
                  <p className="mk-display mt-3 text-[21px] font-bold">{t}</p>
                  <p className="mt-2 text-[15px] leading-relaxed text-[#5B6478]">{d}</p>
                </Reveal>
              ))}
            </ol>
          </Container>
        </section>
      ) : null}

      {f.phones ? (
        <section className="overflow-hidden bg-[#F6F8FB]">
          <Container className="grid items-center gap-12 pt-20 lg:grid-cols-2">
            <div className="lg:pb-20">
              <SectionTitle kicker="For students" title="Built for five minutes on a phone" body="Read a short explanation, answer a few questions, see why each answer is right, and recap with flashcards. Prep kits show the days left until the exam." />
            </div>
            <div className="flex justify-center gap-5">
              {f.phones.map((p, i) => (
                <PhoneShot key={p.src} shot={p} className={cn("w-[44%] max-w-[250px] rounded-b-none border-b-0", i === 0 ? "translate-y-10" : "translate-y-24")} />
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      <section className={cn("py-24", !f.phones && f.shot && "bg-[#F6F8FB]")}>
        <Container>
          <SectionTitle kicker="Capabilities" title={`What's included in ${f.name.toLowerCase()}`} />
          <div className={cn("mt-12 grid gap-px overflow-hidden rounded-2xl border border-[#E6E9F0] bg-[#E6E9F0] sm:grid-cols-2", f.points.length % 3 === 0 ? "lg:grid-cols-3" : "lg:grid-cols-4")}>
            {f.points.map(([t, d]) => (
              <div key={t} className="bg-white p-7">
                <Check className="size-5 text-[#0058DB]" strokeWidth={2.5} />
                <p className="mt-4 text-[17px] font-semibold">{t}</p>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#5B6478]">{d}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-t border-[#E6E9F0] py-20">
        <Container>
          <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#6B7486]">Works well with</p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {related.map((r) => (
              <Link key={r.slug} to={`/product/${r.slug}`} className="group flex items-start gap-4 rounded-2xl border border-[#E6E9F0] p-6 transition hover:border-[#0058DB]/40 hover:shadow-[0_20px_40px_-28px_rgba(0,88,219,0.5)]">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#EAF1FE] text-[#0058DB]"><r.icon className="size-5" /></span>
                <span>
                  <span className="flex items-center gap-1.5 text-[16px] font-semibold">{r.name} <ArrowRight className="size-4 transition group-hover:translate-x-0.5" /></span>
                  <span className="mt-1 block text-[14px] text-[#5B6478]">{r.menu}</span>
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>
      <CtaBand />
    </SiteLayout>
  )
}

export function SolutionPage() {
  const { slug = "" } = useParams()
  const s = solutionBySlug(slug)
  if (!s) return <Navigate to="/" replace />
  const feats = s.features.map((x) => featureBySlug(x)).filter(Boolean) as Feature[]
  return (
    <SiteLayout>
      <section className="relative overflow-hidden bg-[#0A1630] text-white">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.08]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.7) 1px, transparent 1px)", backgroundSize: "56px 56px", maskImage: "linear-gradient(180deg, black, transparent 85%)" }} />
        <Container className="relative pb-20 pt-10 lg:pt-14">
          <nav className="flex items-center gap-1.5 text-[13.5px] text-white/55">
            <Link to="/" className="hover:text-white">Home</Link><ChevronRight className="size-3.5" />
            <span>Solutions</span><ChevronRight className="size-3.5" />
            <span className="text-white/85">{s.name}</span>
          </nav>
          <div className="mt-10 grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-end">
            <div>
              <Kicker light>For {s.name.toLowerCase()}</Kicker>
              <h1 className="mk-display mk-balance mt-4 text-[40px] font-extrabold leading-[1.08] sm:text-[56px]">{s.title}</h1>
              <p className="mt-5 max-w-[620px] text-[18px] leading-[1.65] text-white/70">{s.intro}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Btn to="/demo" variant="white" size="lg">Book a demo</Btn>
                <Btn to="/onboard" variant="ghostLight" size="lg">Start free</Btn>
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-white/45">What you get</p>
              <ul className="mt-4 space-y-3">
                {feats.map((f) => (
                  <li key={f.slug}>
                    <Link to={`/product/${f.slug}`} className="group flex items-center gap-3 text-[15.5px] text-white/85 hover:text-white">
                      <f.icon className="size-5 text-[#8CB6FF]" /> {f.name}
                      <ArrowRight className="ml-auto size-4 opacity-40 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-24">
        <Container>
          <SectionTitle kicker="The problems we solve" title={s.quote} />
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {s.pains.map(([p, a], i) => (
              <Reveal key={p} delay={(i % 2) * 80} className="grid gap-5 rounded-2xl border border-[#E6E9F0] p-7 sm:grid-cols-[1fr_1.4fr]">
                <div>
                  <span className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#E5484D]">Problem</span>
                  <p className="mk-display mt-2 text-[19px] font-bold leading-snug">{p}</p>
                </div>
                <div className="border-t border-[#E6E9F0] pt-5 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                  <span className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#16A34A]">With ClassKit</span>
                  <p className="mt-2 text-[15.5px] leading-relaxed text-[#3D4658]">{a}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-[#F6F8FB] py-24">
        <Container>
          <SectionTitle kicker="Rollout" title="Live in a week, not a term" />
          <ol className="mt-12 grid gap-4 md:grid-cols-4">
            {[
              ["Day 1", "Create your institution", "Add subjects and invite teachers with a join code."],
              ["Day 2", "Upload notes", "Teachers upload the chapters they're teaching this month."],
              ["Day 3", "Draft and review", "Courses and tests are drafted; teachers edit and publish."],
              ["Day 5", "Students join", "Students sign in on their phones and start practising."],
            ].map(([d, t, b]) => (
              <li key={t} className="rounded-2xl border border-[#E6E9F0] bg-white p-6">
                <span className="mk-display text-[14px] font-bold text-[#0058DB]">{d}</span>
                <p className="mt-3 text-[17px] font-semibold">{t}</p>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#5B6478]">{b}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="py-24">
        <Container>
          <SectionTitle kicker="Included tools" title={`The ClassKit toolkit for ${s.name.toLowerCase()}`} />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {feats.map((f) => (
              <Link key={f.slug} to={`/product/${f.slug}`} className="group rounded-2xl border border-[#E6E9F0] p-7 transition hover:border-[#0058DB]/40 hover:shadow-[0_20px_40px_-28px_rgba(0,88,219,0.5)]">
                <f.icon className="size-7 text-[#0058DB]" strokeWidth={1.7} />
                <p className="mk-display mt-5 text-[19px] font-bold">{f.name}</p>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#5B6478]">{f.intro.split(". ")[0]}.</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0058DB]">Learn more <ArrowRight className="size-4 transition group-hover:translate-x-0.5" /></span>
              </Link>
            ))}
          </div>
        </Container>
      </section>
      <CtaBand title={`Bring ClassKit to your ${s.slug === "tutors" ? "classes" : s.name.toLowerCase().replace(/s$/, "")}`} />
    </SiteLayout>
  )
}

