import { router } from "expo-router"
import { useState } from "react"

import { Button, ErrorText, Field, Muted, Screen } from "@/components/ui"
import { api, errorMessage } from "@/lib/api"
import { useAuth } from "@/lib/auth"
import type { Session } from "@/lib/types"

export default function Password() {
  const { signIn } = useAuth()
  const [oldPassword, setOld] = useState("")
  const [newPassword, setNew] = useState("")
  const [repeat, setRepeat] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function save() {
    if (newPassword !== repeat) return setError("The new passwords don't match.")
    setBusy(true)
    setError("")
    try {
      await signIn(await api<Session>("auth/password/change/", { method: "POST", body: { old_password: oldPassword, new_password: newPassword } }))
      router.back()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen>
      <Muted>Changing your password signs you out on your other devices.</Muted>
      <Field label="Current password" secure value={oldPassword} onChangeText={setOld} autoCapitalize="none" autoComplete="current-password" />
      <Field label="New password" secure value={newPassword} onChangeText={setNew} autoCapitalize="none" autoComplete="new-password" />
      <Field label="Repeat new password" secure value={repeat} onChangeText={setRepeat} autoCapitalize="none" autoComplete="new-password" />
      <ErrorText>{error}</ErrorText>
      <Button title="Save" onPress={() => void save()} busy={busy} disabled={!oldPassword || !newPassword || !repeat} />
    </Screen>
  )
}
