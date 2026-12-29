import { router } from "expo-router"
import { useCallback } from "react"

import { Card, Empty, LoadState, Muted, Pill, Row, Screen, SectionTitle, Strong } from "@/components/ui"
import { api } from "@/lib/api"
import { formatDate } from "@/lib/format"
import type { Lecture } from "@/lib/types"
import { useLoad } from "@/lib/useLoad"

export default function Lectures() {
  const { data, error, refreshing, refresh, reload } = useLoad(useCallback(() => api<Lecture[]>("lectures/"), []))
  const upcoming = (data ?? []).filter((l) => l.status !== "ended").sort((a, b) => Number(b.status === "live") - Number(a.status === "live") || a.starts_at.localeCompare(b.starts_at))
  const past = (data ?? []).filter((l) => l.status === "ended").sort((a, b) => b.starts_at.localeCompare(a.starts_at))
  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      {!data ? <LoadState error={error} onRetry={reload} /> : null}
      {data && !data.length ? <Empty icon="videocam-outline">No lectures scheduled yet.</Empty> : null}
      {upcoming.map((l) => <LectureCard key={l.id} lecture={l} />)}
      {past.length ? <SectionTitle>Past lectures</SectionTitle> : null}
      {past.map((l) => <LectureCard key={l.id} lecture={l} />)}
    </Screen>
  )
}

function LectureCard({ lecture: l }: { lecture: Lecture }) {
  return (
    <Card onPress={() => router.push(`/lectures/${l.id}`)}>
      <Row style={{ justifyContent: "space-between" }}>
        <Muted>{l.bucket_name}</Muted>
        {l.status === "live" ? <Pill tone="red">Live now</Pill> : null}
      </Row>
      <Strong>{l.title}</Strong>
      <Muted>{formatDate(l.starts_at, true)}</Muted>
    </Card>
  )
}
