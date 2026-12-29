import Constants from "expo-constants"
import { router } from "expo-router"

import { Button, Card, ListItem, Muted, Screen, Strong } from "@/components/ui"
import { useAuth, useSession } from "@/lib/auth"
import { confirm } from "@/lib/dialogs"

export default function More() {
  const { user, school } = useSession()
  const { signOut } = useAuth()

  async function askSignOut() {
    if (await confirm("Sign out?", "This signs you out of ClassKit on every device.", "Sign out")) await signOut()
  }

  return (
    <Screen inTabs>
      <Card>
        <Strong>{user.full_name || user.username}</Strong>
        <Muted>
          {user.username} · {school?.name}
        </Muted>
      </Card>
      <ListItem icon="document-text-outline" title="Homework" subtitle="Submit work and see feedback" onPress={() => router.push("/homework")} />
      <ListItem icon="layers-outline" title="Flashcards" subtitle="A few minutes a day" onPress={() => router.push("/flashcards")} />
      <ListItem icon="videocam-outline" title="Lectures" subtitle="Join live classes" onPress={() => router.push("/lectures")} />
      <ListItem icon="help-circle-outline" title="My doubts" subtitle="Questions for your teacher" onPress={() => router.push("/doubts")} />
      <ListItem icon="trending-up-outline" title="My progress" subtitle="Topics and attendance" onPress={() => router.push("/progress")} />
      <ListItem icon="key-outline" title="Change password" onPress={() => router.push("/password")} />
      <Button title="Sign out" kind="plain" icon="log-out-outline" onPress={() => void askSignOut()} />
      <Muted>ClassKit {Constants.expoConfig?.version}</Muted>
    </Screen>
  )
}
