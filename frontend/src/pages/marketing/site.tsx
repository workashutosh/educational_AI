import { useEffect, useRef, useState, type ReactNode } from "react"
import { Link, useLocation } from "react-router-dom"
import { ArrowRight, CalendarCheck, ChevronDown, Info, Menu, Plus, ShieldCheck, Tag, X } from "lucide-react"

import { BrandLogo } from "@/components/BrandLogo"
import { cn } from "@/lib/utils"

import { FAQ, FEATURES, GOALS, SHOTS, SOLUTIONS, type Shot } from "./content"

const FONT_HREF = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Inter:wght@400;500;600&display=swap"
const SITE_CSS = `
.mk{font-family:Inter,ui-sans-serif,system-ui,sans-serif;color:#0B1324;-webkit-font-smoothing:antialiased}
.mk-display{font-family:"Plus Jakarta Sans",Inter,ui-sans-serif,sans-serif;letter-spacing:-0.025em}
.mk-tabular{font-variant-numeric:tabular-nums}
.mk-balance{text-wrap:balance}
`

/* ---------- Layout ---------- */

export function SiteLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  useEffect(() => {
    if (!document.querySelector(`link[href="${FONT_HREF}"]`)) {
      const l = document.createElement("link")
      l.rel = "stylesheet"
      l.href = FONT_HREF
      document.head.appendChild(l)
    }
  }, [])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <div className="mk min-h-svh bg-white">
      <style>{SITE_CSS}</style>
      <Link to="/product/courses" className="block bg-[#0A1630] px-4 py-2 text-center text-[13px] text-white/85 transition hover:text-white">
        <span className="mr-2 rounded bg-[#FFB020] px-1.5 py-0.5 text-[11px] font-semibold text-[#0A1630]">NEW</span>
        Exam prep kits: board revision courses with a countdown for every student
        <ArrowRight className="ml-1.5 inline size-3.5" />
      </Link>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  )
}

type MenuKey = "product" | "solutions" | "company"

function SiteHeader() {
  const [open, setOpen] = useState<MenuKey | null>(null)
  const [mobile, setMobile] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(null)
    setMobile(false)
  }, [pathname])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const enter = (k: MenuKey) => {
    window.clearTimeout(timer.current)
    setOpen(k)
  }
  const leave = () => {
    timer.current = window.setTimeout(() => setOpen(null), 120)
  }

  const item = (k: MenuKey, label: string) => (
    <button
      type="button"
      onMouseEnter={() => enter(k)}
      onMouseLeave={leave}
      onClick={() => setOpen(open === k ? null : k)}
      aria-expanded={open === k}
      className={cn("inline-flex h-16 items-center gap-1 px-3 text-[15px] font-medium transition", open === k ? "text-[#0058DB]" : "text-[#27324A] hover:text-[#0058DB]")}
    >
      {label}
      <ChevronDown className={cn("size-4 transition", open === k && "rotate-180")} />
    </button>
  )

  return (
    <header className="sticky top-0 z-50 border-b border-[#E6E9F0] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center px-5 lg:px-8">
        <BrandLogo size={30} wordmarkClassName="mk-display text-[21px] font-bold text-[#0B1324]" />
        <nav className="ml-8 hidden items-center lg:flex">
          {item("product", "Product")}
          {item("solutions", "Solutions")}
          <Link to="/pricing" className="inline-flex h-16 items-center px-3 text-[15px] font-medium text-[#27324A] transition hover:text-[#0058DB]">Pricing</Link>
          {item("company", "Company")}
        </nav>
        <div className="ml-auto hidden items-center gap-2 lg:flex">
          <Link to="/login" className="px-3 py-2 text-[15px] font-medium text-[#27324A] hover:text-[#0058DB]">Sign in</Link>
          <Btn to="/demo" variant="secondary" size="sm">Book a demo</Btn>
          <Btn to="/onboard" size="sm">Start free</Btn>
        </div>
        <button type="button" className="ml-auto rounded-lg p-2 lg:hidden" aria-label="Open menu" onClick={() => setMobile(true)}>
          <Menu className="size-6" />
        </button>
      </div>

      {open ? (
        <div onMouseEnter={() => enter(open)} onMouseLeave={leave} className="absolute inset-x-0 top-full hidden border-b border-[#E6E9F0] bg-white shadow-[0_24px_48px_-24px_rgba(11,19,36,0.25)] lg:block">
          <div className="mx-auto max-w-[1280px] px-8 py-8">{open === "product" ? <ProductMenu /> : open === "solutions" ? <SolutionsMenu /> : <CompanyMenu />}</div>
        </div>
      ) : null}

      {mobile ? <MobileMenu onClose={() => setMobile(false)} /> : null}
    </header>
  )
}

function MenuLink({ to, icon: Icon, title, body }: { to: string; icon: typeof Plus; title: string; body: string }) {
  return (
    <Link to={to} className="group flex gap-3.5 rounded-xl p-3 transition hover:bg-[#F3F6FC]">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#EAF1FE] text-[#0058DB] transition group-hover:bg-[#0058DB] group-hover:text-white">
        <Icon className="size-5" />
      </span>
      <span>
        <span className="block text-[15px] font-semibold text-[#0B1324]">{title}</span>
        <span className="mt-0.5 block text-[13.5px] leading-snug text-[#5B6478]">{body}</span>
      </span>
    </Link>
  )
}

function MenuLabel({ children }: { children: ReactNode }) {
  return <p className="mb-2 px-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#8A93A6]">{children}</p>
}

function ProductMenu() {
  return (
    <div className="grid grid-cols-[1fr_340px] gap-8">
      <div>
        <MenuLabel>Platform</MenuLabel>
        <div className="grid grid-cols-2 gap-1">
          {FEATURES.map((f) => (
            <MenuLink key={f.slug} to={`/product/${f.slug}`} icon={f.icon} title={f.name} body={f.menu} />
          ))}
        </div>
      </div>
      <Link to="/product/courses" className="group relative flex flex-col overflow-hidden rounded-2xl bg-[#0A1630] p-6 text-white">
        <span className="w-fit rounded bg-[#FFB020] px-1.5 py-0.5 text-[11px] font-semibold text-[#0A1630]">NEW</span>
        <p className="mk-display mt-3 text-[22px] font-bold leading-tight">Exam prep kits</p>
        <p className="mt-2 text-[14px] leading-relaxed text-white/70">Revision courses with exam-style questions and a countdown to the board exam.</p>
        <span className="mt-4 inline-flex items-center gap-1 text-[14px] font-semibold text-[#8CB6FF]">See how it works <ArrowRight className="size-4 transition group-hover:translate-x-0.5" /></span>
        <img src={SHOTS.path.src} alt="" className="-mb-24 mt-6 w-40 self-end rounded-t-[18px] border-[4px] border-b-0 border-white/90" />
      </Link>
    </div>
  )
}

function SolutionsMenu() {
  return (
    <div className="grid grid-cols-[1fr_1fr_300px] gap-8">
      <div>
        <MenuLabel>By institution</MenuLabel>
        {SOLUTIONS.map((s) => (
          <MenuLink key={s.slug} to={`/solutions/${s.slug}`} icon={s.icon} title={s.name} body={s.menu} />
        ))}
      </div>
      <div>
        <MenuLabel>By board or exam</MenuLabel>
        <div className="grid grid-cols-2 gap-x-2">
          {GOALS.map((g) => (
            <Link key={g.name} to={g.to} className="rounded-lg px-3 py-2.5 text-[15px] font-medium text-[#27324A] transition hover:bg-[#F3F6FC] hover:text-[#0058DB]">{g.name}</Link>
          ))}
        </div>
      </div>
      <div className="rounded-2xl bg-[#F3F6FC] p-6">
        <p className="mk-display text-[19px] font-bold leading-snug">Not sure where to start?</p>
        <p className="mt-2 text-[14px] leading-relaxed text-[#5B6478]">We'll set up a subject with your own notes on a 20-minute call.</p>
        <Btn to="/demo" size="sm" className="mt-5">Book a demo</Btn>
      </div>
    </div>
  )
}

function CompanyMenu() {
  return (
    <div className="grid grid-cols-[1fr_1fr_300px] gap-8">
      <div>
        <MenuLabel>Company</MenuLabel>
        <MenuLink to="/about" icon={Info} title="About ClassKit" body="Why we build it and how we work" />
        <MenuLink to="/security" icon={ShieldCheck} title="Security & privacy" body="How your notes and data are protected" />
      </div>
      <div>
        <MenuLabel>Get in touch</MenuLabel>
        <MenuLink to="/demo" icon={CalendarCheck} title="Book a demo" body="See ClassKit with your own notes" />
        <MenuLink to="/pricing" icon={Tag} title="Pricing" body="Plans for every size of institution" />
      </div>
      <div className="rounded-2xl bg-[#F3F6FC] p-6">
        <p className="mk-display text-[19px] font-bold leading-snug">Already have a join code?</p>
        <p className="mt-2 text-[14px] leading-relaxed text-[#5B6478]">Teachers and students join their institution with the code from their admin.</p>
        <Btn to="/join" variant="secondary" size="sm" className="mt-5">Join with a code</Btn>
      </div>
    </div>
  )
}

function MobileMenu({ onClose }: { onClose: () => void }) {
  const [group, setGroup] = useState<string | null>("Product")
  const groups: [string, [string, string][]][] = [
    ["Product", FEATURES.map((f) => [f.name, `/product/${f.slug}`])],
    ["Solutions", SOLUTIONS.map((s) => [s.name, `/solutions/${s.slug}`])],
    ["Company", [["About", "/about"], ["Security & privacy", "/security"], ["Book a demo", "/demo"]]],
  ]
  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-white lg:hidden">
      <div className="flex h-16 items-center justify-between border-b border-[#E6E9F0] px-5">
        <BrandLogo size={28} wordmarkClassName="mk-display text-[20px] font-bold text-[#0B1324]" />
        <button type="button" aria-label="Close menu" className="rounded-lg p-2" onClick={onClose}>
          <X className="size-6" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-3">
        {groups.map(([name, links]) => (
          <div key={name} className="border-b border-[#E6E9F0]">
            <button type="button" className="flex w-full items-center justify-between py-4 text-[17px] font-semibold" onClick={() => setGroup(group === name ? null : name)}>
              {name}
              <ChevronDown className={cn("size-5 transition", group === name && "rotate-180")} />
            </button>
            {group === name ? (
              <div className="pb-3">
                {links.map(([label, to]) => (
                  <Link key={to + label} to={to} className="block py-2.5 text-[15px] text-[#3D4658]">{label}</Link>
                ))}
              </div>
            ) : null}
          </div>
        ))}
        <Link to="/pricing" className="block border-b border-[#E6E9F0] py-4 text-[17px] font-semibold">Pricing</Link>
      </div>
      <div className="grid gap-2 border-t border-[#E6E9F0] p-5">
        <Btn to="/onboard" className="w-full">Start free</Btn>
        <Btn to="/demo" variant="secondary" className="w-full">Book a demo</Btn>
        <Link to="/login" className="py-2 text-center text-[15px] font-medium text-[#0058DB]">Sign in</Link>
      </div>
    </div>
  )
}

function SiteFooter() {
  const cols: [string, [string, string][]][] = [
    ["Product", FEATURES.map((f) => [f.name, `/product/${f.slug}`])],
    ["Solutions", [...SOLUTIONS.map((s): [string, string] => [s.name, `/solutions/${s.slug}`]), ["Pricing", "/pricing"]]],
    ["Boards & exams", GOALS.map((g) => [g.name, g.to])],
    ["Company", [["About", "/about"], ["Security & privacy", "/security"], ["Book a demo", "/demo"]]],
    ["Get started", [["Create an institution", "/onboard"], ["Join with a code", "/join"], ["Sign in", "/login"]]],
  ]
  return (
    <footer className="bg-[#0A1630] text-white">
      <div className="mx-auto max-w-[1280px] px-5 pb-10 pt-16 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_repeat(5,1fr)]">
          <div>
            <BrandLogo size={30} wordmarkClassName="mk-display text-[21px] font-bold text-white" />
            <p className="mt-4 max-w-[280px] text-[14px] leading-relaxed text-white/60">Lessons, tests and a tutor built from your institution's own notes. Made for Indian classrooms.</p>
            <Btn to="/demo" variant="white" size="sm" className="mt-6">Book a demo</Btn>
          </div>
          {cols.map(([title, links]) => (
            <div key={title}>
              <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-white/45">{title}</p>
              <ul className="mt-4 space-y-2.5">
                {links.map(([label, to]) => (
                  <li key={label}>
                    <Link to={to} className="text-[14px] text-white/75 transition hover:text-white">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-[13px] text-white/50">
          <span>© {new Date().getFullYear()} ClassKit. All rights reserved.</span>
          <span>English (India) · Prices in ₹ INR</span>
        </div>
      </div>
    </footer>
  )
}

/* ---------- Building blocks ---------- */

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1280px] px-5 lg:px-8", className)}>{children}</div>
}

export function Kicker({ children, className, light }: { children: ReactNode; className?: string; light?: boolean }) {
  return <p className={cn("text-[13px] font-semibold uppercase tracking-[0.1em]", light ? "text-[#8CB6FF]" : "text-[#0058DB]", className)}>{children}</p>
}

export function SectionTitle({ kicker, title, body, center, light, className }: { kicker?: string; title: ReactNode; body?: ReactNode; center?: boolean; light?: boolean; className?: string }) {
  return (
    <div className={cn(center && "mx-auto text-center", "max-w-[760px]", className)}>
      {kicker ? <Kicker light={light}>{kicker}</Kicker> : null}
      <h2 className={cn("mk-display mk-balance mt-3 text-[34px] font-bold leading-[1.12] sm:text-[44px]", light ? "text-white" : "text-[#0B1324]")}>{title}</h2>
      {body ? <p className={cn("mt-4 text-[17px] leading-[1.65]", light ? "text-white/70" : "text-[#5B6478]", center && "mx-auto max-w-[640px]")}>{body}</p> : null}
    </div>
  )
}

type BtnProps = { to: string; children: ReactNode; variant?: "primary" | "secondary" | "white" | "ghostLight"; size?: "sm" | "md" | "lg"; className?: string }
export function Btn({ to, children, variant = "primary", size = "md", className }: BtnProps) {
  const v = {
    primary: "bg-[#0058DB] text-white shadow-[0_1px_2px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.15)] hover:bg-[#004BC0]",
    secondary: "border border-[#CBD3E1] bg-white text-[#0B1324] hover:border-[#0058DB] hover:text-[#0058DB]",
    white: "bg-white text-[#0A1630] hover:bg-[#EAF1FE]",
    ghostLight: "border border-white/30 text-white hover:bg-white/10",
  }[variant]
  const s = { sm: "h-10 px-4 text-[14px]", md: "h-12 px-6 text-[15px]", lg: "h-14 px-7 text-[16px]" }[size]
  return (
    <Link to={to} className={cn("inline-flex items-center justify-center gap-2 rounded-[10px] font-semibold transition", v, s, className)}>
      {children}
    </Link>
  )
}

export function DeskShot({ shot, className, eager }: { shot: Shot; className?: string; eager?: boolean }) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-[#DCE2EC] bg-white shadow-[0_32px_64px_-24px_rgba(11,19,36,0.28)]", className)}>
      <div className="flex h-8 items-center gap-1.5 border-b border-[#E6E9F0] bg-[#F7F9FC] px-3.5">
        <span className="size-2.5 rounded-full bg-[#E3E7EF]" />
        <span className="size-2.5 rounded-full bg-[#E3E7EF]" />
        <span className="size-2.5 rounded-full bg-[#E3E7EF]" />
      </div>
      <img src={shot.src} width={shot.w} height={shot.h} alt={shot.alt} loading={eager ? "eager" : "lazy"} decoding="async" className="block h-auto w-full" />
    </div>
  )
}

export function PhoneShot({ shot, className, eager }: { shot: Shot; className?: string; eager?: boolean }) {
  return (
    <div className={cn("overflow-hidden rounded-[30px] border-[6px] border-[#0B1324] bg-white shadow-[0_32px_64px_-20px_rgba(11,19,36,0.45)]", className)}>
      <img src={shot.src} width={shot.w} height={shot.h} alt={shot.alt} loading={eager ? "eager" : "lazy"} decoding="async" className="block h-auto w-full" />
    </div>
  )
}

export function FaqList({ items = FAQ }: { items?: [string, string][] }) {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <ul className="divide-y divide-[#E6E9F0] rounded-2xl border border-[#E6E9F0] bg-white">
      {items.map(([q, a], i) => (
        <li key={q}>
          <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left text-[16.5px] font-semibold">
            {q}
            <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full border border-[#DCE2EC] transition", open === i && "rotate-45 border-[#0058DB] bg-[#0058DB] text-white")}>
              <Plus className="size-4" />
            </span>
          </button>
          {open === i ? <p className="-mt-1 max-w-[760px] px-6 pb-6 text-[15.5px] leading-[1.7] text-[#5B6478]">{a}</p> : null}
        </li>
      ))}
    </ul>
  )
}

export function CtaBand({ title = "See ClassKit with your own notes", body = "Book a 20-minute demo. We'll upload one of your chapters and build a course and a test from it while you watch." }: { title?: string; body?: string }) {
  return (
    <section className="px-5 py-20 lg:px-8">
      <div className="relative mx-auto max-w-[1280px] overflow-hidden rounded-[28px] bg-[#0058DB] px-8 py-14 text-white sm:px-14 sm:py-16">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.12]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)", backgroundSize: "48px 48px", maskImage: "linear-gradient(90deg, transparent, black 60%)" }} />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
          <div>
            <h2 className="mk-display mk-balance text-[32px] font-bold leading-[1.15] sm:text-[42px]">{title}</h2>
            <p className="mt-3 max-w-[620px] text-[17px] leading-relaxed text-white/80">{body}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Btn to="/demo" variant="white" size="lg">Book a demo</Btn>
            <Btn to="/onboard" variant="ghostLight" size="lg">Start free</Btn>
          </div>
        </div>
      </div>
    </section>
  )
}

/** Fade-and-rise on first scroll into view. Respects reduced motion. */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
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
    }, { rootMargin: "0px 0px -6% 0px" })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={cn("transition-[opacity,transform] duration-700 ease-out", shown ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0", className)} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  )
}
