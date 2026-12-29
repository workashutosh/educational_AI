import AsyncStorage from "@react-native-async-storage/async-storage"
import { useLocalSearchParams } from "expo-router"
import { useCallback, useEffect, useRef, useState } from "react"
import { Pressable, StyleSheet, Text, View } from "react-native"

import { Choice } from "@/components/Choice"
import { RichText } from "@/components/RichText"
import { Banner, Button, Card, ErrorText, Field, LoadState, Muted, Pill, Row, Screen, SectionTitle, Strong, Title } from "@/components/ui"
import { api, errorMessage, serverNow } from "@/lib/api"
import { useSession } from "@/lib/auth"
import { confirm } from "@/lib/dialogs"
import { clock, plural } from "@/lib/format"
import { colors } from "@/lib/theme"
import type { Answer, Answers, Question, ReviewItem, TestDetail } from "@/lib/types"

export default function TestScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [test, setTest] = useState<TestDetail | null>(null)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setError("")
    try {
      setTest(await api<TestDetail>(`mock-tests/${id}/`))
    } catch (err) {
      setError(errorMessage(err))
    }
  }, [id])
  useEffect(() => void load(), [load])

  if (!test) return <Screen><LoadState error={error} onRetry={load} /></Screen>

  const attempt = test.my_attempt
  if (attempt?.submitted_at) return <Result test={test} onRefresh={load} />
  if (test.status === "closed") {
    return (
      <Screen>
        <Title>{test.title}</Title>
        <Banner>Your teacher has closed this test, so it can't be taken any more.</Banner>
      </Screen>
    )
  }
  if (attempt?.ends_at) return <Player test={test} endsAt={attempt.ends_at} saved={attempt.answers} onDone={load} />

  async function begin() {
    setBusy(true)
    try {
      await api(`mock-tests/${id}/start/`, { method: "POST" })
      await load()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen footer={<Button title="Start test" onPress={() => void begin()} busy={busy} />}>
      <Title>{test.title}</Title>
      <Muted>{test.bucket_name}</Muted>
      <Card>
        <Strong>
          {plural(test.question_count, "question")} · {plural(test.max_score, "mark")} · {test.duration_minutes} minutes
        </Strong>
        <Muted>The timer starts when you tap Start test and keeps running if you leave the app. You can take this test once.</Muted>
      </Card>
      <ErrorText>{error}</ErrorText>
    </Screen>
  )
}

function isAnswered(a: Answer | undefined) {
  return typeof a === "number" || (Array.isArray(a) ? a.length > 0 : !!a?.trim())
}

function Player({ test, endsAt, saved, onDone }: { test: TestDetail; endsAt: string; saved: Answers; onDone: () => Promise<void> }) {
  const draftKey = `classkit_draft_${useSession().membership?.id}_${test.id}`
  // null until the on-device draft is read, so an expired timer can't submit blanks.
  const [answers, setAnswers] = useState<Answers | null>(null)
  const [index, setIndex] = useState(0)
  const [left, setLeft] = useState(() => Date.parse(endsAt) - serverNow())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const autoSubmitted = useRef(false)

  useEffect(() => {
    AsyncStorage.getItem(draftKey)
      .then((raw) => setAnswers({ ...saved, ...(raw ? (JSON.parse(raw) as Answers) : {}) }))
      .catch(() => setAnswers(saved))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftKey])

  useEffect(() => {
    const t = setInterval(() => setLeft(Date.parse(endsAt) - serverNow()), 1000)
    return () => clearInterval(t)
  }, [endsAt])

  const submit = useCallback(
    async (auto: boolean) => {
      setBusy(true)
      setError("")
      try {
        await api(`mock-tests/${test.id}/submit/`, { method: "POST", body: { answers, auto }, timeoutMs: 120_000 })
        await AsyncStorage.removeItem(draftKey)
        await onDone()
      } catch (err) {
        setError(errorMessage(err))
        setBusy(false)
      }
    },
    [answers, draftKey, onDone, test.id],
  )

  const timeUp = left <= 0
  useEffect(() => {
    if (!timeUp || !answers || busy || autoSubmitted.current) return
    autoSubmitted.current = true
    void submit(true)
  }, [timeUp, answers, busy, submit])

  if (!answers) return <Screen><LoadState error="" onRetry={() => {}} /></Screen>

  function answer(q: Question, value: Answer) {
    const next = { ...answers, [q.id]: value }
    setAnswers(next)
    void AsyncStorage.setItem(draftKey, JSON.stringify(next))
  }

  async function askSubmit() {
    const blank = test.questions.filter((q) => !isAnswered(answers![q.id])).length
    const note = blank ? `${plural(blank, "question is", "questions are")} still blank. ` : ""
    if (await confirm("Submit test?", `${note}You can't change your answers after this.`, "Submit")) await submit(false)
  }

  const q = test.questions[index]
  const last = index === test.questions.length - 1
  const locked = busy || timeUp
  return (
    <Screen
      footer={
        <>
          <ErrorText>{error}</ErrorText>
          {timeUp ? (
            <Button title={busy ? "Time's up. Submitting…" : "Submit my answers"} busy={busy} onPress={() => void submit(true)} />
          ) : (
            <Row>
              <Button title="Back" kind="soft" style={styles.flex} disabled={!index || busy} onPress={() => setIndex(index - 1)} />
              {last ? (
                <Button title="Submit" style={styles.flex} busy={busy} onPress={() => void askSubmit()} />
              ) : (
                <Button title="Next" style={styles.flex} disabled={busy} onPress={() => setIndex(index + 1)} />
              )}
            </Row>
          )}
        </>
      }
    >
      <Row style={{ justifyContent: "space-between" }}>
        <Muted>
          Question {index + 1} of {test.questions.length} · {plural(q.marks, "mark")}
        </Muted>
        <Pill tone={left < 60_000 ? "red" : "blue"}>{`⏱ ${clock(left)}`}</Pill>
      </Row>
      <RichText key={q.id} size={18} bold>
        {q.prompt}
      </RichText>
      {q.qtype === "brief" ? (
        <Field
          key={q.id}
          label="Your answer"
          multiline
          editable={!locked}
          defaultValue={typeof answers[q.id] === "string" ? (answers[q.id] as string) : ""}
          onChangeText={(t) => answer(q, t)}
        />
      ) : (
        <View style={{ gap: 10 }}>
          {q.qtype === "multi" ? <Muted>Choose all that apply.</Muted> : null}
          {q.options.map((o, i) => {
            const a = answers[q.id]
            const picked = Array.isArray(a) ? a.includes(i) : a === i
            const toggled = Array.isArray(a) ? (picked ? a.filter((x) => x !== i) : [...a, i].sort((x, y) => x - y)) : [i]
            return <Choice key={`${q.id}-${i}`} index={i} text={o} multi={q.qtype === "multi"} selected={picked} onPress={locked ? undefined : () => answer(q, q.qtype === "multi" ? toggled : i)} />
          })}
        </View>
      )}

      <SectionTitle>All questions</SectionTitle>
      <View style={styles.grid}>
        {test.questions.map((item, i) => {
          const done = isAnswered(answers[item.id])
          return (
            <Pressable
              key={item.id}
              onPress={() => setIndex(i)}
              accessibilityRole="button"
              accessibilityLabel={`Question ${i + 1}, ${done ? "answered" : "not answered"}`}
              aria-selected={i === index}
              style={[styles.cell, done && styles.cellDone, i === index && styles.cellNow]}
            >
              <Text style={[styles.cellText, done && { color: "#fff" }]}>{i + 1}</Text>
            </Pressable>
          )
        })}
      </View>
      <Muted>Answers are kept on this phone until you submit.</Muted>
    </Screen>
  )
}

type Board = { enabled: boolean; my_rank: number | null; entries: { display_name: string; percent: number; is_you?: boolean }[] }

function Result({ test, onRefresh }: { test: TestDetail; onRefresh: () => Promise<void> }) {
  const a = test.my_attempt!
  const [board, setBoard] = useState<Board | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const visible = !!a.review

  useEffect(() => {
    if (visible) api<Board>(`engagement/mock-tests/${test.id}/leaderboard/`).then(setBoard, () => setBoard(null))
  }, [visible, test.id])

  async function refresh() {
    setRefreshing(true)
    await onRefresh()
    setRefreshing(false)
  }

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Title>{test.title}</Title>
      {!a.review ? (
        <Banner tone="amber">Submitted. Your teacher is reviewing it, and your score will show here when it's released.</Banner>
      ) : (
        <>
          <Card>
            <Text style={styles.score}>
              {a.score}/{a.max_score}
            </Text>
            <Muted>{Math.round(a.percent ?? 0)}%</Muted>
            {a.brief_pending_count ? <Muted>{plural(a.brief_pending_count, "written answer")} still to be marked, so your score may change.</Muted> : null}
          </Card>
          {board?.enabled ? (
            <Card>
              <Strong>Class leaderboard{board.my_rank ? ` · you are #${board.my_rank}` : ""}</Strong>
              {board.entries.slice(0, 10).map((e, i) => (
                <Row key={i} style={{ justifyContent: "space-between" }}>
                  {e.is_you ? <Strong>#{i + 1} You</Strong> : <Muted>#{i + 1}</Muted>}
                  <Muted>{Math.round(e.percent)}%</Muted>
                </Row>
              ))}
            </Card>
          ) : null}
          <SectionTitle>Review</SectionTitle>
          {a.review.map((r) => (
            <Review key={r.question_id} item={r} />
          ))}
        </>
      )}
    </Screen>
  )
}

function Review({ item: r }: { item: ReviewItem }) {
  const pending = r.qtype === "brief" && !r.confirmed
  return (
    <Card>
      <Row style={{ justifyContent: "space-between" }}>
        <Muted>Question {r.order}</Muted>
        <Pill tone={pending ? "amber" : (r.earned_marks ?? 0) > 0 ? "green" : "red"}>{pending ? "Not marked yet" : `${r.earned_marks ?? 0}/${r.marks}`}</Pill>
      </Row>
      <RichText bold>{r.prompt}</RichText>
      {r.qtype === "brief" ? (
        <>
          <Muted>Your answer</Muted>
          <RichText size={15}>{r.student_answer || "No answer"}</RichText>
          {r.model_answer ? (
            <>
              <Muted>Model answer</Muted>
              <RichText size={15}>{r.model_answer}</RichText>
            </>
          ) : null}
          {r.teacher_feedback || r.ai_feedback ? <Banner>{r.teacher_feedback || `AI feedback: ${r.ai_feedback}`}</Banner> : null}
        </>
      ) : (
        r.options.map((o, i) => <Choice key={i} index={i} text={o} multi={r.qtype === "multi"} selected={r.selected_indices.includes(i)} revealed correct={r.correct_indices.includes(i)} />)
      )}
    </Card>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  cell: { width: 44, height: 44, borderRadius: 12, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.card, alignItems: "center", justifyContent: "center" },
  cellDone: { backgroundColor: colors.brand, borderColor: colors.brand },
  cellNow: { borderColor: colors.text },
  cellText: { fontSize: 15, fontWeight: "600", color: colors.text },
  score: { fontSize: 34, fontWeight: "700", color: colors.brand },
})
