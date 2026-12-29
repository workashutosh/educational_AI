import { router } from "expo-router"
import { useCallback } from "react"

import { Card, Empty, LoadState, Muted, Pill, Progress, Row, Screen, Strong } from "@/components/ui"
import { api } from "@/lib/api"
import { plural } from "@/lib/format"
import type { Course } from "@/lib/types"
import { useLoad } from "@/lib/useLoad"

export default function Courses() {
  const { data, error, refreshing, refresh, reload } = useLoad(useCallback(() => api<Course[]>("courses/"), []))
  return (
    <Screen inTabs refreshing={refreshing} onRefresh={refresh}>
      {!data ? <LoadState error={error} onRetry={reload} /> : null}
      {data && !data.length ? <Empty icon="book-outline">No courses yet. They appear here when your teacher publishes one.</Empty> : null}
      {data?.map((c) => {
        const done = c.lessons_done ?? 0
        return (
          <Card key={c.id} onPress={() => router.push(`/course/${c.id}`)}>
            <Row>
              <Pill tone="blue">{c.bucket.name}</Pill>
              {c.kind === "prep_kit" ? <Pill tone="amber">{examLabel(c.days_to_exam)}</Pill> : null}
              {c.completed ? <Pill tone="green">Completed</Pill> : null}
            </Row>
            <Strong>{c.title}</Strong>
            {c.description ? <Muted>{c.description}</Muted> : null}
            <Progress percent={c.lesson_count ? (100 * done) / c.lesson_count : 0} label={`${c.title} progress`} />
            <Muted>
              {done} of {plural(c.lesson_count, "lesson")} · {c.xp_earned ?? 0} XP
            </Muted>
          </Card>
        )
      })}
    </Screen>
  )
}

function examLabel(days: number | null): string {
  if (days == null || days < 0) return "Exam prep"
  return days === 0 ? "Exam today" : `Exam in ${plural(days, "day")}`
}
