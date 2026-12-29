import { useCallback, useState } from "react"

import { RichText } from "@/components/RichText"
import { SubjectChips } from "@/components/SubjectChips"
import { Button, Card, Empty, ErrorText, Field, LoadState, Muted, Pill, Row, Screen, Strong } from "@/components/ui"
import { api, errorMessage } from "@/lib/api"
import { useSession } from "@/lib/auth"
import { formatDate } from "@/lib/format"
import type { Doubt, Page } from "@/lib/types"
import { useLoad } from "@/lib/useLoad"

export default function Doubts() {
  const { buckets } = useSession()
  const [limit, setLimit] = useState(20)
  const { data, error: loadError, refreshing, refresh, reload } = useLoad(useCallback(() => api<Page<Doubt>>(`learning/doubts/?limit=${limit}`), [limit]))
  const [writing, setWriting] = useState(false)
  const [bucket, setBucket] = useState(buckets[0]?.id ?? 0)
  const [question, setQuestion] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function send() {
    setBusy(true)
    setError("")
    try {
      await api("learning/doubts/", { method: "POST", body: { bucket_id: bucket, question: question.trim() } })
      setQuestion("")
      setWriting(false)
      await reload()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      {writing ? (
        <Card>
          <Strong>Ask your {buckets.find((b) => b.id === bucket)?.name} teacher</Strong>
          <SubjectChips value={bucket} onChange={setBucket} />
          <Field label="Your question" multiline value={question} onChangeText={setQuestion} maxLength={4000} />
          <ErrorText>{error}</ErrorText>
          <Row>
            <Button title="Cancel" kind="soft" style={{ flex: 1 }} onPress={() => setWriting(false)} />
            <Button title="Send" style={{ flex: 1 }} busy={busy} disabled={!question.trim()} onPress={() => void send()} />
          </Row>
        </Card>
      ) : (
        <Button title="Ask a teacher" icon="add" disabled={!buckets.length} onPress={() => setWriting(true)} />
      )}
      {!data ? <LoadState error={loadError} onRetry={reload} /> : null}
      {data && !data.results.length ? <Empty icon="help-circle-outline">No doubts yet. Questions the AI can't answer are sent to your teacher and show up here.</Empty> : null}
      {data?.results.map((d) => (
        <Card key={d.id}>
          <Row style={{ justifyContent: "space-between" }}>
            <Muted>
              {d.bucket_name} · {formatDate(d.created_at)}
            </Muted>
            <Pill tone={d.status === "answered" ? "green" : d.status === "open" ? "amber" : "gray"}>{d.status === "answered" ? "Answered" : d.status === "open" ? "Waiting" : "Closed"}</Pill>
          </Row>
          <RichText bold>{d.question}</RichText>
          {d.answer ? (
            <>
              <RichText size={15}>{d.answer}</RichText>
              <Muted>{d.answered_by_name}</Muted>
            </>
          ) : null}
        </Card>
      ))}
      {data?.next_offset != null ? <Button title="Show more" kind="plain" onPress={() => setLimit(limit + 20)} /> : null}
    </Screen>
  )
}
