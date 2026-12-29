import { router } from "expo-router"
import { useCallback } from "react"

import { Card, Empty, LoadState, Muted, Pill, Row, Screen, Strong } from "@/components/ui"
import { api } from "@/lib/api"
import { formatDate, homeworkStatus, plural } from "@/lib/format"
import type { Homework } from "@/lib/types"
import { useLoad } from "@/lib/useLoad"

export default function HomeworkList() {
  const { data, error, refreshing, refresh, reload } = useLoad(useCallback(() => api<Homework[]>("homework/"), []))
  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      {!data ? <LoadState error={error} onRetry={reload} /> : null}
      {data && !data.length ? <Empty icon="document-text-outline">No homework right now.</Empty> : null}
      {data?.map((h) => (
        <Card key={h.id} onPress={() => router.push(`/homework/${h.id}`)}>
          <Row style={{ justifyContent: "space-between" }}>
            <Muted>{h.bucket_name}</Muted>
            <Pill tone={homeworkStatus[h.my_status].tone}>{homeworkStatus[h.my_status].label}</Pill>
          </Row>
          <Strong>{h.title}</Strong>
          <Muted>
            {h.due_at ? `Due ${formatDate(h.due_at, true)} · ` : ""}
            {plural(h.max_marks, "mark")}
          </Muted>
        </Card>
      ))}
    </Screen>
  )
}
