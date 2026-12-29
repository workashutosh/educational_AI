import { ArrowRight, Check } from "lucide-react"

import { cn } from "@/lib/utils"

import type { PublicPlan } from "./content"
import { Btn } from "./site"

const GB = 1024 ** 3

const TAGLINE: Record<number, string> = {
  0: "Try ClassKit with a few teachers and one class.",
  1: "For schools and coaching institutes with several classes.",
  2: "For large institutions with many subjects and batches.",
}

type Spec = [string, string]

/** Full-size plan cards: limits, per-user cost, features and a sales card for large institutions. */
export function PlanCards({ plans }: { plans: PublicPlan[] | null }) {
  if (plans === null) {
    return (
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-[640px] animate-pulse rounded-[24px] bg-[#EEF1F6]" />
        ))}
      </div>
    )
  }
  if (!plans.length) return null

  return (
    <div className="grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-4">
      {plans.map((p, i) => {
        const featured = i === 1
        const perUser = p.is_paid && p.max_users ? Math.round(p.price_inr_monthly / p.max_users) : 0
        const specs: Spec[] = [
          ["Users", p.max_users.toLocaleString("en-IN")],
          ["Subjects", String(p.max_buckets)],
          ["Storage / subject", `${Math.round(p.bucket_quota_bytes / GB)} GB`],
          ["AI credits / month", `${(p.monthly_ai_tokens / 1_000_000).toLocaleString("en-IN")}M`],
        ]
        const extras = p.features.filter((f) => !f.startsWith("Everything in"))
        return (
          <Card key={p.code} featured={featured}>
            <div className="flex items-center justify-between gap-3">
              <p className="mk-display text-[24px] font-bold">{p.name}</p>
              {featured ? <span className="rounded-full bg-[#FFB020] px-3 py-1 text-[12px] font-bold text-[#0A1630]">Recommended</span> : null}
            </div>
            <p className={cn("mt-2 min-h-[48px] text-[15px] leading-relaxed", featured ? "text-white/70" : "text-[#5B6478]")}>{TAGLINE[i] ?? ""}</p>

            <div className="mt-6 flex items-end gap-1.5">
              <span className="mk-display mk-tabular text-[56px] font-extrabold leading-[0.9]">{p.is_paid ? `₹${p.price_inr_monthly.toLocaleString("en-IN")}` : "₹0"}</span>
              <span className={cn("pb-1 text-[16px] font-medium", featured ? "text-white/60" : "text-[#6B7486]")}>/month</span>
            </div>
            <p className={cn("mk-tabular mt-3 text-[14px] font-medium", featured ? "text-[#8CB6FF]" : "text-[#0058DB]")}>
              {p.is_paid ? `About ₹${perUser} per user per month` : "Free forever, no card needed"}
            </p>

            <Btn to="/onboard" variant={featured ? "white" : i === 0 ? "secondary" : "primary"} size="lg" className="mt-7 w-full">
              {p.is_paid ? `Choose ${p.name}` : "Start free"}
            </Btn>

            <dl className={cn("mt-8 divide-y rounded-2xl border text-[14.5px]", featured ? "divide-white/10 border-white/10 bg-white/[0.04]" : "divide-[#E6E9F0] border-[#E6E9F0] bg-[#F8FAFD]")}>
              {specs.map(([k, v]) => (
                <div key={k} className="flex items-center justify-between px-4 py-3">
                  <dt className={featured ? "text-white/65" : "text-[#5B6478]"}>{k}</dt>
                  <dd className="mk-tabular whitespace-nowrap font-semibold">{v}</dd>
                </div>
              ))}
            </dl>

            <p className={cn("mt-8 text-[13px] font-semibold uppercase tracking-[0.08em]", featured ? "text-white/50" : "text-[#8A93A6]")}>
              {i === 0 ? "Includes" : `Everything in ${plans[i - 1].name}, plus`}
            </p>
            <ul className="mt-4 space-y-3.5">
              {extras.map((f) => (
                <li key={f} className="flex gap-3 text-[15.5px]">
                  <Check className={cn("mt-0.5 size-5 shrink-0", featured ? "text-[#8CB6FF]" : "text-[#16A34A]")} strokeWidth={2.5} />
                  {f}
                </li>
              ))}
            </ul>
          </Card>
        )
      })}

      <Card>
        <p className="mk-display text-[24px] font-bold">Enterprise</p>
        <p className="mt-2 min-h-[48px] text-[15px] leading-relaxed text-[#5B6478]">For school groups and institutions with more than 1,000 users.</p>
        <div className="mt-6 flex items-end">
          <span className="mk-display text-[56px] font-extrabold leading-[0.9]">Custom</span>
        </div>
        <p className="mt-3 text-[14px] font-medium text-[#0058DB]">Priced for your institution</p>
        <Btn to="/demo" variant="secondary" size="lg" className="mt-7 w-full">Talk to us <ArrowRight className="size-4" /></Btn>
        <dl className="mt-8 divide-y divide-[#E6E9F0] rounded-2xl border border-[#E6E9F0] bg-[#F8FAFD] text-[14.5px]">
          {[["Users", "1,000+"], ["Subjects", "Custom"], ["Storage / subject", "Custom"], ["AI credits / month", "Custom"]].map(([k, v]) => (
            <div key={k} className="flex items-center justify-between px-4 py-3">
              <dt className="text-[#5B6478]">{k}</dt>
              <dd className="whitespace-nowrap font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#8A93A6]">Everything in {plans[plans.length - 1].name}, plus</p>
        <ul className="mt-4 space-y-3.5">
          {["Limits sized to your institution", "A walkthrough for your leadership team", "Help getting teachers started"].map((f) => (
            <li key={f} className="flex gap-3 text-[15.5px]">
              <Check className="mt-0.5 size-5 shrink-0 text-[#16A34A]" strokeWidth={2.5} />
              {f}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}

function Card({ children, featured }: { children: React.ReactNode; featured?: boolean }) {
  return (
    <div
      className={cn(
        "relative flex flex-col rounded-[24px] border p-8",
        featured ? "border-[#0A1630] bg-[#0A1630] text-white shadow-[0_40px_80px_-32px_rgba(10,22,48,0.7)] xl:-mt-4 xl:mb-4" : "border-[#E2E7EF] bg-white",
      )}
    >
      {children}
    </div>
  )
}
