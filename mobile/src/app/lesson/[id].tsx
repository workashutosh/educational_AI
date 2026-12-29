import { router, useLocalSearchParams } from "expo-router"
import { useCallback, useEffect, useState } from "react"
import { View } from "react-native"

import { Choice } from "@/components/Choice"
import { RichText } from "@/components/RichText"
import { Banner, Button, Card, ErrorText, LoadState, Muted, Progress, Row, Screen, Stat, Strong, Title } from "@/components/ui"
import { api, errorMessage } from "@/lib/api"
import type { LearnerStats, Lesson } from "@/lib/types"

type Feedback = { correct: boolean; correct_index: number; explanation: string }
type Result = { correct: number; total: number; xp_gained: number; course_completed: boolean; next_lesson_id: number | null; stats: LearnerStats }
type Step = "learn" | "quiz" | "cards" | "done"

export default function LessonScreen() {
  const { id, course } = useLocalSearchParams<{ id: string; course: string }>()
  // Remount per lesson so "Next lesson" starts clean.
  return <LessonPlayer key={id} base={`courses/${course}/lessons/${id}/`} courseId={course} />
}

function LessonPlayer({ base, courseId }: { base: string; courseId: string }) {
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [step, setStep] = useState<Step>("learn")
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [flipped, setFlipped] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const load = useCallback(() => {
    setError("")
    api<Lesson>(base).then(setLesson, (e) => setError(errorMessage(e)))
  }, [base])
  useEffect(load, [load])

  if (!lesson) return <Screen><LoadState error={error} onRetry={load} /></Screen>

  const question = lesson.questions[index]
  const card = lesson.cards[index]

  async function run(work: () => Promise<void>) {
    setBusy(true)
    setError("")
    try {
      await work()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const check = () =>
    run(async () => {
      const fb = await api<Feedback>(`${base}check/`, { method: "POST", body: { question_id: question.id, choice } })
      setAnswers((a) => ({ ...a, [question.id]: choice! }))
      setFeedback(fb)
    })

  const finish = (final = answers) =>
    run(async () => {
      setStep("done")
      setResult(await api<Result>(`${base}complete/`, { method: "POST", body: { answers: final } }))
    })

  function start(next: Step) {
    setIndex(0)
    setFlipped(false)
    if (next === "quiz" && lesson!.questions.length) setStep("quiz")
    else if (next !== "done" && lesson!.cards.length) setStep("cards")
    else void finish()
  }

  function nextQuestion() {
    setChoice(null)
    setFeedback(null)
    if (index + 1 < lesson!.questions.length) setIndex(index + 1)
    else start("cards")
  }

  function nextCard() {
    setFlipped(false)
    if (index + 1 < lesson!.cards.length) setIndex(index + 1)
    else start("done")
  }

  const steps = 1 + lesson.questions.length + lesson.cards.length
  const at = step === "learn" ? 0 : step === "quiz" ? 1 + index : step === "cards" ? 1 + lesson.questions.length + index : steps

  let footer = null
  if (step === "learn") footer = <Button title={lesson.questions.length ? "I'm ready, quiz me" : "Continue"} onPress={() => start("quiz")} />
  if (step === "quiz")
    footer = feedback ? <Button title="Continue" onPress={nextQuestion} /> : <Button title="Check answer" onPress={check} busy={busy} disabled={choice == null} />
  if (step === "cards") footer = flipped ? <Button title="Got it" onPress={nextCard} /> : <Button title="Show answer" onPress={() => setFlipped(true)} />
  if (step === "done" && result) {
    footer = (
      <>
        {result.next_lesson_id ? <Button title="Next lesson" onPress={() => router.replace(`/lesson/${result.next_lesson_id}?course=${courseId}`)} /> : null}
        <Button title="Back to course" kind={result.next_lesson_id ? "plain" : "solid"} onPress={() => router.back()} />
      </>
    )
  }

  return (
    <Screen footer={footer}>
      <Progress percent={(100 * at) / steps} label="Lesson progress" />

      {step === "learn" ? (
        <>
          <Title>{lesson.title}</Title>
          <Card>
            <RichText>{lesson.explanation}</RichText>
          </Card>
          {lesson.key_points.length ? (
            <Card>
              <Strong>🔑 Remember</Strong>
              {lesson.key_points.map((p, i) => (
                <RichText key={i} size={15}>{`- ${p}`}</RichText>
              ))}
            </Card>
          ) : null}
          {lesson.sources.length ? (
            <Muted>From your notes: {lesson.sources.map((s) => s.filename + (s.page_start ? ` p.${s.page_start}` : "")).join(", ")}</Muted>
          ) : null}
        </>
      ) : null}

      {step === "quiz" ? (
        <>
          <Muted>
            Question {index + 1} of {lesson.questions.length}
          </Muted>
          <RichText size={18} bold>
            {question.prompt}
          </RichText>
          <View style={{ gap: 10 }}>
            {question.options.map((o, i) => (
              <Choice key={`${question.id}-${i}`} index={i} text={o} selected={choice === i} revealed={!!feedback} correct={feedback?.correct_index === i} onPress={feedback || busy ? undefined : () => setChoice(i)} />
            ))}
          </View>
          {feedback ? (
            <Card>
              <Strong>{feedback.correct ? "✅ Correct!" : "Not quite"}</Strong>
              {feedback.explanation ? <RichText size={15}>{feedback.explanation}</RichText> : null}
            </Card>
          ) : null}
        </>
      ) : null}

      {step === "cards" ? (
        <>
          <Muted>
            Recap card {index + 1} of {lesson.cards.length}
          </Muted>
          <Card style={{ minHeight: 200, justifyContent: "center" }} onPress={() => setFlipped(!flipped)}>
            <RichText key={card.id} size={18} bold passTouches>
              {card.front}
            </RichText>
            {flipped ? <RichText passTouches>{card.back}</RichText> : <Muted>Think of the answer, then tap to check.</Muted>}
          </Card>
        </>
      ) : null}

      <ErrorText>{error}</ErrorText>

      {step === "done" && !result ? (
        busy ? <LoadState error="" onRetry={() => {}} /> : <Button title="Save my progress" onPress={() => void finish()} />
      ) : null}
      {result ? (
        <>
          <Title>{result.course_completed ? "🎉 Course complete!" : "Lesson done!"}</Title>
          <Row>
            <Stat value={`${result.correct}/${result.total}`} label="Correct" />
            <Stat value={`+${result.xp_gained}`} label="XP" />
            <Stat value={`🔥 ${result.stats.current_streak}`} label="Day streak" />
          </Row>
          {result.course_completed ? <Banner tone="green">You earned the badge for this course.</Banner> : null}
          {!result.xp_gained && result.total ? <Muted>You only earn extra XP when you beat your best score.</Muted> : null}
        </>
      ) : null}
    </Screen>
  )
}
