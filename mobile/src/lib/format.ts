import type { HomeworkStatus, TopicRow } from "./types"
import type { Tone } from "./theme"

export function formatDate(value: string | null, withTime = false): string {
  if (!value) return ""
  const d = new Date(value)
  return withTime
    ? d.toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })
    : d.toLocaleDateString(undefined, { day: "numeric", month: "short" })
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`
}

export function clock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000))
  const pad = (n: number) => String(n).padStart(2, "0")
  const h = Math.floor(s / 3600)
  return `${h ? `${h}:` : ""}${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`
}

export const homeworkStatus: Record<HomeworkStatus, { label: string; tone: Tone }> = {
  pending: { label: "To do", tone: "blue" },
  overdue: { label: "Overdue", tone: "red" },
  submitted: { label: "Submitted", tone: "amber" },
  returned: { label: "Returned", tone: "green" },
}

export const topicStatus: Record<TopicRow["status"], { label: string; tone: Tone }> = {
  weak: { label: "Needs work", tone: "red" },
  developing: { label: "Getting there", tone: "amber" },
  strong: { label: "Strong", tone: "green" },
  not_enough_data: { label: "Not enough data", tone: "gray" },
}
