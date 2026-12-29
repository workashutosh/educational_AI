import Ionicons from "@expo/vector-icons/Ionicons"
import { router, useLocalSearchParams } from "expo-router"
import { useCallback } from "react"
import { StyleSheet, View } from "react-native"

import { Banner, Card, LoadState, Muted, Pill, Progress, Row, Screen, SectionTitle, Strong, Title } from "@/components/ui"
import { api } from "@/lib/api"
import { plural } from "@/lib/format"
import { colors } from "@/lib/theme"
import type { Course } from "@/lib/types"
import { useLoad } from "@/lib/useLoad"

type Board = { rows: { rank: number; xp: number; display_name: string; is_you: boolean }[]; you: { rank: number; xp: number } | null }

export default function CourseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const load = useCallback(async () => {
    const course = await api<Course>(`courses/${id}/`)
    const board = course.show_leaderboard ? await api<Board>(`courses/${id}/leaderboard/`).catch(() => null) : null
    return { course, board }
  }, [id])
  const { data, error, refreshing, refresh, reload } = useLoad(load)
  if (!data) return <Screen><LoadState error={error} onRetry={reload} /></Screen>

  const { course, board } = data
  const done = course.lessons_done ?? 0
  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Pill tone="blue">{course.bucket.name}</Pill>
      <Title>{course.title}</Title>
      {course.description ? <Muted>{course.description}</Muted> : null}
      <Progress percent={course.lesson_count ? (100 * done) / course.lesson_count : 0} label="Course progress" />
      <Muted>
        {done} of {plural(course.lesson_count, "lesson")} · {course.xp_earned ?? 0} XP
      </Muted>
      {course.completed ? <Banner tone="green">🎉 You finished this course and earned its badge. Replay any lesson to improve your XP.</Banner> : null}

      {course.lessons?.map((l) => (
        <Card key={l.id} onPress={l.unlocked ? () => router.push(`/lesson/${l.id}?course=${course.id}`) : undefined} style={[styles.lesson, !l.unlocked && { opacity: 0.55 }]}>
          <View style={[styles.dot, l.done && { backgroundColor: colors.success }]}>
            <Ionicons name={l.done ? "checkmark" : l.unlocked ? "play" : "lock-closed"} size={18} color={l.done ? "#fff" : colors.brand} />
          </View>
          <View style={{ flex: 1 }}>
            <Strong>
              {l.order + 1}. {l.title}
            </Strong>
            <Muted>
              {l.done ? `${l.correct}/${l.total} correct · ${l.xp_earned} XP` : l.unlocked ? `${plural(l.question_count, "question")} · up to ${l.xp} XP` : "Finish the lesson before this one"}
            </Muted>
          </View>
        </Card>
      ))}

      {board?.rows.length ? (
        <>
          <SectionTitle>Leaderboard</SectionTitle>
          <Card>
            {board.rows.map((r) => (
              <Row key={r.rank} style={{ justifyContent: "space-between" }}>
                {r.is_you ? <Strong>#{r.rank} You</Strong> : <Muted>{r.display_name}</Muted>}
                <Muted>{r.xp} XP</Muted>
              </Row>
            ))}
            {board.you && !board.rows.some((r) => r.is_you) ? <Strong>#{board.you.rank} You · {board.you.xp} XP</Strong> : null}
          </Card>
        </>
      ) : null}
    </Screen>
  )
}

const styles = StyleSheet.create({
  lesson: { flexDirection: "row", alignItems: "center", gap: 12 },
  dot: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.brandSoft, alignItems: "center", justifyContent: "center" },
})
