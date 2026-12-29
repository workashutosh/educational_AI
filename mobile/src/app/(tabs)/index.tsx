import Ionicons from "@expo/vector-icons/Ionicons"
import { router, type Href } from "expo-router"
import { useCallback } from "react"
import { Pressable, StyleSheet, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { Banner, Card, ListItem, LoadState, Muted, Progress, Row, Screen, SectionTitle, Stat, Strong, Title } from "@/components/ui"
import { api } from "@/lib/api"
import { useSession } from "@/lib/auth"
import { formatDate, plural } from "@/lib/format"
import { colors } from "@/lib/theme"
import type { Course, Homework, LearnerStats, Lecture, Summary, TestRow } from "@/lib/types"
import { useLoad } from "@/lib/useLoad"

export default function Home() {
  const { user, school, buckets } = useSession()
  const { top } = useSafeAreaInsets()
  const load = useCallback(async () => {
    const [summary, stats, courses, homework, tests, lectures] = await Promise.all([
      api<Summary>("engagement/summary/"),
      api<LearnerStats>("courses/stats/"),
      api<Course[]>("courses/"),
      api<Homework[]>("homework/"),
      api<TestRow[]>("mock-tests/"),
      api<Lecture[]>("lectures/"),
    ])
    return { summary, stats, courses, homework, tests, lectures }
  }, [])
  const { data, error, refreshing, refresh, reload } = useLoad(load)

  const next = data?.courses.find((c) => !c.completed && c.lesson_count > 0)
  const todo = data ? todoItems(data) : []
  const unread = data?.summary.unread_notifications ?? 0

  return (
    <Screen inTabs refreshing={refreshing} onRefresh={refresh}>
      <Row style={{ paddingTop: top, justifyContent: "space-between" }}>
        <View style={{ flex: 1 }}>
          <Title>Hi, {user.full_name.split(" ")[0] || user.username}</Title>
          <Muted>{school?.name}</Muted>
        </View>
        <Pressable
          onPress={() => router.push("/notifications")}
          style={styles.bell}
          accessibilityRole="button"
          accessibilityLabel={unread ? `Notifications, ${unread} unread` : "Notifications"}
        >
          <Ionicons name="notifications-outline" size={24} color={colors.text} />
          {unread ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unread > 9 ? "9+" : unread}</Text>
            </View>
          ) : null}
        </Pressable>
      </Row>

      {!data ? (
        <LoadState error={error} onRetry={reload} />
      ) : (
        <>
          {error ? <Banner tone="amber">{error} Showing what was loaded last.</Banner> : null}
          <Row>
            <Stat value={`🔥 ${data.summary.streak.current_streak}`} label="Day streak" />
            <Stat value={data.stats.total_xp} label="XP" />
            <Stat value={data.stats.badges} label={data.stats.badges === 1 ? "Badge" : "Badges"} />
          </Row>

          {!buckets.length ? (
            <Banner tone="amber">You don't have any subjects yet. Ask your teacher to give you access.</Banner>
          ) : null}

          {next ? (
            <Card onPress={() => router.push(`/course/${next.id}`)} style={styles.hero}>
              <Text style={styles.heroLabel}>{next.lessons_done ? "Continue learning" : "Start learning"}</Text>
              <Text style={styles.heroTitle}>{next.title}</Text>
              <Text style={styles.heroLabel}>
                {next.lessons_done ?? 0} of {plural(next.lesson_count, "lesson")} done
              </Text>
            </Card>
          ) : null}

          <SectionTitle>To do</SectionTitle>
          {todo.length ? todo.map((t) => <ListItem key={t.key} icon={t.icon} title={t.title} subtitle={t.subtitle} onPress={() => router.push(t.href)} />) : <Muted>You're all caught up. Nice work!</Muted>}

          {data.summary.mastery.length ? (
            <>
              <SectionTitle>Subject progress</SectionTitle>
              <Card onPress={() => router.push("/progress")}>
                {data.summary.mastery.map((m) => (
                  <View key={m.bucket_id} style={{ gap: 6 }}>
                    <Row style={{ justifyContent: "space-between" }}>
                      <Strong>{m.bucket_name}</Strong>
                      <Muted>{Math.round(m.score)}%</Muted>
                    </Row>
                    <Progress percent={m.score} label={m.bucket_name} />
                  </View>
                ))}
              </Card>
            </>
          ) : null}
        </>
      )}
    </Screen>
  )
}

type Todo = { key: string; icon: "videocam-outline" | "document-text-outline" | "clipboard-outline" | "flash-outline"; title: string; subtitle: string; href: Href }

function todoItems(d: { summary: Summary; homework: Homework[]; tests: TestRow[]; lectures: Lecture[] }): Todo[] {
  const live = d.lectures.filter((l) => l.status === "live")
  const homework = d.homework
    .filter((h) => h.status === "published" && (h.my_status === "pending" || (h.my_status === "overdue" && h.allow_late)))
    .sort((a, b) => (a.due_at ?? "9999").localeCompare(b.due_at ?? "9999"))
  const tests = d.tests.filter((t) => t.status === "published" && t.my_status !== "submitted")
  return [
    ...live.map((l): Todo => ({ key: `l${l.id}`, icon: "videocam-outline", title: l.title, subtitle: `Live now · ${l.bucket_name}`, href: `/lectures/${l.id}` })),
    ...homework.map((h): Todo => ({
      key: `h${h.id}`,
      icon: "document-text-outline",
      title: h.title,
      subtitle: h.my_status === "overdue" ? `Overdue · ${h.bucket_name}` : h.due_at ? `Due ${formatDate(h.due_at, true)}` : h.bucket_name,
      href: `/homework/${h.id}`,
    })),
    ...tests.map((t): Todo => ({
      key: `t${t.id}`,
      icon: "clipboard-outline",
      title: t.title,
      subtitle: t.my_status === "in_progress" ? "Test in progress, tap to continue" : `Test · ${t.duration_minutes} min`,
      href: `/test/${t.id}`,
    })),
    ...d.summary.open_micro_quizzes.map((q): Todo => ({ key: `q${q.id}`, icon: "flash-outline", title: q.title, subtitle: `Quick check · ${q.bucket_name}`, href: `/quiz/${q.id}` })),
  ].slice(0, 8)
}

const styles = StyleSheet.create({
  bell: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  badge: { position: "absolute", top: 4, right: 2, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: colors.danger, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  badgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  hero: { backgroundColor: colors.brand, borderColor: colors.brand },
  heroLabel: { color: "#dbe8ff", fontSize: 14 },
  heroTitle: { color: "#fff", fontSize: 20, lineHeight: 26, fontWeight: "700" },
})
