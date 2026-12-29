import Ionicons from "@expo/vector-icons/Ionicons"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { router, useLocalSearchParams } from "expo-router"
import { useEffect, useRef, useState } from "react"
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ScrollViewInstance } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { RichText } from "@/components/RichText"
import { SubjectChips } from "@/components/SubjectChips"
import { Button, Empty, ErrorText, Loading, Muted, Row } from "@/components/ui"
import { api, errorMessage } from "@/lib/api"
import { useSession } from "@/lib/auth"
import { colors } from "@/lib/theme"
import type { AskSource, ChatMessage, ChatSession } from "@/lib/types"

const LANG_KEY = "classkit_language"
type Language = { code: string; name: string }
type AskResult = { answer: string; sources?: AskSource[]; suggestions?: string[]; session?: { id: number }; message_id?: number | null; doubt_id?: number | null }

export default function Ask() {
  const { buckets } = useSession()
  const { top } = useSafeAreaInsets()
  // `n` makes repeat visits to the same link take effect.
  const params = useLocalSearchParams<{ bucket?: string; session?: string; q?: string; n?: string }>()
  const [bucket, setBucket] = useState(buckets[0]?.id ?? 0)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [sessionId, setSessionId] = useState<number | null>(null)
  const [input, setInput] = useState("")
  const [asking, setAsking] = useState(false)
  const [opening, setOpening] = useState(false)
  const [error, setError] = useState("")
  const [languages, setLanguages] = useState<Language[]>([])
  const [language, setLanguage] = useState("en")
  const [pickLanguage, setPickLanguage] = useState(false)
  const scroll = useRef<ScrollViewInstance>(null)
  // Bumped when the conversation changes, so a slow answer can't land in another chat.
  const chat = useRef(0)

  useEffect(() => {
    void AsyncStorage.getItem(LANG_KEY).then((l) => l && setLanguage(l))
    api<Language[]>("languages/").then(setLanguages, () => {})
  }, [])

  function reset(nextBucket = bucket) {
    chat.current++
    setBucket(nextBucket)
    setMessages([])
    setSessionId(null)
    setAsking(false)
    setError("")
  }

  useEffect(() => {
    const target = Number(params.bucket)
    if (params.session) {
      reset()
      const mine = chat.current
      setOpening(true)
      api<ChatSession>(`chat/sessions/${params.session}/`)
        .then((s) => {
          if (mine !== chat.current) return
          setBucket(s.bucket)
          setSessionId(s.id)
          setMessages((s.messages ?? []).map((m) => ({ ...m, message_id: m.role === "assistant" ? m.id : null })))
        })
        .catch((err) => mine === chat.current && setError(errorMessage(err)))
        .finally(() => setOpening(false))
    } else if (buckets.some((b) => b.id === target)) {
      reset(target)
    }
    if (params.q) setInput(params.q)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.bucket, params.session, params.q, params.n])

  async function send(text: string) {
    const query = text.trim()
    if (!query || asking || opening) return
    const mine = chat.current
    const before = messages
    setInput("")
    setError("")
    setAsking(true)
    setMessages([...before, { role: "user", content: query }])
    try {
      let sid = sessionId
      if (!sid) {
        sid = (await api<ChatSession>("chat/sessions/", { method: "POST", body: { bucket_id: bucket, title: "New chat" } })).id
        if (mine !== chat.current) return
        setSessionId(sid)
      }
      const res = await api<AskResult>("ask/", {
        method: "POST",
        timeoutMs: 120_000,
        body: { query, bucket_id: bucket, session_id: sid, language, history: before.map(({ role, content }) => ({ role, content })) },
      })
      if (mine !== chat.current) return
      setMessages([
        ...before,
        { role: "user", content: query },
        { role: "assistant", content: res.answer, sources: res.sources, suggestions: res.suggestions, message_id: res.message_id, doubt_id: res.doubt_id },
      ])
    } catch (err) {
      if (mine !== chat.current) return
      setMessages(before)
      setInput(query)
      setError(errorMessage(err))
    } finally {
      if (mine === chat.current) setAsking(false)
    }
  }

  function chooseLanguage(code: string) {
    setLanguage(code)
    setPickLanguage(false)
    void AsyncStorage.setItem(LANG_KEY, code)
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      <Row style={[styles.header, { paddingTop: top + 8 }]}>
        <Text style={styles.headerTitle}>Ask AI</Text>
        {languages.length ? <IconButton icon="language-outline" label="Answer language" onPress={() => setPickLanguage(true)} /> : null}
        <IconButton icon="time-outline" label="Chat history" onPress={() => router.push("/chats")} />
        <IconButton icon="create-outline" label="New chat" onPress={() => reset()} />
      </Row>
      {!buckets.length ? (
        <Empty icon="folder-open-outline">You don't have any subjects yet. Ask your teacher to give you access.</Empty>
      ) : (
        <>
          <View style={styles.subjects}>
            <SubjectChips value={bucket} onChange={(b) => b !== bucket && reset(b)} />
          </View>
          <ScrollView
            ref={scroll}
            style={{ flex: 1 }}
            contentContainerStyle={styles.messages}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
          >
            {opening ? <Loading /> : null}
            {!messages.length && !opening ? (
              <Empty icon="chatbubble-ellipses-outline">Ask anything from your {buckets.find((b) => b.id === bucket)?.name} notes. Answers come from what your teacher uploaded.</Empty>
            ) : null}
            {messages.map((m, i) =>
              m.role === "user" ? (
                <View key={i} style={styles.mine}>
                  <Text style={styles.mineText}>{m.content}</Text>
                </View>
              ) : (
                <AnswerBubble key={i} message={m} last={i === messages.length - 1} onAsk={send} />
              ),
            )}
            {asking ? <Muted>Reading your notes…</Muted> : null}
            <ErrorText>{error}</ErrorText>
          </ScrollView>
          <Row style={styles.composer}>
            <TextInput
              style={styles.input}
              value={input}
              onChangeText={setInput}
              placeholder="Type your question"
              placeholderTextColor="#8a94a6"
              accessibilityLabel="Your question"
              multiline
              maxLength={4000}
            />
            <Pressable
              onPress={() => void send(input)}
              disabled={!input.trim() || asking || opening}
              accessibilityRole="button"
              accessibilityLabel="Send"
              style={[styles.send, (!input.trim() || asking || opening) && { opacity: 0.4 }]}
            >
              <Ionicons name="send" size={20} color="#fff" />
            </Pressable>
          </Row>
        </>
      )}

      <Modal visible={pickLanguage} transparent animationType="fade" onRequestClose={() => setPickLanguage(false)}>
        <Pressable style={styles.backdrop} onPress={() => setPickLanguage(false)} accessibilityLabel="Close">
          <View style={styles.sheet}>
            <Text style={styles.headerTitle}>Answer language</Text>
            <ScrollView>
              {languages.map((l) => (
                <Pressable key={l.code} style={styles.language} onPress={() => chooseLanguage(l.code)} accessibilityRole="radio" aria-checked={l.code === language}>
                  <Text style={{ fontSize: 16, color: colors.text }}>{l.name}</Text>
                  {l.code === language ? <Ionicons name="checkmark" size={20} color={colors.brand} /> : null}
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  )
}

function AnswerBubble({ message: m, last, onAsk }: { message: ChatMessage; last: boolean; onAsk: (q: string) => void }) {
  const [rating, setRating] = useState<1 | -1 | null>(null)
  const [doubt, setDoubt] = useState(m.doubt_id ?? null)
  const [error, setError] = useState("")

  async function rate(next: 1 | -1, askTeacher = false) {
    setError("")
    try {
      const res = await api<{ doubt_id: number | null }>("learning/feedback/", {
        method: "POST",
        body: { message_id: m.message_id, rating: next, reason: askTeacher ? "incomplete" : "", ask_teacher: askTeacher },
      })
      setRating(next)
      if (res.doubt_id) setDoubt(res.doubt_id)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const sources = [...new Set((m.sources ?? []).map((s) => (s.document_filename ?? "Notes") + (s.page_ref ? ` · ${s.page_ref}` : "")))]
  return (
    <View style={{ gap: 8 }}>
      <View style={styles.answer}>
        <RichText>{m.content}</RichText>
        {sources.length ? <Muted>From: {sources.slice(0, 4).join(", ")}</Muted> : null}
        {m.message_id ? (
          <Row>
            <IconButton icon={rating === 1 ? "thumbs-up" : "thumbs-up-outline"} label="Helpful" onPress={() => void rate(1)} />
            <IconButton icon={rating === -1 ? "thumbs-down" : "thumbs-down-outline"} label="Not helpful" onPress={() => void rate(-1)} />
            {rating === -1 && !doubt ? <Button title="Ask my teacher" kind="plain" onPress={() => void rate(-1, true)} /> : null}
          </Row>
        ) : null}
        {doubt ? <Button title="Sent to your teacher" icon="help-circle-outline" kind="soft" onPress={() => router.push("/doubts")} /> : null}
        <ErrorText>{error}</ErrorText>
      </View>
      {last
        ? m.suggestions?.map((s) => (
            <Pressable key={s} style={styles.suggestion} onPress={() => onAsk(s)} accessibilityRole="button">
              <Text style={{ color: colors.brand, fontSize: 14, lineHeight: 20 }}>{s}</Text>
            </Pressable>
          ))
        : null}
    </View>
  )
}

function IconButton({ icon, label, onPress }: { icon: React.ComponentProps<typeof Ionicons>["name"]; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={styles.icon}>
      <Ionicons name={icon} size={22} color={colors.brand} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: 16, gap: 0 },
  headerTitle: { flexGrow: 1, fontSize: 20, fontWeight: "700", color: colors.text },
  icon: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  subjects: { paddingHorizontal: 16, paddingBottom: 8 },
  messages: { padding: 16, gap: 12 },
  mine: { alignSelf: "flex-end", maxWidth: "85%", backgroundColor: colors.brand, borderRadius: 18, borderBottomRightRadius: 4, paddingHorizontal: 14, paddingVertical: 10 },
  mineText: { color: "#fff", fontSize: 16, lineHeight: 23 },
  answer: { backgroundColor: colors.card, borderRadius: 18, borderTopLeftRadius: 4, borderWidth: 1, borderColor: colors.border, padding: 14, gap: 10 },
  suggestion: { borderWidth: 1, borderColor: colors.brandBorder, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: colors.brandSoft },
  composer: { padding: 10, backgroundColor: colors.card, borderTopWidth: 1, borderColor: colors.border, alignItems: "flex-end" },
  input: { flex: 1, minHeight: 46, maxHeight: 130, borderRadius: 23, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 16, paddingVertical: 11, fontSize: 16, color: colors.text, backgroundColor: colors.bg },
  send: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.brand, alignItems: "center", justifyContent: "center" },
  backdrop: { flex: 1, backgroundColor: "#0008", justifyContent: "center", padding: 32 },
  sheet: { backgroundColor: colors.card, borderRadius: 20, padding: 20, maxHeight: "75%", gap: 8 },
  language: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
})
