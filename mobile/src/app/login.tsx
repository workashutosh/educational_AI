import { router } from "expo-router"
import { useEffect, useState } from "react"
import { Image, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { Button, ErrorText, Field, Muted, Screen, Title } from "@/components/ui"
import { api, BUILT_IN_SERVER, errorMessage, loadServer, setServer } from "@/lib/api"
import { studentOnlyMessage, useAuth } from "@/lib/auth"
import type { Session } from "@/lib/types"

export default function Login() {
  const { signIn } = useAuth()
  const { top } = useSafeAreaInsets()
  const [address, setAddress] = useState("")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    void loadServer().then(setAddress)
  }, [])

  async function submit() {
    setBusy(true)
    setError("")
    try {
      if (!BUILT_IN_SERVER) await setServer(address)
      const session = await api<Session>("auth/login/", {
        method: "POST",
        body: { username: username.trim(), password },
        auth: false,
      })
      const blocked = studentOnlyMessage(session)
      // Just forget the token: the logout endpoint would sign them out of the website too.
      if (blocked) setError(blocked)
      else await signIn(session)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen>
      <View style={{ paddingTop: top + 32, gap: 8, marginBottom: 12 }}>
        <Image source={require("../../assets/icon.png")} style={{ width: 64, height: 64, borderRadius: 16 }} accessibilityLabel="ClassKit" />
        <Title>Welcome back</Title>
        <Muted>Sign in with the username or email your school gave you.</Muted>
      </View>
      {BUILT_IN_SERVER ? null : (
        <Field
          label="Server address"
          value={address}
          onChangeText={setAddress}
          placeholder="school.example.com"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
        />
      )}
      <Field label="Username or email" value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} autoComplete="username" />
      <Field label="Password" secure value={password} onChangeText={setPassword} autoCapitalize="none" autoComplete="current-password" onSubmitEditing={() => void submit()} />
      <ErrorText>{error}</ErrorText>
      <Button title="Sign in" onPress={() => void submit()} busy={busy} disabled={!username.trim() || !password || (!BUILT_IN_SERVER && !address.trim())} />
      <Button
        title="I have a school join code"
        kind="plain"
        onPress={() => {
          if (!BUILT_IN_SERVER && address.trim()) void setServer(address)
          router.push("/join")
        }}
      />
    </Screen>
  )
}
