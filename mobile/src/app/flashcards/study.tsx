import { router, useLocalSearchParams } from "expo-router"
import { useCallback, useEffect, useState } from "react"

import { RichText } from "@/components/RichText"
import { Button, Card, ErrorText, LoadState, Muted, Progress, Row, Screen, Title } from "@/components/ui"
import { api, errorMessage } from "@/lib/api"
import { plural } from "@/lib/format"
import type { StudyCard } from "@/lib/types"

const GRADES = [
  { button: "again", title: "Again" },
  { button: "hard", title: "Hard" },
  { button: "good", title: "Good" },
  { button: "easy", title: "Easy" },
]

export default function Study() {
  const { deck, bucket } = useLocalSearchParams<{ deck?: string; bucket?: string }>()
  const [cards, setCards] = useState<StudyCard[] | null>(null)
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const load = useCallback(() => {
    setError("")
    const filter = deck ? `?deck_id=${deck}` : bucket ? `?bucket_id=${bucket}` : ""
    api<{ cards: StudyCard[] }>(`learning/study/${filter}`).then(
      (q) => setCards(q.cards),
      (e) => setError(errorMessage(e)),
    )
  }, [deck, bucket])
  useEffect(load, [load])

  if (!cards) return <Screen><LoadState error={error} onRetry={load} /></Screen>

  const card = cards[index]
  if (!card) {
    return (
      <Screen footer={<Button title="Done" onPress={() => router.back()} />}>
        <Title>{cards.length ? "🎉 Session done!" : "Nothing to study"}</Title>
        <Muted>{cards.length ? `You reviewed ${plural(cards.length, "card")}. They'll come back just before you'd forget them.` : "You're up to date here. Come back later."}</Muted>
      </Screen>
    )
  }

  async function grade(button: string) {
    setBusy(true)
    setError("")
    try {
      await api("learning/study/review/", { method: "POST", body: { card_id: card.id, button } })
      setFlipped(false)
      setIndex(index + 1)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen
      footer={
        flipped ? (
          <>
            <Muted>How well did you know it?</Muted>
            <Row>
              {GRADES.map((g) => (
                <Button key={g.button} title={g.title} kind={g.button === "good" ? "solid" : "soft"} disabled={busy} style={{ flex: 1, paddingHorizontal: 4 }} onPress={() => void grade(g.button)} />
              ))}
            </Row>
          </>
        ) : (
          <Button title="Show answer" onPress={() => setFlipped(true)} />
        )
      }
    >
      <Progress percent={(100 * index) / cards.length} label="Session progress" />
      <Muted>
        {index + 1} of {cards.length} · {card.deck_title}
      </Muted>
      <Card style={{ minHeight: 240, justifyContent: "center", gap: 16 }} onPress={() => setFlipped(!flipped)}>
        <RichText key={`f${card.id}`} size={20} bold passTouches>
          {card.front}
        </RichText>
        {flipped ? (
          <RichText key={`b${card.id}`} size={17} passTouches>
            {card.back}
          </RichText>
        ) : null}
      </Card>
      <ErrorText>{error}</ErrorText>
    </Screen>
  )
}
