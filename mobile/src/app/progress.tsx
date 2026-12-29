import { router } from "expo-router"
import { useCallback, useState } from "react"
import { View } from "react-native"

import { SubjectChips } from "@/components/SubjectChips"
import { Banner, Button, Card, Empty, ErrorText, LoadState, Muted, Pill, Progress, Row, Screen, SectionTitle, Strong } from "@/components/ui"
import { api, errorMessage } from "@/lib/api"
import { useSession } from "@/lib/auth"
import { formatDate, topicStatus } from "@/lib/format"
import type { Attendance, TopicReport } from "@/lib/types"
import { useLoad } from "@/lib/useLoad"

const ATTENDANCE_TONE = { present: "green", late: "amber", absent: "red" } as const

export default function ProgressScreen() {
  const { buckets } = useSession()
  const [bucket, setBucket] = useState(buckets[0]?.id ?? 0)
  const load = useCallback(async () => {
    const [report, attendance] = await Promise.all([
      bucket ? api<TopicReport>(`analytics/me/topics/?bucket_id=${bucket}`) : null,
      api<Attendance>("attendance/me/"),
    ])
    return { report, attendance }
  }, [bucket])
  const { data, error: loadError, refreshing, refresh, reload } = useLoad(load)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function practise() {
    setBusy(true)
    setError("")
    try {
      const res = await api<{ mock_test_id: number }>("analytics/me/practice/", { method: "POST", body: { bucket_id: bucket }, timeoutMs: 180_000 })
      router.push(`/test/${res.mock_test_id}`)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (!data) return <Screen><LoadState error={loadError} onRetry={reload} /></Screen>
  const { report, attendance } = data
  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <SubjectChips value={bucket} onChange={setBucket} />
      {report?.summary ? <Banner tone="amber">{report.summary}</Banner> : null}
      {report?.weak_topics.length ? <Button title={busy ? "Making your practice test…" : "Practise my weak topics"} icon="fitness-outline" busy={busy} onPress={() => void practise()} /> : null}
      <ErrorText>{error}</ErrorText>
      <SectionTitle>Topics</SectionTitle>
      {!report?.topics.length ? <Empty icon="trending-up-outline">Take a test or a quick check in this subject to see how you're doing in each topic.</Empty> : null}
      {report?.topics.map((t) => (
        <Card key={t.topic_id}>
          <Row style={{ justifyContent: "space-between" }}>
            <View style={{ flex: 1 }}>
              <Strong>{t.topic_name}</Strong>
            </View>
            <Pill tone={topicStatus[t.status].tone}>{topicStatus[t.status].label}</Pill>
          </Row>
          {t.accuracy != null ? <Progress percent={t.accuracy} label={`${t.topic_name} accuracy`} /> : null}
          {t.accuracy != null ? <Muted>{Math.round(t.accuracy)}% correct</Muted> : null}
        </Card>
      ))}

      {attendance.total ? (
        <>
          <SectionTitle>Attendance</SectionTitle>
          <Card>
            <Strong>
              {attendance.attended} of {attendance.total} lectures attended
            </Strong>
            <Progress percent={attendance.percent ?? 0} label="Attendance" />
            {attendance.recent.slice(0, 8).map((r) => (
              <Row key={r.lecture_id} style={{ justifyContent: "space-between" }}>
                <View style={{ flex: 1 }}>
                  <Muted>
                    {r.lecture_title} · {formatDate(r.starts_at)}
                  </Muted>
                </View>
                <Pill tone={ATTENDANCE_TONE[r.status as keyof typeof ATTENDANCE_TONE] ?? "gray"}>{r.status}</Pill>
              </Row>
            ))}
          </Card>
        </>
      ) : null}
    </Screen>
  )
}
