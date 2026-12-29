import { Fragment, useEffect, useState } from "react"
import { Check, Minus } from "lucide-react"

import { cn } from "@/lib/utils"

import type { PublicPlan } from "./content"
import { PlanCards } from "./PlanCards"
import { Container, CtaBand, FaqList, SectionTitle, SiteLayout } from "./site"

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
          <div className="mt-16">
            <PlanCards plans={plans} />
          </div>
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
