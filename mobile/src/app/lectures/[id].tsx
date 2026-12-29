import Ionicons from "@expo/vector-icons/Ionicons"
import { router, useLocalSearchParams } from "expo-router"
import { useCallback, useState } from "react"
import { Linking, View } from "react-native"

import { Banner, Button, Card, ErrorText, LoadState, Muted, Pill, Row, Screen, SectionTitle, Title } from "@/components/ui"
import { api } from "@/lib/api"
import { formatDate } from "@/lib/format"
import { colors } from "@/lib/theme"
import type { Lecture } from "@/lib/types"
import { useLoad } from "@/lib/useLoad"

export default function LectureScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  // Opening the room during a live lecture is what marks the student present.
  const { data: l, error, refreshing, refresh, reload } = useLoad(useCallback(() => api<Lecture>(`lectures/${id}/room/`), [id]))
  const [linkError, setLinkError] = useState("")
  if (!l) return <Screen><LoadState error={error} onRetry={reload} /></Screen>

  const joinable = l.status !== "ended" && l.status !== "cancelled" && l.teams_join_url.startsWith("https://")
  const join = () => Linking.openURL(l.teams_join_url).catch(() => setLinkError("Could not open the meeting link."))

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Row>
        <Pill tone="blue">{l.bucket_name}</Pill>
        {l.status === "live" ? <Pill tone="red">Live now</Pill> : null}
        {l.status === "ended" ? <Pill>Ended</Pill> : null}
      </Row>
      <Title>{l.title}</Title>
      <Muted>
        {formatDate(l.starts_at, true)} to {new Date(l.ends_at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
      </Muted>
      {l.description ? <Muted>{l.description}</Muted> : null}
      {l.attendance ? <Banner tone={l.attendance.status === "late" ? "amber" : l.attendance.status === "absent" ? "red" : "green"}>Your attendance: {l.attendance.status}</Banner> : null}
      {joinable ? <Button title="Join meeting" icon="videocam-outline" onPress={() => void join()} /> : null}
      {!joinable && l.status !== "ended" ? <Banner>The meeting link isn't ready yet. Pull down to check again.</Banner> : null}
      <ErrorText>{linkError}</ErrorText>
      <Button title="Ask AI about this lecture" kind="soft" icon="chatbubble-ellipses-outline" onPress={() => router.dismissTo(`/ask?bucket=${l.bucket_id}&n=${Date.now()}`)} />
      {l.notes?.length ? (
        <>
          <SectionTitle>Class notes the AI can answer from</SectionTitle>
          <Card>
            {l.notes.map((n) => (
              <Row key={n.id}>
                <Ionicons name="document-outline" size={18} color={colors.muted} />
                <View style={{ flex: 1 }}>
                  <Muted>{n.original_filename}</Muted>
                </View>
              </Row>
            ))}
          </Card>
        </>
      ) : null}
    </Screen>
  )
}
