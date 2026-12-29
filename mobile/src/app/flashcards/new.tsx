import { router } from "expo-router"
import { useState } from "react"

import { SubjectChips } from "@/components/SubjectChips"
import { Button, Chips, ErrorText, Field, Muted, Screen, Strong } from "@/components/ui"
import { api, errorMessage } from "@/lib/api"
import { useSession } from "@/lib/auth"
import type { Deck } from "@/lib/types"

const SIZES = [10, 15, 25].map((value) => ({ value, label: `${value} cards` }))

export default function NewDeck() {
  const { buckets } = useSession()
  const [bucket, setBucket] = useState(buckets[0]?.id ?? 0)
  const [prompt, setPrompt] = useState("")
  const [count, setCount] = useState(15)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function create() {
    setBusy(true)
    setError("")
    try {
      const deck = await api<Deck>("learning/decks/generate/", { method: "POST", body: { bucket_id: bucket, prompt: prompt.trim(), count }, timeoutMs: 180_000 })
      router.replace(`/flashcards/study?deck=${deck.id}`)
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <Screen footer={<Button title={busy ? "Writing your cards…" : "Create deck"} icon="sparkles-outline" busy={busy} disabled={!bucket || !prompt.trim()} onPress={() => void create()} />}>
      <Muted>AI makes the cards from your class notes. Only you can see this deck.</Muted>
      <Strong>Subject: {buckets.find((b) => b.id === bucket)?.name ?? "none yet"}</Strong>
      <SubjectChips value={bucket} onChange={setBucket} />
      <Field label="What should the cards cover?" placeholder="e.g. Newton's laws, formulas for motion" value={prompt} onChangeText={setPrompt} maxLength={2000} />
      <Strong>How many?</Strong>
      <Chips options={SIZES} value={count} onChange={setCount} />
      <ErrorText>{error}</ErrorText>
    </Screen>
  )
}
