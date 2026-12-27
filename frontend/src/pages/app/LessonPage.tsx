import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Layers, Loader2, MessageSquareText, RotateCcw, XCircle } from "lucide-react"

import { ErrorText, Loading } from "@/components/app/ui"
import { RichAnswer } from "@/components/chat/RichAnswer"
import { Button, buttonVariants } from "@/components/ui/button"
import { api, errorMessage } from "@/lib/api"
import { useRole } from "@/lib/features"
import { cn } from "@/lib/utils"
import type { CourseRow, LearnerStats } from "@/pages/app/CoursesPage"
import type { StaffLesson } from "@/pages/app/CourseDetailPage"

type Step = "learn" | "quiz" | "cards" | "done"
type Feedback = { correct: boolean; correct_index: number; explanation: string }
type Result = {
  correct: number
  total: number
  xp_earned: number
  xp_gained: number
  first_completion: boolean
  course_completed: boolean
  next_lesson_id: number | null
  stats: LearnerStats
}

const STEPS: { key: Step; label: string; icon: typeof BookOpen }[] = [
  { key: "learn", label: "Learn", icon: BookOpen },
  { key: "quiz", label: "Quiz", icon: CheckCircle2 },
  { key: "cards", label: "Recap", icon: Layers },
]

export function LessonPage() {
  const { courseId, lessonId } = useParams()
  const navigate = useNavigate()
  const { isStaff } = useRole()
  const [course, setCourse] = useState<CourseRow | null>(null)
  const [lesson, setLesson] = useState<StaffLesson | null>(null)
  const [step, setStep] = useState<Step>("learn")
  const [qIndex, setQIndex] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [marks, setMarks] = useState<Record<string, boolean>>({})
  const [result, setResult] = useState<Result | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    setError("")
    setStep("learn")
    setQIndex(0)
    setChoice(null)
    setFeedback(null)
    setAnswers({})
    setMarks({})
    setResult(null)
    try {
      const [c, l] = await Promise.all([
        api<CourseRow>(`/api/courses/${courseId}/`),
        api<StaffLesson>(`/api/courses/${courseId}/lessons/${lessonId}/`),
      ])
      setCourse(c)
      setLesson(l)
    } catch (err) {
      setError(errorMessage(err))
    }
  }, [courseId, lessonId])

  useEffect(() => {
    void load()
  }, [load])

  const playful = course?.style === "playful"
  const question = lesson?.questions[qIndex]
  const correctSoFar = Object.values(marks).filter(Boolean).length

  async function check() {
    if (!lesson || !question?.id || choice == null) return
    setBusy(true)
    try {
      // Staff preview already has the answers; students ask the server.
      const fb: Feedback = isStaff
        ? { correct: choice === question.correct_index, correct_index: question.correct_index ?? 0, explanation: question.explanation || "" }
        : await api<Feedback>(`/api/courses/${courseId}/lessons/${lessonId}/check/`, {
            method: "POST",
            body: JSON.stringify({ question_id: question.id, choice }),
          })
      setFeedback(fb)
      const qid = question.id
      setAnswers((a) => ({ ...a, [qid]: choice }))
      setMarks((m) => ({ ...m, [qid]: fb.correct }))
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  function nextQuestion() {
    if (!lesson) return
    setChoice(null)
    setFeedback(null)
    if (qIndex + 1 < lesson.questions.length) setQIndex(qIndex + 1)
    else if (lesson.cards.length) setStep("cards")
    else goDone()
  }

  function goDone() {
    setStep("done")
    if (!isStaff) void finish()
  }

  async function finish() {
    setBusy(true)
    try {
      setResult(
        await api<Result>(`/api/courses/${courseId}/lessons/${lessonId}/complete/`, {
          method: "POST",
          body: JSON.stringify({ answers }),
        }),
      )
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (error && !lesson) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <BackLink courseId={courseId} />
        <ErrorText>{error}</ErrorText>
      </div>
    )
  }
  if (!lesson || !course) return <Loading />

  const stepIdx = STEPS.findIndex((s) => s.key === step)
  const askHref = `/app/chat?bucket=${course.bucket.id}&q=${encodeURIComponent(`Explain "${lesson.title}" simply with an example`)}`

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center justify-between gap-2">
        <BackLink courseId={courseId} />
        {isStaff ? <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">Preview: progress isn't saved</span> : null}
      </div>

      <div>
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          {course.title} · Lesson {lesson.order + 1}
        </p>
        <h1 className="mt-1 font-display text-2xl tracking-tight">{lesson.title}</h1>
      </div>

      {step !== "done" ? (
        <div className="flex gap-2">
          {STEPS.map((s, i) => (
            <div key={s.key} className="flex-1">
              <div className={cn("h-1.5 rounded-full", i <= stepIdx ? (playful ? "bg-amber-400" : "bg-brand") : "bg-muted")} />
              <p className={cn("mt-1 flex items-center gap-1 text-xs", i === stepIdx ? "font-medium text-foreground" : "text-muted-foreground")}>
                <s.icon className="size-3" /> {s.label}
              </p>
            </div>
          ))}
        </div>
      ) : null}

      <ErrorText>{error}</ErrorText>

      {step === "learn" ? (
        <Card>
          <RichAnswer content={lesson.explanation} className="[&_.math-body]:text-base [&_.math-body]:leading-relaxed" />
          {lesson.key_points.length ? (
            <div className="rounded-xl bg-brand-soft/60 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-brand">{playful ? "🔑 Remember" : "Key points"}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {lesson.key_points.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {lesson.sources.length ? (
            <p className="text-xs text-muted-foreground">
              From your notes: {lesson.sources.map((s) => `${s.filename}${s.page_start ? ` p.${s.page_start}` : ""}`).join(", ")}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link to={askHref} className="inline-flex items-center gap-1.5 text-sm text-brand hover:underline">
              <MessageSquareText className="size-4" /> Stuck? Ask AI about this
            </Link>
            <Button onClick={() => (lesson.questions.length ? setStep("quiz") : lesson.cards.length ? setStep("cards") : goDone())}>
              {lesson.questions.length ? `I'm ready: ${lesson.questions.length} quick questions` : "Continue"} <ArrowRight className="size-4" />
            </Button>
          </div>
        </Card>
      ) : null}

      {step === "quiz" && question ? (
        <Card>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Question {qIndex + 1} of {lesson.questions.length}
            </span>
            {playful ? <span>✅ {correctSoFar} correct</span> : null}
          </div>
          <RichAnswer content={question.prompt} className="[&_.math-body]:text-base [&_.math-body]:font-medium" />
          <div className="grid gap-2">
            {question.options.map((o, k) => {
              const picked = choice === k
              const isRight = feedback && k === feedback.correct_index
              const isWrongPick = feedback && picked && !feedback.correct
              return (
                <button
                  key={k}
                  type="button"
                  disabled={!!feedback}
                  onClick={() => setChoice(k)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm transition",
                    isRight
                      ? "border-brand bg-brand-soft"
                      : isWrongPick
                        ? "border-red-400 bg-red-50"
                        : picked
                          ? "border-brand/70 bg-brand-soft/40"
                          : "border-border hover:border-brand/40 hover:bg-muted/40",
                  )}
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium">{String.fromCharCode(65 + k)}</span>
                  <span className="flex-1">{o}</span>
                  {isRight ? <CheckCircle2 className="size-5 text-brand" /> : isWrongPick ? <XCircle className="size-5 text-red-500" /> : null}
                </button>
              )
            })}
          </div>
          {feedback ? (
            <div className={cn("rounded-xl p-3 text-sm", feedback.correct ? "bg-brand-soft text-brand" : "bg-red-50 text-red-800")}>
              <p className="font-medium">{feedback.correct ? (playful ? pick(CHEERS, qIndex) : "Correct") : playful ? "Not quite, here's why:" : "Incorrect"}</p>
              {feedback.explanation ? <p className="mt-0.5 text-foreground/80">{feedback.explanation}</p> : null}
            </div>
          ) : null}
          <div className="flex justify-end">
            {feedback ? (
              <Button onClick={nextQuestion}>
                {qIndex + 1 < lesson.questions.length ? "Next question" : "Continue"} <ArrowRight className="size-4" />
              </Button>
            ) : (
              <Button onClick={() => void check()} disabled={choice == null || busy}>
                {busy ? <Loader2 className="size-4 animate-spin" /> : null} Check answer
              </Button>
            )}
          </div>
        </Card>
      ) : null}

      {step === "cards" ? <CardsRecap cards={lesson.cards} onDone={goDone} /> : null}

      {step === "done" ? (
        isStaff ? (
          <Card>
            <p className="font-medium">End of preview</p>
            <p className="text-sm text-muted-foreground">
              Students would see their score ({correctSoFar}/{lesson.questions.length}){playful ? ", XP earned and a celebration" : ""} here.
            </p>
            <Link to={`/app/courses/${courseId}`} className={cn(buttonVariants(), "self-start")}>
              Back to editor
            </Link>
          </Card>
        ) : !result ? (
          error ? (
            <Button onClick={() => void finish()}>Retry saving</Button>
          ) : (
            <Loading label="Saving your progress…" />
          )
        ) : (
          <DoneScreen
            result={result}
            playful={playful}
            onRetry={() => void load()}
            onNext={() => (result.next_lesson_id ? navigate(`/app/courses/${courseId}/lessons/${result.next_lesson_id}`) : navigate(`/app/courses/${courseId}`))}
          />
        )
      ) : null}
    </div>
  )
}

const CHEERS = ["Nice one! 🎯", "Correct! 🙌", "You got it! ⭐", "Brilliant! 🚀", "Spot on! ✨"]
function pick<T>(list: T[], i: number): T {
  return list[i % list.length]
}

function BackLink({ courseId }: { courseId?: string }) {
  return (
    <Link to={`/app/courses/${courseId}`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
      <ArrowLeft className="size-4" /> Course
    </Link>
  )
}

function Card({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-4 rounded-3xl border border-border/80 bg-white/90 p-6 shadow-sm">{children}</div>
}

function CardsRecap({ cards, onDone }: { cards: StaffLesson["cards"]; onDone: () => void }) {
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const card = cards[i]
  return (
    <Card>
      <p className="text-xs text-muted-foreground">
        Quick recap · card {i + 1} of {cards.length} · tap to flip
      </p>
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className={cn(
          "flex min-h-44 items-center justify-center rounded-2xl border-2 p-6 text-center transition",
          flipped ? "border-brand bg-brand-soft/50" : "border-dashed border-border bg-muted/30",
        )}
      >
        <RichAnswer content={flipped ? card.back : card.front} className="[&_.math-body]:text-base" />
      </button>
      <div className="flex justify-end">
        <Button
          onClick={() => {
            setFlipped(false)
            if (i + 1 < cards.length) setI(i + 1)
            else onDone()
          }}
        >
          {i + 1 < cards.length ? "Next card" : "Finish lesson"} <ArrowRight className="size-4" />
        </Button>
      </div>
    </Card>
  )
}

function DoneScreen({ result, playful, onRetry, onNext }: { result: Result; playful: boolean; onRetry: () => void; onNext: () => void }) {
  const perfect = result.total > 0 && result.correct === result.total
  const low = result.total > 0 && result.correct / result.total < 0.5 && !result.course_completed
  return (
    <div className={cn("relative overflow-hidden rounded-3xl border border-border/80 p-8 text-center", playful ? "bg-gradient-to-br from-amber-50 via-white to-brand-soft" : "bg-white/90")}>
      {playful && !low ? <Confetti /> : null}
      <div className="relative">
        <p className="text-5xl">{playful ? (result.course_completed ? "🏆" : perfect ? "🌟" : low ? "💪" : "🎉") : ""}</p>
        <h2 className="mt-2 font-display text-2xl">
          {result.course_completed ? "Course complete!" : perfect ? (playful ? "Perfect score!" : "All correct") : low ? "Good effort!" : "Lesson complete"}
        </h2>
        <p className="mt-1 text-muted-foreground">
          {result.correct}/{result.total} correct{low ? ". Another go will lock it in." : ""}
        </p>
        {playful ? (
          <div className="mt-4 flex flex-wrap justify-center gap-3 text-sm">
            <span className="rounded-full bg-amber-100 px-3 py-1 font-medium text-amber-800">⚡ +{result.xp_gained} XP</span>
            <span className="rounded-full bg-orange-100 px-3 py-1 font-medium text-orange-800">🔥 {result.stats.current_streak}-day streak</span>
            <span className="rounded-full bg-sky-100 px-3 py-1 font-medium text-sky-800">Total {result.stats.total_xp} XP</span>
            {result.course_completed ? <span className="rounded-full bg-brand-soft px-3 py-1 font-medium text-brand">🏅 New badge</span> : null}
          </div>
        ) : null}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {!perfect ? (
            <Button variant={low ? "default" : "outline"} onClick={onRetry}>
              <RotateCcw className="size-4" /> Try again
            </Button>
          ) : null}
          <Button variant={low ? "outline" : "default"} onClick={onNext}>
            {result.next_lesson_id ? "Next lesson" : "Back to course"} <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

/** Lightweight CSS confetti: no dependency, plays once. */
function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        left: (i * 37) % 100,
        delay: (i % 7) * 0.08,
        color: ["#f59e0b", "#10b981", "#3b82f6", "#ef4444", "#a855f7"][i % 5],
        rotate: (i * 47) % 360,
      })),
    [],
  )
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <style>{`@keyframes ck-fall{0%{transform:translateY(-20px) rotate(0);opacity:1}100%{transform:translateY(320px) rotate(540deg);opacity:0}}`}</style>
      {pieces.map((p, i) => (
        <span
          key={i}
          className="absolute top-0 block h-3 w-1.5 rounded-sm"
          style={{ left: `${p.left}%`, background: p.color, transform: `rotate(${p.rotate}deg)`, animation: `ck-fall 1.6s ease-in ${p.delay}s forwards` }}
        />
      ))}
    </div>
  )
}
