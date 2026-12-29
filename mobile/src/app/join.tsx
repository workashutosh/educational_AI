import { useEffect, useState } from "react"

import { Button, ErrorText, Field, Muted, Screen } from "@/components/ui"
import { api, BUILT_IN_SERVER, errorMessage, loadServer, setServer } from "@/lib/api"
import { useAuth } from "@/lib/auth"
import type { Session } from "@/lib/types"

const EMPTY = { join_code: "", full_name: "", username: "", email: "", password: "", password_confirm: "" }

export default function Join() {
  const { signIn } = useAuth()
  const [address, setAddress] = useState("")
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const field = (key: keyof typeof EMPTY) => ({
    value: form[key],
    onChangeText: (value: string) => setForm((f) => ({ ...f, [key]: value })),
  })

  useEffect(() => {
    void loadServer().then(setAddress)
  }, [])

  async function submit() {
    setBusy(true)
    setError("")
    try {
      if (!BUILT_IN_SERVER) await setServer(address)
      await signIn(await api<Session>("auth/register/join/", { method: "POST", body: { ...form, role: "student" }, auth: false }))
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen>
      <Muted>Ask your teacher for the join code, then create your student account.</Muted>
      {BUILT_IN_SERVER ? null : (
        <Field label="Server address" value={address} onChangeText={setAddress} placeholder="school.example.com" autoCapitalize="none" autoCorrect={false} keyboardType="url" />
      )}
      <Field label="Join code" {...field("join_code")} autoCapitalize="characters" autoCorrect={false} />
      <Field label="Full name" {...field("full_name")} autoComplete="name" />
      <Field label="Username" {...field("username")} autoCapitalize="none" autoCorrect={false} autoComplete="username-new" />
      <Field label="Email" {...field("email")} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
      <Field label="Password" hint="At least 8 characters." secure {...field("password")} autoCapitalize="none" autoComplete="new-password" />
      <Field label="Confirm password" secure {...field("password_confirm")} autoCapitalize="none" autoComplete="new-password" />
      <ErrorText>{error}</ErrorText>
      <Button title="Create account" onPress={() => void submit()} busy={busy} />
    </Screen>
  )
}
