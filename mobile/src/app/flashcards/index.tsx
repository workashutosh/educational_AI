import { router } from "expo-router"
import { useCallback, useState } from "react"

import { SubjectChips } from "@/components/SubjectChips"
import { Button, Card, Empty, ErrorText, LoadState, Muted, Progress, Row, Screen, Stat, Strong } from "@/components/ui"
import { api, errorMessage } from "@/lib/api"
import { confirm } from "@/lib/dialogs"
import { plural } from "@/lib/format"
import type { Deck } from "@/lib/types"
import { useLoad } from "@/lib/useLoad"

export default function Flashcards() {
  const [bucket, setBucket] = useState(0)
  const [error, setError] = useState("")
  const load = useCallback(async () => {
    const [decks, stats] = await Promise.all([
      api<Deck[]>(`learning/decks/${bucket ? `?bucket_id=${bucket}` : ""}`),
      api<{ reviews_today: number; reviews_7d: number }>("learning/study/stats/"),
    ])
    return { decks, stats }
  }, [bucket])
  const { data, error: loadError, refreshing, refresh, reload } = useLoad(load)
  const toStudy = data?.decks.reduce((n, d) => n + (d.progress?.to_study ?? 0), 0) ?? 0

  async function remove(d: Deck) {
    if (!(await confirm("Delete deck?", `"${d.title}" and its study history will be deleted.`, "Delete"))) return
    try {
      await api(`learning/decks/${d.id}/`, { method: "DELETE" })
      await reload()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <Screen
      refreshing={refreshing}
      onRefresh={refresh}
      footer={
        <Row>
          <Button title="New deck" kind="soft" icon="sparkles-outline" style={{ flex: 1 }} onPress={() => router.push("/flashcards/new")} />
          <Button title={toStudy ? `Study (${toStudy})` : "Study"} style={{ flex: 1 }} disabled={!toStudy} onPress={() => router.push(bucket ? `/flashcards/study?bucket=${bucket}` : "/flashcards/study")} />
        </Row>
      }
    >
      <SubjectChips value={bucket} onChange={setBucket} allowAll />
      <ErrorText>{error}</ErrorText>
      {!data ? (
        <LoadState error={loadError} onRetry={reload} />
      ) : (
        <>
          <Row>
            <Stat value={data.stats.reviews_today} label="Today" />
            <Stat value={data.stats.reviews_7d} label="This week" />
            <Stat value={toStudy} label="To study" />
          </Row>
          {!data.decks.length ? <Empty icon="layers-outline">No decks yet. Make one from your notes with New deck.</Empty> : null}
          {data.decks.map((d) => (
            <Card key={d.id} onPress={d.card_count ? () => router.push(`/flashcards/study?deck=${d.id}`) : undefined}>
              <Strong>{d.title}</Strong>
              <Muted>
                {d.bucket_name} · {plural(d.card_count, "card")} · {d.progress?.to_study ?? 0} to study
              </Muted>
              <Progress percent={d.progress?.total ? (100 * d.progress.learned) / d.progress.total : 0} label={`${d.title} learned`} />
              {d.can_edit ? <Button title="Delete" kind="plain" icon="trash-outline" style={{ alignSelf: "flex-start", paddingHorizontal: 0 }} onPress={() => void remove(d)} /> : null}
            </Card>
          ))}
        </>
      )}
    </Screen>
  )
}
