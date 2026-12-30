import * as DocumentPicker from "expo-document-picker"
import * as ImagePicker from "expo-image-picker"
import { useLocalSearchParams } from "expo-router"
import { useCallback, useState } from "react"
import { Text } from "react-native"

import { RichText } from "@/components/RichText"
import { Banner, Button, Card, ErrorText, Field, LoadState, Muted, Pill, Row, Screen, SectionTitle, Strong, Title } from "@/components/ui"
import { api, errorMessage } from "@/lib/api"
import { appendFile, openRemoteFile, type Picked } from "@/lib/files"
import { formatDate, homeworkStatus, plural } from "@/lib/format"
import { colors } from "@/lib/theme"
import type { Homework, Submission } from "@/lib/types"
import { useLoad } from "@/lib/useLoad"

// Same limits as the server.
const MAX_FILES = 10
const MAX_BYTES = 15 * 1024 * 1024
const TYPES = ["image/*", "application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain"]

export default function HomeworkScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: hw, error, refreshing, refresh, reload } = useLoad(useCallback(() => api<Homework>(`homework/${id}/`), [id]))
  const [fileError, setFileError] = useState("")
  if (!hw) return <Screen><LoadState error={error} onRetry={reload} /></Screen>

  const sub = hw.my_submission
  const canSubmit = hw.status === "published" && !sub?.released && !(hw.is_overdue && !hw.allow_late)
  const open = (url: string, name: string) => {
    setFileError("")
    openRemoteFile(url, name).catch((err) => setFileError(errorMessage(err)))
  }

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Pill tone={homeworkStatus[hw.my_status].tone}>{homeworkStatus[hw.my_status].label}</Pill>
      <Title>{hw.title}</Title>
      <Muted>
        {[hw.bucket_name, plural(hw.max_marks, "mark"), hw.due_at && `due ${formatDate(hw.due_at, true)}`, hw.created_by_name].filter(Boolean).join(" · ")}
      </Muted>
      {hw.instructions || hw.attachment_url ? (
        <Card>
          {hw.instructions ? <RichText>{hw.instructions}</RichText> : null}
          {hw.attachment_url ? <Button title={hw.attachment_name || "Worksheet"} kind="soft" icon="download-outline" onPress={() => open(hw.attachment_url!, hw.attachment_name || "worksheet.pdf")} /> : null}
        </Card>
      ) : null}
      <ErrorText>{fileError}</ErrorText>
      {sub ? <Submitted sub={sub} onOpen={open} /> : null}
      {canSubmit ? (
        <SubmitForm key={sub?.submitted_at ?? "new"} id={hw.id} sub={sub} onDone={reload} />
      ) : !sub ? (
        <Banner tone="red">{hw.status === "closed" ? "This homework is closed." : "The due date has passed and late work isn't accepted."}</Banner>
      ) : null}
    </Screen>
  )
}

function Submitted({ sub, onOpen }: { sub: Submission; onOpen: (url: string, name: string) => void }) {
  const score = sub.released ? (sub.teacher_score ?? sub.ai_score) : sub.ai_score
  return (
    <Card>
      <Strong>Your work</Strong>
      <Muted>
        Submitted {formatDate(sub.submitted_at, true)}
        {sub.is_late ? " · late" : ""}
      </Muted>
      {sub.text_answer ? <RichText size={15}>{sub.text_answer}</RichText> : null}
      {sub.files.map((f) => (
        <Button key={f.id} title={f.name} kind="soft" icon="attach-outline" onPress={() => onOpen(f.url, f.name)} />
      ))}
      {score != null ? (
        <>
          <Text style={{ fontSize: 28, fontWeight: "700", color: colors.brand }}>
            {score}/{sub.max_marks}
          </Text>
          <Muted>{sub.released ? "Marked by your teacher" : "AI estimate. Your teacher may change it."}</Muted>
          {sub.teacher_feedback || sub.ai_feedback ? <RichText size={15}>{sub.teacher_feedback || sub.ai_feedback}</RichText> : null}
        </>
      ) : (
        <Banner tone="amber">Waiting for your teacher to mark it.</Banner>
      )}
    </Card>
  )
}

function SubmitForm({ id, sub, onDone }: { id: number; sub?: Submission | null; onDone: () => Promise<void> }) {
  const [text, setText] = useState(sub?.text_answer ?? "")
  const [files, setFiles] = useState<Picked[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  function add(picked: Picked[]) {
    const tooBig = picked.find((f) => (f.size ?? 0) > MAX_BYTES)
    if (tooBig) return setError(`${tooBig.name} is larger than 15 MB.`)
    if (files.length + picked.length > MAX_FILES) return setError(`You can attach up to ${MAX_FILES} files.`)
    setError("")
    setFiles([...files, ...picked])
  }

  const images = (r: ImagePicker.ImagePickerResult) =>
    add(
      (r.assets ?? []).map((a, i) => {
        const type = a.mimeType ?? "image/jpeg"
        const ext = type.split("/")[1]?.replace("jpeg", "jpg") ?? "jpg"
        return { uri: a.uri, name: a.fileName ?? `photo-${files.length + i + 1}.${ext}`, type, size: a.fileSize, file: a.file }
      }),
    )

  async function takePhoto() {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync()
    if (!granted) return setError("Allow camera access in your phone's settings to take photos.")
    images(await ImagePicker.launchCameraAsync({ quality: 0.7 }))
  }

  async function pickPhotos() {
    images(await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsMultipleSelection: true, selectionLimit: MAX_FILES, quality: 0.7,
      // iPhones store HEIC, which the server can't read for marking. Ask iOS for JPEG.
      preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible }))
  }

  async function pickFiles() {
    const r = await DocumentPicker.getDocumentAsync({ type: TYPES, multiple: true })
    add((r.assets ?? []).map((a) => ({ uri: a.uri, name: a.name, type: a.mimeType ?? "application/octet-stream", size: a.size, file: a.file })))
  }

  async function submit() {
    setBusy(true)
    setError("")
    try {
      const form = new FormData()
      form.append("text_answer", text)
      for (const f of files) appendFile(form, "files", f)
      await api(`homework/${id}/submit/`, { method: "POST", form })
      await onDone()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <SectionTitle>{sub ? "Change your submission" : "Submit your work"}</SectionTitle>
      <Field label="Your answer" value={text} onChangeText={setText} multiline placeholder="Type here, or add photos of your notebook" />
      <Row>
        <Button title="Camera" kind="soft" icon="camera-outline" style={{ flex: 1 }} onPress={() => void takePhoto()} />
        <Button title="Photos" kind="soft" icon="images-outline" style={{ flex: 1 }} onPress={() => void pickPhotos()} />
        <Button title="File" kind="soft" icon="attach-outline" style={{ flex: 1 }} onPress={() => void pickFiles()} />
      </Row>
      {files.map((f, i) => (
        <Row key={`${f.uri}-${i}`} style={{ justifyContent: "space-between" }}>
          <Text style={{ flex: 1, color: colors.text }} numberOfLines={1}>
            {f.name}
          </Text>
          <Button title="Remove" kind="plain" onPress={() => setFiles(files.filter((_, j) => j !== i))} />
        </Row>
      ))}
      <ErrorText>{error}</ErrorText>
      <Button title={sub ? "Submit again" : "Submit"} onPress={() => void submit()} busy={busy} disabled={!text.trim() && !files.length} />
    </>
  )
}
