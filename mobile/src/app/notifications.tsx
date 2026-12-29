import { router, type Href } from "expo-router"
import { useCallback } from "react"

import { Button, Card, Empty, LoadState, Muted, Pill, Row, Screen, Strong } from "@/components/ui"
import { api } from "@/lib/api"
import { formatDate } from "@/lib/format"
import { appRoute } from "@/lib/links"
import type { Notice } from "@/lib/types"
import { useLoad } from "@/lib/useLoad"

export default function Notifications() {
  const { data, error, refreshing, refresh, reload } = useLoad(useCallback(() => api<Notice[]>("engagement/notifications/"), []))

  async function open(n: Notice) {
    // Marking as read is a nicety; never block opening on it.
    if (!n.is_read) await api(`engagement/notifications/${n.id}/read/`, { method: "POST" }).catch(() => {})
    const route = appRoute(n.link_path)
    if (route) router.push(route as Href)
    else await reload()
  }

  async function readAll() {
    await api("engagement/notifications/read-all/", { method: "POST" }).catch(() => {})
    await reload()
  }

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      {!data ? <LoadState error={error} onRetry={reload} /> : null}
      {data && !data.length ? <Empty icon="notifications-outline">No notifications yet.</Empty> : null}
      {data?.some((n) => !n.is_read) ? <Button title="Mark all as read" kind="soft" onPress={() => void readAll()} /> : null}
      {data?.map((n) => (
        <Card key={n.id} onPress={() => void open(n)}>
          <Row style={{ justifyContent: "space-between" }}>
            <Muted>{formatDate(n.created_at, true)}</Muted>
            {n.is_read ? null : <Pill tone="blue">New</Pill>}
          </Row>
          <Strong>{n.title}</Strong>
          {n.body ? <Muted>{n.body}</Muted> : null}
        </Card>
      ))}
    </Screen>
  )
}
