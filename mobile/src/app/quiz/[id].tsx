import { useLocalSearchParams } from "expo-router"
import { useCallback, useState } from "react"
import { View } from "react-native"

import { Choice } from "@/components/Choice"
import { RichText } from "@/components/RichText"
import { Button, Card, ErrorText, LoadState, Muted, Screen, Strong, Title } from "@/components/ui"
import { api, errorMessage } from "@/lib/api"
import type { Quiz } from "@/lib/types"
import { useLoad } from "@/lib/useLoad"

export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: quiz, error: loadError, reload } = useLoad(useCallback(() => api<Quiz>(`engagement/micro-quizzes/${id}/`), [id]))
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  if (!quiz) return <Screen><LoadState error={loadError} onRetry={reload} /></Screen>

  const attempt = quiz.my_attempt
  const given = attempt?.answers ?? answers

  async function submit() {
    setBusy(true)
    setError("")
    try {
      await api(`engagement/micro-quizzes/${id}/submit/`, { method: "POST", body: { answers } })
      await reload()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen footer={attempt ? null : <Button title="Submit" onPress={() => void submit()} busy={busy} disabled={quiz.questions.some((q) => answers[q.id] == null)} />}>
      <Title>{quiz.title}</Title>
      <Muted>{quiz.bucket_name}</Muted>
      {attempt ? (
        <Card>
          <Strong>
            You scored {attempt.score}/{attempt.max_score}
          </Strong>
        </Card>
      ) : null}
      {quiz.questions.map((q, n) => (
        <Card key={q.id}>
          <Muted>Question {n + 1}</Muted>
          <RichText bold>{q.prompt}</RichText>
          <View style={{ gap: 10 }}>
            {q.options.map((o, i) => (
              <Choice key={i} index={i} text={o} selected={given[q.id] === i} revealed={!!attempt} correct={q.correct_index === i} onPress={attempt || busy ? undefined : () => setAnswers((a) => ({ ...a, [q.id]: i }))} />
            ))}
          </View>
        </Card>
      ))}
      <ErrorText>{error}</ErrorText>
    </Screen>
  )
}
