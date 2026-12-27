import { useCallback, useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Award, Flame, GraduationCap, Loader2, Sparkles, Star, Zap } from "lucide-react"

import { BucketSelect, EmptyState, ErrorText, Field, Loading, PageHeader, Pill, Section, Select, TextArea, TextInput } from "@/components/app/ui"
import { Button } from "@/components/ui/button"
import { api, errorMessage } from "@/lib/api"
import { useAuth } from "@/lib/auth"
import { examLabel, useRole } from "@/lib/features"
import { cn } from "@/lib/utils"

export type CourseStyle = "playful" | "minimal"

export type CourseRow = {
  id: number
  title: string
  description: string
  bucket: { id: number; name: string }
  status: "generating" | "draft" | "published" | "failed"
  style: CourseStyle
  kind: "course" | "prep_kit"
  exam_date: string | null
  days_to_exam: number | null
  show_leaderboard: boolean
  locked_path: boolean
  lesson_count: number
  progress_message?: string
  error_message?: string
  lessons_done?: number
  xp_earned?: number
  completed?: boolean
}

export type LearnerStats = { total_xp: number; lessons_done: number; badges: number; current_streak: number }

const STATUS_TONE = { generating: "sky", draft: "amber", published: "green", failed: "red" } as const

export function CoursesPage() {
  const { isStaff } = useRole()
  const [bucketId, setBucketId] = useState<number | null>(null)
  const [courses, setCourses] = useState<CourseRow[] | null>(null)
  const [stats, setStats] = useState<LearnerStats | null>(null)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    try {
      const q = bucketId ? `?bucket_id=${bucketId}` : ""
      setCourses(await api<CourseRow[]>(`/api/courses/${q}`))
      if (!isStaff) setStats(await api<LearnerStats>("/api/courses/stats/"))
    } catch (err) {
      setError(errorMessage(err))
    }
  }, [bucketId, isStaff])

  useEffect(() => {
    void load()
  }, [load])

  // Keep polling while any course is still being written.
  useEffect(() => {
    if (!courses?.some((c) => c.status === "generating")) return
    const t = window.setTimeout(() => void load(), 3000)
    return () => window.clearTimeout(t)
  }, [courses, load])

  return (
    <div className="w-full space-y-6">
      <PageHeader
        icon={GraduationCap}
        title="Courses"
        description={
          isStaff
            ? "Turn your notes into short, bite-sized courses. The AI drafts the lessons, you review and publish."
            : "Short lessons from your class notes. Learn a bit, answer a few questions, earn XP."
        }
        actions={
          isStaff ? (
            <Button onClick={() => setCreating((c) => !c)}>
              <Sparkles className="size-4" /> New course
            </Button>
          ) : null
        }
      />
      <ErrorText>{error}</ErrorText>

      {stats ? <StatsStrip stats={stats} /> : null}
      {creating ? <CreateCourse onCreated={() => { setCreating(false); void load() }} /> : null}

      <Field label="AI Bucket">
        <BucketSelect value={bucketId} onChange={setBucketId} allowAll className="max-w-xs" />
      </Field>

      {!courses ? (
        <Loading />
      ) : !courses.length ? (
        <EmptyState>
          {isStaff ? "No courses yet. Create one from your notes in about a minute." : "No courses yet. Your teachers will publish them here."}
        </EmptyState>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {courses.map((c) => (
            <li key={c.id}>
              <CourseCard course={c} staff={isStaff} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function StatsStrip({ stats }: { stats: LearnerStats }) {
  const items = [
    { icon: Zap, label: "XP", value: stats.total_xp, tone: "text-amber-500" },
    { icon: Flame, label: "Day streak", value: stats.current_streak, tone: "text-orange-500" },
    { icon: Star, label: "Lessons done", value: stats.lessons_done, tone: "text-sky-500" },
    { icon: Award, label: "Badges", value: stats.badges, tone: "text-brand" },
  ]
  return (
    <div className="grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map(({ icon: Icon, label, value, tone }) => (
        <div key={label} className="flex items-center gap-3 rounded-2xl border border-border/80 bg-white/80 p-3">
          <Icon className={cn("size-6", tone)} />
          <div>
            <p className="text-xl font-semibold leading-none">{value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{label}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

function CourseCard({ course: c, staff }: { course: CourseRow; staff: boolean }) {
  const pct = c.lesson_count ? Math.round((100 * (c.lessons_done || 0)) / c.lesson_count) : 0
  const playful = c.style === "playful"
  return (
    <Link
      to={`/app/courses/${c.id}`}
      className={cn(
        "flex h-full flex-col rounded-2xl border border-border/80 bg-white/80 p-4 transition hover:-translate-y-0.5 hover:shadow-md",
        playful && !staff && "bg-gradient-to-br from-white to-brand-soft/60",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="font-medium leading-snug">{c.title || "Untitled course"}</p>
        {staff ? (
          <Pill tone={STATUS_TONE[c.status]}>{c.status}</Pill>
        ) : c.completed ? (
          <Pill tone="green">{playful ? "🏆 Done" : "Completed"}</Pill>
        ) : null}
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        {c.kind === "prep_kit" ? "Prep kit · " : ""}
        {c.bucket.name} · {c.lesson_count} lessons{c.locked_path ? " · step by step" : ""}
      </p>
      {c.kind === "prep_kit" && c.days_to_exam != null ? (
        <p className={cn("mt-2 inline-flex w-fit rounded-full px-2 py-0.5 text-xs font-medium", c.days_to_exam <= 7 && c.days_to_exam >= 0 ? "bg-red-50 text-red-700" : "bg-sky-50 text-sky-800")}>
          {playful ? "⏰ " : ""}
          {examLabel(c.days_to_exam)}
        </p>
      ) : null}
      {c.description ? <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{c.description}</p> : null}
      <div className="mt-auto pt-3">
        {staff ? (
          c.status === "generating" ? (
            <p className="flex items-center gap-1.5 text-xs text-sky-700">
              <Loader2 className="size-3.5 animate-spin" /> {c.progress_message || "Writing…"}
            </p>
          ) : c.status === "failed" ? (
            <p className="line-clamp-2 text-xs text-destructive">{c.error_message}</p>
          ) : null
        ) : (
          <>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div className={cn("h-full rounded-full", playful ? "bg-amber-400" : "bg-brand")} style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-1.5 flex justify-between text-xs text-muted-foreground">
              <span>
                {c.lessons_done || 0}/{c.lesson_count} lessons
              </span>
              {playful ? <span>⚡ {c.xp_earned || 0} XP</span> : <span>{pct}%</span>}
            </p>
          </>
        )}
      </div>
    </Link>
  )
}

function CreateCourse({ onCreated }: { onCreated: () => void }) {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [bucketId, setBucketId] = useState<number | null>(session?.buckets?.[0]?.id ?? null)
  const [prompt, setPrompt] = useState("")
  const [title, setTitle] = useState("")
  const [lessons, setLessons] = useState(5)
  const [locked, setLocked] = useState(true)
  const [style, setStyle] = useState<CourseStyle>("playful")
  const [kind, setKind] = useState<"course" | "prep_kit">("course")
  const [examDate, setExamDate] = useState("")
  const [leaderboard, setLeaderboard] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function submit() {
    if (!bucketId) return setError("Pick an AI Bucket.")
    setBusy(true)
    setError("")
    try {
      const course = await api<CourseRow>("/api/courses/", {
        method: "POST",
        body: JSON.stringify({
          bucket_id: bucketId,
          prompt,
          title,
          lesson_count: lessons,
          locked_path: locked,
          style,
          kind,
          exam_date: kind === "prep_kit" && examDate ? examDate : null,
          show_leaderboard: leaderboard,
        }),
      })
      onCreated()
      navigate(`/app/courses/${course.id}`)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Section title="Create a course with AI" description="Lessons are written only from the notes in the AI Bucket. You can edit everything before students see it.">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <Field label="What are you making?">
            <div className="grid gap-2 sm:grid-cols-2">
              <StyleOption active={kind === "course"} onClick={() => setKind("course")} title="Short course" text="Learn a chapter or topic step by step." />
              <StyleOption active={kind === "prep_kit"} onClick={() => { setKind("prep_kit"); setLocked(false) }} title="Exam prep kit" text="Revision lessons with exam-style questions and a countdown." />
            </div>
          </Field>
        </div>
        {kind === "prep_kit" ? (
          <Field label="Exam date" hint="Students see a countdown.">
            <TextInput type="date" value={examDate} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setExamDate(e.target.value)} />
          </Field>
        ) : null}
        <Field label="AI Bucket">
          <BucketSelect value={bucketId} onChange={setBucketId} />
        </Field>
        <Field label="Title (optional)" hint="Leave empty and the AI suggests one.">
          <TextInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Partnership in 5 steps" />
        </Field>
        <div className="md:col-span-2">
          <Field label="What should it cover?" hint="A chapter, a set of topics, or an exam focus. Empty = the main ideas of the whole bucket.">
            <TextArea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="e.g. Fundamentals of partnership: deed, profit sharing ratio, interest on capital" />
          </Field>
        </div>
        <Field label="Lessons">
          <Select value={lessons} onChange={(e) => setLessons(Number(e.target.value))}>
            {[3, 4, 5, 6, 8, 10, 12].map((n) => (
              <option key={n} value={n}>
                {n} lessons
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Lesson order">
          <Select value={locked ? "locked" : "open"} onChange={(e) => setLocked(e.target.value === "locked")}>
            <option value="locked">Step by step: each lesson unlocks the next</option>
            <option value="open">Open: any order (good for revision)</option>
          </Select>
        </Field>
        <Field label="Class leaderboard">
          <Select value={leaderboard ? "on" : "off"} onChange={(e) => setLeaderboard(e.target.value === "on")}>
            <option value="off">Off</option>
            <option value="on">On: students see XP ranks (no names)</option>
          </Select>
        </Field>
        <div className="md:col-span-2">
          <Field label="Look and feel for students">
            <div className="grid gap-2 sm:grid-cols-2">
              <StyleOption active={style === "playful"} onClick={() => setStyle("playful")} title="Playful 🎉" text="XP points, streaks, badges and a celebration after each lesson." />
              <StyleOption active={style === "minimal"} onClick={() => setStyle("minimal")} title="Minimal" text="Clean progress bars and checkmarks. Suits older students." />
            </div>
          </Field>
        </div>
      </div>
      <ErrorText>{error}</ErrorText>
      <Button onClick={() => void submit()} disabled={busy || !bucketId}>
        {busy ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />} {kind === "prep_kit" ? "Draft prep kit" : "Draft course"}
      </Button>
    </Section>
  )
}

export function StyleOption({ active, onClick, title, text }: { active: boolean; onClick: () => void; title: string; text: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-xl border p-3 text-left transition",
        active ? "border-brand bg-brand-soft/60 ring-2 ring-brand/30" : "border-border hover:bg-muted/50",
      )}
    >
      <p className="text-sm font-medium">{title}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">{text}</p>
    </button>
  )
}
