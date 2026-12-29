import Ionicons from "@expo/vector-icons/Ionicons"
import { Tabs } from "expo-router/js-tabs"

import type { IconName } from "@/components/ui"
import { colors } from "@/lib/theme"

const TABS: { name: string; title: string; icon: IconName; header?: boolean }[] = [
  { name: "index", title: "Home", icon: "home-outline", header: false },
  { name: "courses", title: "Courses", icon: "book-outline" },
  { name: "ask", title: "Ask AI", icon: "chatbubble-ellipses-outline", header: false },
  { name: "tests", title: "Tests", icon: "clipboard-outline" },
  { name: "more", title: "More", icon: "menu-outline" },
]

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.muted,
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.bg },
        headerTitleStyle: { color: colors.text, fontWeight: "700" },
      }}
    >
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            headerShown: t.header ?? true,
            tabBarIcon: ({ focused, size }) => <Ionicons name={t.icon} color={focused ? colors.brand : colors.muted} size={size} />,
          }}
        />
      ))}
    </Tabs>
  )
}
