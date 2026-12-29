import { Fragment, useEffect, useState } from "react"
import { Check, Minus } from "lucide-react"

import { cn } from "@/lib/utils"

import { Btn, Container, CtaBand, FaqList, SectionTitle, SiteLayout } from "./site"

type PublicPlan = {
  code: string
  name: string
  price_inr_monthly: number
  max_buckets: number
  max_users: number
  max_managers: number
  bucket_quota_bytes: number
  monthly_ai_tokens: number
  features: string[]
  is_paid: boolean
}

const GB = 1024 ** 3

/** Which plan first includes each capability (index into plans: 0 free, 1 standard, 2 pro). */
const MATRIX: [string, [string, number][]][] = [
  ["Learning", [["Courses and exam prep kits", 0], ["AI tutor with page citations", 0], ["Flashcards with spaced repetition", 0], ["Quick checks after new notes", 0], ["Streaks, XP and badges", 0]]],
  ["Assessment", [["Mock tests with instant marking", 0], ["Question bank", 0], ["Question papers with PDF and Word export", 1], ["Homework with suggested marks", 1]]],
  ["Teaching", [["Presentations from notes", 0], ["Lectures with Teams links", 0], ["Lecture recording transcription", 1], ["Class insights and revision tests", 0]]],
  ["Institution", [["Roles and access per subject", 0], ["Parent portal", 1], ["Priority support", 2]]],
]

const PRICING_FAQ: [string, string][] = [
  ["Is it really priced per institution?", "Yes. You pay one monthly price for your institution based on the plan's user and subject limits, not per student per course."],
  ["What counts as a user?", "Anyone with a login at your institution: admins, managers, teachers and students."],
  ["What happens when we reach a limit?", "The app tells you when a limit is reached, and an admin can upgrade from the Billing page inside the app."],
  ["What are AI credits?", "AI usage is measured in tokens. Each plan includes a monthly allowance, and admins can see how much has been used on the Billing & Usage page."],
  ["How do we pay?", "Paid plans are billed monthly in rupees from the Billing page inside the app."],
]

export function PricingPage() {
  const [plans, setPlans] = useState<PublicPlan[] | null>(null)
  useEffect(() => {
    // Plain fetch (no auth header) so a stale saved token can't turn this public call into a 401.
    fetch("/api/billing/plans/")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { plans: PublicPlan[] }) => setPlans(d.plans))
      .catch(() => setPlans([]))
  }, [])

  const limits: [string, (p: PublicPlan) => string][] = [
    ["Users", (p) => p.max_users.toLocaleString("en-IN")],
    ["Subjects (AI Buckets)", (p) => String(p.max_buckets)],
    ["Notes storage per subject", (p) => `${Math.round(p.bucket_quota_bytes / GB)} GB`],
    ["Managers", (p) => String(p.max_managers)],
    ["AI credits per month", (p) => `${(p.monthly_ai_tokens / 1_000_000).toLocaleString("en-IN")}M tokens`],
  ]

  return (
    <SiteLayout>
      <section className="border-b border-[#E6E9F0] bg-[linear-gradient(180deg,#F3F6FC,#fff)] pb-20 pt-16">
        <Container>
          <SectionTitle center kicker="Pricing" title="Simple pricing for every size of institution" body="One monthly price per institution. Start free with up to five users and upgrade when you add classes." />
          <div className="mt-14 grid gap-5 lg:grid-cols-3">
            {(plans ?? []).map((p, i) => (
              <div key={p.code} className={cn("relative flex flex-col rounded-[22px] border bg-white p-8", i === 1 ? "border-[#0058DB] shadow-[0_32px_64px_-32px_rgba(0,88,219,0.6)]" : "border-[#E6E9F0]")}>
                {i === 1 ? <span className="absolute -top-3 left-8 rounded-full bg-[#0058DB] px-3 py-1 text-[12px] font-semibold text-white">Recommended</span> : null}
                <p className="mk-display text-[22px] font-bold">{p.name}</p>
                <p className="mt-1 text-[14.5px] text-[#6B7486]">{["Try it with a few teachers and one class", "For schools and coaching institutes", "For large institutions and groups"][i] ?? ""}</p>
                <p className="mk-display mk-tabular mt-6 text-[48px] font-extrabold leading-none">
                  {p.is_paid ? `₹${p.price_inr_monthly.toLocaleString("en-IN")}` : "₹0"}
                  <span className="text-[16px] font-medium text-[#6B7486]">{p.is_paid ? " /month" : " forever"}</span>
                </p>
                <p className="mt-2 text-[14px] text-[#6B7486]">Up to {p.max_users.toLocaleString("en-IN")} users · {p.max_buckets} subjects</p>
                <Btn to="/onboard" variant={i === 1 ? "primary" : "secondary"} size="lg" className="mt-7 w-full">{p.is_paid ? `Choose ${p.name}` : "Start free"}</Btn>
                <ul className="mt-8 space-y-3 border-t border-[#E6E9F0] pt-6">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-3 text-[15px]"><Check className="mt-0.5 size-5 shrink-0 text-[#0058DB]" strokeWidth={2.5} />{f}</li>
                  ))}
                </ul>
              </div>
            ))}
            {plans === null ? <p className="text-center text-[14px] text-[#6B7486] lg:col-span-3">Loading plans…</p> : null}
          </div>
          <p className="mt-8 text-center text-[14px] text-[#6B7486]">
            Need more than 1,000 users or several campuses? <Btn to="/demo" variant="secondary" size="sm" className="ml-2">Talk to us</Btn>
          </p>
        </Container>
      </section>

      {plans?.length ? (
        <section className="py-24">
          <Container>
            <SectionTitle kicker="Compare plans" title="Everything in each plan" />
            <div className="mt-12 overflow-x-auto rounded-2xl border border-[#E6E9F0]">
              <table className="w-full min-w-[720px] border-collapse text-left text-[15px]">
                <thead className="sticky top-16 bg-white">
                  <tr className="border-b border-[#E6E9F0]">
                    <th className="w-[40%] p-5 font-semibold text-[#6B7486]">Plan</th>
                    {plans.map((p, i) => (
                      <th key={p.code} className={cn("p-5", i === 1 && "bg-[#F3F6FC]")}>
                        <span className="mk-display block text-[18px] font-bold">{p.name}</span>
                        <span className="mk-tabular text-[14px] font-medium text-[#6B7486]">{p.is_paid ? `₹${p.price_inr_monthly.toLocaleString("en-IN")}/month` : "Free"}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr><td colSpan={plans.length + 1} className="bg-[#F6F8FB] px-5 py-3 text-[12.5px] font-semibold uppercase tracking-[0.08em] text-[#6B7486]">Limits</td></tr>
                  {limits.map(([label, fn]) => (
                    <tr key={label} className="border-t border-[#EEF1F6]">
                      <td className="p-5 text-[#3D4658]">{label}</td>
                      {plans.map((p, i) => <td key={p.code} className={cn("mk-tabular p-5 font-semibold", i === 1 && "bg-[#F3F6FC]")}>{fn(p)}</td>)}
                    </tr>
                  ))}
                  {MATRIX.map(([group, rows]) => (
                    <Fragment key={group}>
                      <tr><td colSpan={plans.length + 1} className="bg-[#F6F8FB] px-5 py-3 text-[12.5px] font-semibold uppercase tracking-[0.08em] text-[#6B7486]">{group}</td></tr>
                      {rows.map(([label, from]) => (
                        <tr key={label} className="border-t border-[#EEF1F6]">
                          <td className="p-5 text-[#3D4658]">{label}</td>
                          {plans.map((p, i) => (
                            <td key={p.code} className={cn("p-5", i === 1 && "bg-[#F3F6FC]")}>
                              {i >= from ? <Check className="size-5 text-[#16A34A]" strokeWidth={2.5} aria-label="Included" /> : <Minus className="size-5 text-[#C2C8D4]" aria-label="Not included" />}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </Container>
        </section>
      ) : null}

      <section className="bg-[#F6F8FB] py-24">
        <Container className="grid gap-12 lg:grid-cols-[380px_1fr]">
          <SectionTitle kicker="Billing FAQ" title="Questions about pricing" />
          <FaqList items={PRICING_FAQ} />
        </Container>
      </section>
      <CtaBand />
    </SiteLayout>
  )
}
