import { router } from "expo-router"
import { useCallback } from "react"

import { Empty, ListItem, LoadState, Screen } from "@/components/ui"
import { api } from "@/lib/api"
import { formatDate } from "@/lib/format"
import type { ChatSession } from "@/lib/types"
import { useLoad } from "@/lib/useLoad"

export default function Chats() {
  const { data, error, refreshing, refresh, reload } = useLoad(useCallback(() => api<ChatSession[]>("chat/sessions/"), []))
  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      {!data ? <LoadState error={error} onRetry={reload} /> : null}
      {data && !data.length ? <Empty icon="time-outline">Your past chats will show up here.</Empty> : null}
      {data?.map((s) => (
        <ListItem
          key={s.id}
          icon="chatbubble-outline"
          title={s.title || "Chat"}
          subtitle={[s.bucket_name, formatDate(s.updated_at)].filter(Boolean).join(" · ")}
          onPress={() => router.dismissTo(`/ask?session=${s.id}&n=${Date.now()}`)}
        />
      ))}
    </Screen>
  )
}
