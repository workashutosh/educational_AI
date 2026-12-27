import { useCallback, useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Send,
  Trash2,
  Trophy,
  Undo2,
} from "lucide-react"

import { EmptyState, ErrorText, Field, Loading, Pill, Section, Select, TextArea, TextInput } from "@/components/app/ui"
import { RichAnswer } from "@/components/chat/RichAnswer"
import { Button, buttonVariants } from "@/components/ui/button"
import { api, errorMessage } from "@/lib/api"
import { useRole } from "@/lib/features"
import { cn } from "@/lib/utils"
import { examLabel } from "@/lib/features"
import { StyleOption, type CourseRow } from "@/pages/app/CoursesPage"

export type LessonQuestion = { id?: number; prompt: string; options: string[]; correct_index?: number; explanation?: string }
export type LessonCard = { id?: number; front: string; back: string }
export type LessonSource = { document_id: number; filename: string; page_start: number | null; page_end: number | null }
export type StaffLesson = {
  id: number
  order: number
  title: string
  explanation: string
  key_points: string[]
  sources: LessonSource[]
  xp: number
  questions: LessonQuestion[]
  cards: LessonCard[]
}
type PathLesson = {
  id: number
  order: number
  title: string
  xp: number
  question_count: number
  unlocked: boolean
  done: boolean
  correct: number | null
  total: number | null
  xp_earned: number
}
type StaffCourse = CourseRow & { prompt: string; lessons: StaffLesson[] }
type StudentCourse = CourseRow & { lessons: PathLesson[] }

export function CourseDetailPage() {
  const { courseId } = useParams()
  const { isStaff } = useRole()
  const [course, setCourse] = useState<StaffCourse | StudentCourse | null>(null)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    try {
      setCourse(await api<StaffCourse | StudentCourse>(`/api/courses/${courseId}/`))
    } catch (err) {
      setError(errorMessage(err))
    }
  }, [courseId])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    if (course?.status !== "generating") return
    const t = window.setTimeout(() => void load(), 2500)
    return () => window.clearTimeout(t)
  }, [course, load])

  return (
    <div className="w-full space-y-6">
      <Link to="/app/courses" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Courses
      </Link>
      <ErrorText>{error}</ErrorText>
      {!course ? (
        <Loading />
      ) : isStaff ? (
        <StaffEditor course={course as StaffCourse} reload={load} />
      ) : (
        <StudentPath course={course as StudentCourse} />
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Student: the learning path
// ---------------------------------------------------------------------------

function StudentPath({ course }: { course: StudentCourse }) {
  const playful = course.style === "playful"
  const total = course.lessons.length
  const done = course.lessons_done || 0
  const pct = total ? Math.round((100 * done) / total) : 0
  const next = course.lessons.find((l) => l.unlocked && !l.done)

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className={cn("rounded-3xl border border-border/80 p-6", playful ? "bg-gradient-to-br from-brand-soft to-amber-50" : "bg-white/80")}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            {course.kind === "prep_kit" ? "Exam prep · " : ""}
            {course.bucket.name}
          </p>
          {course.kind === "prep_kit" && course.days_to_exam != null ? (
            <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", course.days_to_exam <= 7 && course.days_to_exam >= 0 ? "bg-red-100 text-red-700" : "bg-white/80 text-sky-800")}>
              {playful ? "⏰ " : ""}
              {examLabel(course.days_to_exam)}
            </span>
          ) : null}
        </div>
        <h1 className="mt-1 font-display text-3xl tracking-tight">{course.title}</h1>
        {course.description ? <p className="mt-2 text-muted-foreground">{course.description}</p> : null}
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/80">
          <div className={cn("h-full rounded-full transition-all", playful ? "bg-amber-400" : "bg-brand")} style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span>
            {done}/{total} lessons{playful ? ` · ⚡ ${course.xp_earned || 0} XP` : ` · ${pct}%`}
          </span>
          {course.completed ? (
            <Pill tone="green">{playful ? "🏆 Course badge earned" : "Completed"}</Pill>
          ) : next ? (
            <Link to={`/app/courses/${course.id}/lessons/${next.id}`} className={cn(buttonVariants({ size: "sm" }))}>
              {done ? "Continue" : "Start"}: {next.title}
            </Link>
          ) : null}
        </div>
      </div>

      <ol className="relative space-y-3">
        {course.lessons.map((l, i) => (
          <li key={l.id} className="relative">
            {i < total - 1 ? (
              <span className={cn("absolute left-6 top-12 h-[calc(100%-1.5rem)] w-0.5", l.done ? "bg-brand" : "bg-border")} aria-hidden />
            ) : null}
            <LessonNode lesson={l} courseId={course.id} playful={playful} index={i} />
          </li>
        ))}
      </ol>

      {course.show_leaderboard ? <Leaderboard courseId={course.id} playful={playful} /> : null}
    </div>
  )
}

type BoardRow = { rank: number; xp: number; lessons_done: number; is_you: boolean; display_name: string }

function Leaderboard({ courseId, playful }: { courseId: number; playful: boolean }) {
  const [data, setData] = useState<{ rows: BoardRow[]; you: BoardRow | null } | null>(null)
  useEffect(() => {
    void api<{ rows: BoardRow[]; you: BoardRow | null }>(`/api/courses/${courseId}/leaderboard/`).then(setData).catch(() => setData(null))
  }, [courseId])
  if (!data) return null
  const medal = (r: number) => (playful ? ["🥇", "🥈", "🥉"][r - 1] : null) ?? `#${r}`
  return (
    <Section title={<span className="flex items-center gap-2"><Trophy className="size-4 text-amber-500" /> Class leaderboard</span>} description="Ranked by XP in this course. Other students stay anonymous.">
      {!data.rows.length ? (
        <p className="text-sm text-muted-foreground">No one has finished a lesson yet. Be the first!</p>
      ) : (
        <ol className="space-y-1.5">
          {data.rows.map((r) => (
            <li key={r.rank} className={cn("flex items-center justify-between rounded-xl px-3 py-2 text-sm", r.is_you ? "bg-brand-soft font-medium text-brand" : "bg-muted/40")}>
              <span className="flex items-center gap-3">
                <span className="w-7 text-center">{medal(r.rank)}</span>
                {r.is_you ? "You" : `Student ${r.display_name}`}
              </span>
              <span className="tabular-nums">{playful ? `⚡ ${r.xp} XP` : `${r.lessons_done} lessons`}</span>
            </li>
          ))}
        </ol>
      )}
      {data.you && data.you.rank > data.rows.length ? (
        <p className="text-sm text-muted-foreground">You're #{data.you.rank} with {data.you.xp} XP. Keep going!</p>
      ) : null}
    </Section>
  )
}

function LessonNode({ lesson: l, courseId, playful, index }: { lesson: PathLesson; courseId: number; playful: boolean; index: number }) {
  const body = (
    <div
      className={cn(
        "flex items-center gap-4 rounded-2xl border p-3 transition",
        l.unlocked ? "border-border/80 bg-white/90 hover:shadow-md" : "border-dashed border-border bg-muted/40 opacity-70",
      )}
    >
      <span
        className={cn(
          "relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full text-lg font-semibold",
          l.done
            ? playful
              ? "bg-amber-400 text-white"
              : "bg-brand text-white"
            : l.unlocked
              ? "bg-brand-soft text-brand ring-2 ring-brand"
              : "bg-muted text-muted-foreground",
        )}
      >
        {l.done ? playful ? "⭐" : <Check className="size-5" /> : l.unlocked ? index + 1 : <Lock className="size-4" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-medium leading-snug">{l.title}</p>
        <p className="text-xs text-muted-foreground">
          {l.done
            ? `${l.correct}/${l.total} correct${playful ? ` · ⚡ ${l.xp_earned} XP` : ""} · tap to practise again`
            : `${l.question_count} questions${playful ? ` · up to ${l.xp} XP` : ""}`}
        </p>
      </div>
    </div>
  )
  return l.unlocked ? <Link to={`/app/courses/${courseId}/lessons/${l.id}`}>{body}</Link> : <div title="Finish the earlier lessons first">{body}</div>
}

// ---------------------------------------------------------------------------
// Staff: review, edit, publish
// ---------------------------------------------------------------------------

function StaffEditor({ course, reload }: { course: StaffCourse; reload: () => Promise<void> }) {
  const navigate = useNavigate()
  const [busy, setBusy] = useState("")
  const [error, setError] = useState("")
  const [roster, setRoster] = useState<{ lesson_count: number; students: { student_id: number; name: string; lessons_done: number; completed: boolean }[] } | null>(null)

  async function act(label: string, fn: () => Promise<unknown>) {
    setBusy(label)
    setError("")
    try {
      await fn()
      await reload()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy("")
    }
  }

  const patchCourse = (body: object) => act("settings", () => api(`/api/courses/${course.id}/`, { method: "PATCH", body: JSON.stringify(body) }))

  useEffect(() => {
    if (course.status !== "published") return
    void api<typeof roster>(`/api/courses/${course.id}/progress/`).then(setRoster).catch(() => setRoster(null))
  }, [course.id, course.status])

  if (course.status === "generating") {
    return (
      <Section>
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <Loader2 className="size-8 animate-spin text-brand" />
          <p className="font-medium">Writing your course from the notes…</p>
          <p className="text-sm text-muted-foreground">{course.progress_message || "Queued…"} This usually takes under a minute.</p>
        </div>
      </Section>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Pill tone={course.status === "published" ? "green" : course.status === "failed" ? "red" : "amber"}>{course.status}</Pill>
            <span className="text-xs text-muted-foreground">
              {course.kind === "prep_kit" ? "Prep kit · " : ""}
              {course.bucket.name}
            </span>
          </div>
          <EditableTitle value={course.title} onSave={(title) => void patchCourse({ title })} />
          <p className="text-sm text-muted-foreground">{course.description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {course.lessons.length ? (
            <Link to={`/app/courses/${course.id}/lessons/${course.lessons[0].id}`} className={cn(buttonVariants({ variant: "outline" }))}>
              <Eye className="size-4" /> Preview as student
            </Link>
          ) : null}
          <Button variant="outline" disabled={!!busy} onClick={() => void act("regen", () => api(`/api/courses/${course.id}/regenerate/`, { method: "POST" }))}>
            <RefreshCw className="size-4" /> Rewrite with AI
          </Button>
          {course.status === "published" ? (
            <Button variant="outline" disabled={!!busy} onClick={() => void act("unpub", () => api(`/api/courses/${course.id}/unpublish/`, { method: "POST" }))}>
              <Undo2 className="size-4" /> Unpublish
            </Button>
          ) : (
            <Button disabled={!!busy || !course.lessons.length} onClick={() => void act("pub", () => api(`/api/courses/${course.id}/publish/`, { method: "POST" }))}>
              {busy === "pub" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Publish to students
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            title="Delete course"
            onClick={() => {
              if (window.confirm("Delete this course and all student progress in it?"))
                void api(`/api/courses/${course.id}/`, { method: "DELETE" }).then(() => navigate("/app/courses"))
            }}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>
      <ErrorText>{error || (course.status === "failed" ? course.error_message : "")}</ErrorText>

      <Section title="Settings">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Lesson order">
            <Select value={course.locked_path ? "locked" : "open"} onChange={(e) => void patchCourse({ locked_path: e.target.value === "locked" })}>
              <option value="locked">Step by step: each lesson unlocks the next</option>
              <option value="open">Open: any order</option>
            </Select>
          </Field>
          <Field label="Class leaderboard">
            <Select value={course.show_leaderboard ? "on" : "off"} onChange={(e) => void patchCourse({ show_leaderboard: e.target.value === "on" })}>
              <option value="off">Off</option>
              <option value="on">On: students see XP ranks (no names)</option>
            </Select>
          </Field>
          {course.kind === "prep_kit" ? (
            <Field label="Exam date" hint={examLabel(course.days_to_exam) || "No date set"}>
              <TextInput type="date" value={course.exam_date || ""} onChange={(e) => void patchCourse({ exam_date: e.target.value || null })} />
            </Field>
          ) : null}
          <Field label="Look and feel">
            <div className="grid grid-cols-2 gap-2">
              <StyleOption active={course.style === "playful"} onClick={() => void patchCourse({ style: "playful" })} title="Playful 🎉" text="XP, streaks, badges" />
              <StyleOption active={course.style === "minimal"} onClick={() => void patchCourse({ style: "minimal" })} title="Minimal" text="Progress and checkmarks" />
            </div>
          </Field>
        </div>
      </Section>

      {roster ? (
        <Section title="Student progress" description={`${roster.students.filter((s) => s.completed).length} of ${roster.students.length} students finished`}>
          {!roster.students.length ? (
            <p className="text-sm text-muted-foreground">No students have access to this AI Bucket yet.</p>
          ) : (
            <ul className="divide-y divide-border/70 text-sm">
              {roster.students.map((s) => (
                <li key={s.student_id} className="flex items-center justify-between py-2">
                  <span>{s.name}</span>
                  <span className="flex items-center gap-2 text-muted-foreground">
                    {s.lessons_done}/{roster.lesson_count}
                    {s.completed ? <CheckCircle2 className="size-4 text-brand" /> : null}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Section>
      ) : null}

      <div className="space-y-3">
        <h2 className="font-medium">Lessons ({course.lessons.length})</h2>
        {!course.lessons.length ? (
          <EmptyState>No lessons. Use “Rewrite with AI” to generate them again.</EmptyState>
        ) : (
          course.lessons.map((l) => <LessonEditor key={l.id} courseId={course.id} lesson={l} onChanged={reload} />)
        )}
      </div>
    </div>
  )
}

function EditableTitle({ value, onSave }: { value: string; onSave: (v: string) => void }) {
  const [draft, setDraft] = useState(value)
  useEffect(() => setDraft(value), [value])
  return (
    <input
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => draft.trim() && draft !== value && onSave(draft.trim())}
      className="mt-1 w-full rounded-md bg-transparent font-display text-3xl tracking-tight outline-none hover:bg-muted/40 focus:bg-muted/40"
      aria-label="Course title"
    />
  )
}

function LessonEditor({ courseId, lesson, onChanged }: { courseId: number; lesson: StaffLesson; onChanged: () => Promise<void> }) {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(lesson.title)
  const [explanation, setExplanation] = useState(lesson.explanation)
  const [questions, setQuestions] = useState<LessonQuestion[]>(lesson.questions)
  const [cards, setCards] = useState<LessonCard[]>(lesson.cards)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  function reset() {
    setTitle(lesson.title)
    setExplanation(lesson.explanation)
    setQuestions(lesson.questions)
    setCards(lesson.cards)
    setEditing(false)
    setError("")
  }

  async function save() {
    setBusy(true)
    setError("")
    try {
      await api(`/api/courses/${courseId}/lessons/${lesson.id}/`, {
        method: "PATCH",
        body: JSON.stringify({
          title,
          explanation,
          questions: questions.map((q) => ({ ...q, options: q.options.filter((o) => o.trim()) })),
          cards: cards.filter((c) => c.front.trim() && c.back.trim()),
        }),
      })
      setEditing(false)
      await onChanged()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!window.confirm(`Delete “${lesson.title}”?`)) return
    await api(`/api/courses/${courseId}/lessons/${lesson.id}/`, { method: "DELETE" })
    await onChanged()
  }

  const setQ = (i: number, patch: Partial<LessonQuestion>) => setQuestions((qs) => qs.map((q, j) => (j === i ? { ...q, ...patch } : q)))

  return (
    <div className="rounded-2xl border border-border/80 bg-white/80">
      <button type="button" className="flex w-full items-center gap-3 p-4 text-left" onClick={() => setOpen((o) => !o)}>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand">{lesson.order + 1}</span>
        <span className="flex-1 font-medium">{lesson.title}</span>
        <span className="text-xs text-muted-foreground">
          {lesson.questions.length} questions · {lesson.cards.length} cards
        </span>
        {open ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
      </button>
      {open ? (
        <div className="space-y-4 border-t border-border/70 p-4">
          {editing ? (
            <>
              <Field label="Title">
                <TextInput value={title} onChange={(e) => setTitle(e.target.value)} />
              </Field>
              <Field label="Explanation" hint="Markdown; use $...$ for maths.">
                <TextArea value={explanation} onChange={(e) => setExplanation(e.target.value)} className="min-h-40" />
              </Field>
              <div className="space-y-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Questions (tick the correct option)</p>
                {questions.map((q, i) => (
                  <div key={i} className="space-y-2 rounded-xl border border-border/70 p-3">
                    <div className="flex gap-2">
                      <TextInput value={q.prompt} onChange={(e) => setQ(i, { prompt: e.target.value })} placeholder="Question" />
                      <Button size="icon-sm" variant="ghost" onClick={() => setQuestions((qs) => qs.filter((_, j) => j !== i))} title="Remove question">
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                    {q.options.map((o, k) => (
                      <label key={k} className="flex items-center gap-2">
                        <input type="radio" name={`q-${lesson.id}-${i}`} checked={q.correct_index === k} onChange={() => setQ(i, { correct_index: k })} />
                        <TextInput value={o} onChange={(e) => setQ(i, { options: q.options.map((x, m) => (m === k ? e.target.value : x)) })} />
                      </label>
                    ))}
                    <TextInput value={q.explanation || ""} onChange={(e) => setQ(i, { explanation: e.target.value })} placeholder="Why is it correct? (shown after answering)" />
                  </div>
                ))}
                <Button size="sm" variant="outline" onClick={() => setQuestions((qs) => [...qs, { prompt: "", options: ["", "", "", ""], correct_index: 0, explanation: "" }])}>
                  <Plus className="size-3.5" /> Add question
                </Button>
              </div>
              <div className="space-y-2">
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Flashcards</p>
                {cards.map((c, i) => (
                  <div key={i} className="flex gap-2">
                    <TextInput value={c.front} onChange={(e) => setCards((cs) => cs.map((x, j) => (j === i ? { ...x, front: e.target.value } : x)))} placeholder="Front" />
                    <TextInput value={c.back} onChange={(e) => setCards((cs) => cs.map((x, j) => (j === i ? { ...x, back: e.target.value } : x)))} placeholder="Back" />
                    <Button size="icon-sm" variant="ghost" onClick={() => setCards((cs) => cs.filter((_, j) => j !== i))} title="Remove card">
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                ))}
                <Button size="sm" variant="outline" onClick={() => setCards((cs) => [...cs, { front: "", back: "" }])}>
                  <Plus className="size-3.5" /> Add card
                </Button>
              </div>
              <ErrorText>{error}</ErrorText>
              <div className="flex gap-2">
                <Button onClick={() => void save()} disabled={busy}>
                  {busy ? <Loader2 className="size-4 animate-spin" /> : null} Save lesson
                </Button>
                <Button variant="ghost" onClick={reset}>
                  Cancel
                </Button>
              </div>
            </>
          ) : (
            <>
              <RichAnswer content={lesson.explanation} />
              {lesson.key_points.length ? (
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  {lesson.key_points.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              ) : null}
              <ol className="space-y-2 text-sm">
                {lesson.questions.map((q, i) => (
                  <li key={q.id ?? i} className="rounded-xl bg-muted/40 p-3">
                    <p className="font-medium">
                      {i + 1}. {q.prompt}
                    </p>
                    <ul className="mt-1 space-y-0.5">
                      {q.options.map((o, k) => (
                        <li key={k} className={cn(k === q.correct_index && "font-medium text-brand")}>
                          {k === q.correct_index ? "✓ " : "· "}
                          {o}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
              {lesson.sources.length ? (
                <p className="text-xs text-muted-foreground">
                  From: {lesson.sources.map((s) => `${s.filename}${s.page_start ? ` p.${s.page_start}` : ""}`).join(", ")}
                </p>
              ) : null}
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
                  Edit lesson
                </Button>
                <Button size="sm" variant="ghost" onClick={() => void remove()}>
                  <Trash2 className="size-3.5" /> Delete
                </Button>
              </div>
            </>
          )}
        </div>
      ) : null}
    </div>
  )
}
