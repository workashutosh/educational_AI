import { Stack } from "expo-router"
import * as SplashScreen from "expo-splash-screen"
import { StatusBar } from "expo-status-bar"
import { useEffect } from "react"

import { AuthProvider, useAuth } from "@/lib/auth"
import { colors } from "@/lib/theme"

// Signed-out users start on the login screen; without this the router falls back to "join".
export const unstable_settings = { initialRouteName: "login" }

void SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Navigation />
    </AuthProvider>
  )
}

function Navigation() {
  const { session } = useAuth()
  const ready = session !== undefined

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync()
  }, [ready])

  if (!ready) return null
  return (
    <Stack
      screenOptions={{
        headerTintColor: colors.brand,
        headerTitleStyle: { color: colors.text },
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.bg },
        contentStyle: { backgroundColor: colors.bg },
        headerBackButtonDisplayMode: "minimal",
      }}
    >
      <Stack.Protected guard={!!session}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: "Home" }} />
        <Stack.Screen name="course/[id]" options={{ title: "Course" }} />
        <Stack.Screen name="lesson/[id]" options={{ title: "Lesson" }} />
        <Stack.Screen name="test/[id]" options={{ title: "Test" }} />
        <Stack.Screen name="quiz/[id]" options={{ title: "Quick check" }} />
        <Stack.Screen name="homework/index" options={{ title: "Homework" }} />
        <Stack.Screen name="homework/[id]" options={{ title: "Homework" }} />
        <Stack.Screen name="flashcards/index" options={{ title: "Flashcards" }} />
        <Stack.Screen name="flashcards/study" options={{ title: "Study" }} />
        <Stack.Screen name="flashcards/new" options={{ title: "New deck" }} />
        <Stack.Screen name="lectures/index" options={{ title: "Lectures" }} />
        <Stack.Screen name="lectures/[id]" options={{ title: "Lecture" }} />
        <Stack.Screen name="chats" options={{ title: "Chat history" }} />
        <Stack.Screen name="doubts" options={{ title: "My doubts" }} />
        <Stack.Screen name="progress" options={{ title: "My progress" }} />
        <Stack.Screen name="notifications" options={{ title: "Notifications" }} />
        <Stack.Screen name="password" options={{ title: "Change password" }} />
      </Stack.Protected>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="join" options={{ title: "Join your school" }} />
      </Stack.Protected>
    </Stack>
  )
}
