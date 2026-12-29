import { router } from "expo-router"
import { useCallback } from "react"

import { Card, Empty, LoadState, Muted, Pill, Row, Screen, SectionTitle, Strong } from "@/components/ui"
import { api } from "@/lib/api"
import { plural } from "@/lib/format"
import type { TestRow } from "@/lib/types"
import { useLoad } from "@/lib/useLoad"

export default function Tests() {
  const { data, error, refreshing, refresh, reload } = useLoad(useCallback(() => api<TestRow[]>("mock-tests/"), []))
  const open = data?.filter((t) => t.my_status !== "submitted" && t.status === "published") ?? []
  const past = data?.filter((t) => !open.includes(t)) ?? []
  return (
    <Screen inTabs refreshing={refreshing} onRefresh={refresh}>
      {!data ? <LoadState error={error} onRetry={reload} /> : null}
      {data && !data.length ? <Empty icon="clipboard-outline">No tests yet. Tests your teacher assigns will show up here.</Empty> : null}
      {open.length ? <SectionTitle>To take</SectionTitle> : null}
      {open.map((t) => <TestCard key={t.id} test={t} />)}
      {past.length ? <SectionTitle>Past tests</SectionTitle> : null}
      {past.map((t) => <TestCard key={t.id} test={t} />)}
    </Screen>
  )
}

function TestCard({ test: t }: { test: TestRow }) {
  return (
    <Card onPress={() => router.push(`/test/${t.id}`)}>
      <Row style={{ justifyContent: "space-between" }}>
        <Muted>{t.bucket_name}</Muted>
        <StatusPill test={t} />
      </Row>
      <Strong>{t.title}</Strong>
      <Muted>
        {plural(t.question_count, "question")} · {t.duration_minutes} min · {plural(t.max_score, "mark")}
      </Muted>
    </Card>
  )
}

function StatusPill({ test: t }: { test: TestRow }) {
  if (t.my_status === "submitted")
    return t.my_results_released ? <Pill tone="green">{Math.round(t.my_percent ?? 0)}%</Pill> : <Pill tone="amber">With teacher</Pill>
  if (t.status === "closed") return <Pill>Missed</Pill>
  return t.my_status === "in_progress" ? <Pill tone="amber">In progress</Pill> : <Pill tone="blue">New</Pill>
}
