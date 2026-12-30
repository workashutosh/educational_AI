import Ionicons from "@expo/vector-icons/Ionicons"
import { useHeaderHeight } from "expo-router/react-navigation"
import { useState, type ComponentProps, type ReactNode } from "react"
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { colors, tones, type Tone } from "@/lib/theme"

export type IconName = ComponentProps<typeof Ionicons>["name"]

/** Android shows a ripple on press; iOS dims instead. */
const iosPressed = Platform.OS === "ios" ? { opacity: 0.6 } : null

type ScreenProps = {
  children: ReactNode
  refreshing?: boolean
  onRefresh?: () => void
  /** Pinned below the scrolling content. */
  footer?: ReactNode
  /** Tab screens already sit above the tab bar. */
  inTabs?: boolean
}

export function Screen({ children, refreshing, onRefresh, footer, inTabs }: ScreenProps) {
  const header = useHeaderHeight()
  const insets = useSafeAreaInsets()
  const bottom = inTabs ? 0 : insets.bottom
  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding" keyboardVerticalOffset={header}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[styles.content, { paddingBottom: 24 + (footer ? 0 : bottom) }]}
        keyboardShouldPersistTaps="handled"
        refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} colors={[colors.brand]} /> : undefined}
      >
        {children}
      </ScrollView>
      {footer ? <View style={[styles.footer, { paddingBottom: 12 + bottom }]}>{footer}</View> : null}
    </KeyboardAvoidingView>
  )
}

/** Loading, error and empty states for a screen driven by useLoad. */
export function LoadState({ error, onRetry }: { error: string; onRetry: () => void }) {
  if (!error) return <Loading />
  return (
    <View style={styles.empty}>
      <Ionicons name="cloud-offline-outline" size={40} color={colors.muted} />
      <Text style={styles.emptyText}>{error}</Text>
      <Button title="Try again" kind="soft" onPress={onRetry} />
    </View>
  )
}

export function Loading() {
  return <ActivityIndicator style={styles.loading} color={colors.brand} size="large" accessibilityLabel="Loading" />
}

export function Empty({ icon, children }: { icon: IconName; children: ReactNode }) {
  return (
    <View style={styles.empty}>
      <Ionicons name={icon} size={40} color={colors.muted} />
      <Text style={styles.emptyText}>{children}</Text>
    </View>
  )
}

export function ErrorText({ children }: { children: string }) {
  if (!children) return null
  return (
    <Text style={styles.error} accessibilityRole="alert">
      {children}
    </Text>
  )
}

export function Card({ children, onPress, style }: { children: ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle> }) {
  if (!onPress) return <View style={[styles.card, style]}>{children}</View>
  return (
    <Pressable onPress={onPress} accessibilityRole="button" android_ripple={{ color: colors.brandSoft }} style={({ pressed }) => [styles.card, style, pressed && iosPressed]}>
      {children}
    </Pressable>
  )
}

export function Title({ children }: { children: ReactNode }) {
  return <Text style={styles.title}>{children}</Text>
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <Text style={styles.section} accessibilityRole="header">
      {children}
    </Text>
  )
}

export function Strong({ children }: { children: ReactNode }) {
  return <Text style={styles.strong}>{children}</Text>
}

export function Muted({ children }: { children: ReactNode }) {
  return <Text style={styles.muted}>{children}</Text>
}

export function Pill({ children, tone = "gray" }: { children: ReactNode; tone?: Tone }) {
  return (
    <View style={[styles.pill, { backgroundColor: tones[tone].bg }]}>
      <Text style={[styles.pillText, { color: tones[tone].fg }]}>{children}</Text>
    </View>
  )
}

export function Banner({ children, tone = "blue" }: { children: ReactNode; tone?: Tone }) {
  return (
    <View style={[styles.banner, { backgroundColor: tones[tone].bg }]}>
      <Text style={{ color: tones[tone].fg, fontSize: 14, lineHeight: 20 }}>{children}</Text>
    </View>
  )
}

type ButtonProps = {
  title: string
  onPress: () => void
  kind?: "solid" | "soft" | "plain"
  icon?: IconName
  busy?: boolean
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export function Button({ title, onPress, kind = "solid", icon, busy, disabled, style }: ButtonProps) {
  const fg = kind === "solid" ? "#fff" : colors.brand
  const off = disabled || busy
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      aria-disabled={!!off} aria-busy={!!busy}
      android_ripple={{ color: kind === "solid" ? "#ffffff33" : colors.brandBorder }}
      style={({ pressed }) => [styles.button, kind === "solid" && styles.solid, kind === "soft" && styles.soft, off && styles.off, style, pressed && iosPressed]}
    >
      {busy ? <ActivityIndicator color={fg} size="small" /> : icon ? <Ionicons name={icon} size={18} color={fg} /> : null}
      <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>
    </Pressable>
  )
}

export function Field({ label, hint, secure, ...input }: TextInputProps & { label: string; hint?: string; secure?: boolean }) {
  const [shown, setShown] = useState(false)
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View>
        <TextInput
          testID={label}
          accessibilityLabel={label}
          placeholderTextColor="#8a94a6"
          secureTextEntry={secure && !shown}
          {...input}
          style={[styles.input, input.multiline && styles.multiline, secure && { paddingRight: 48 }]}
        />
        {secure ? (
          <Pressable
            onPress={() => setShown(!shown)}
            style={styles.eye}
            accessibilityRole="button"
            accessibilityLabel={shown ? "Hide password" : "Show password"}
          >
            <Ionicons name={shown ? "eye-off-outline" : "eye-outline"} size={20} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>
      {hint ? <Muted>{hint}</Muted> : null}
    </View>
  )
}

export function Progress({ percent, label }: { percent: number; label?: string }) {
  const value = Math.max(0, Math.min(100, Math.round(percent)))
  return (
    <View
      style={styles.track}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
    >
      <View style={[styles.fill, { width: `${value}%` }]} />
    </View>
  )
}

export function Stat({ value, label }: { value: ReactNode; label: string }) {
  return (
    <View style={styles.stat} accessible>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  )
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.row, style]}>{children}</View>
}

/** A tappable list line: icon, text, optional trailing element. */
export function ListItem(props: { icon: IconName; title: string; subtitle?: string; right?: ReactNode; onPress: () => void }) {
  return (
    <Card onPress={props.onPress} style={styles.item}>
      <View style={styles.itemIcon}>
        <Ionicons name={props.icon} size={20} color={colors.brand} />
      </View>
      <View style={styles.flex}>
        <Strong>{props.title}</Strong>
        {props.subtitle ? <Muted>{props.subtitle}</Muted> : null}
      </View>
      {props.right ?? <Ionicons name="chevron-forward" size={18} color={colors.muted} />}
    </Card>
  )
}

export function Chips<T extends string | number>(props: { options: { value: T; label: string }[]; value: T | null; onChange: (value: T) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} style={styles.chipBar}>
      {props.options.map((o) => {
        const on = o.value === props.value
        return (
          <Pressable
            key={o.value}
            onPress={() => props.onChange(o.value)}
            accessibilityRole="button"
            aria-selected={on}
            style={[styles.chip, on && styles.chipOn]}
          >
            <Text style={[styles.chipText, on && { color: "#fff" }]}>{o.label}</Text>
          </Pressable>
        )
      })}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 12 },
  footer: { padding: 12, gap: 8, backgroundColor: colors.card, borderTopWidth: 1, borderColor: colors.border },
  loading: { marginVertical: 48 },
  empty: { alignItems: "center", gap: 12, paddingVertical: 48, paddingHorizontal: 24 },
  emptyText: { color: colors.muted, fontSize: 15, lineHeight: 22, textAlign: "center" },
  error: { color: colors.danger, backgroundColor: colors.dangerSoft, borderRadius: 10, padding: 12, fontSize: 14, lineHeight: 20, overflow: "hidden" },
  card: { backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 8, overflow: "hidden" },
  title: { fontSize: 24, lineHeight: 30, fontWeight: "700", color: colors.text },
  section: { fontSize: 17, fontWeight: "700", color: colors.text, marginTop: 8 },
  strong: { fontSize: 16, lineHeight: 22, fontWeight: "600", color: colors.text },
  muted: { fontSize: 14, lineHeight: 20, color: colors.muted },
  pill: { alignSelf: "flex-start", borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3 },
  pillText: { fontSize: 12, fontWeight: "600" },
  banner: { borderRadius: 12, padding: 12 },
  button: { minHeight: 48, borderRadius: 12, paddingHorizontal: 16, flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  solid: { backgroundColor: colors.brand },
  soft: { backgroundColor: colors.brandSoft },
  off: { opacity: 0.5 },
  buttonText: { fontSize: 16, fontWeight: "600" },
  field: { gap: 6 },
  label: { fontSize: 14, fontWeight: "600", color: colors.text },
  input: { minHeight: 48, borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 16, color: colors.text, backgroundColor: colors.card },
  multiline: { minHeight: 120, textAlignVertical: "top" },
  eye: { position: "absolute", right: 0, top: 0, width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.track, overflow: "hidden" },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.brand },
  stat: { flex: 1, backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 12 },
  statValue: { fontSize: 22, fontWeight: "700", color: colors.text },
  statLabel: { fontSize: 13, color: colors.muted },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  item: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  itemIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.brandSoft, alignItems: "center", justifyContent: "center" },
  chipBar: { flexGrow: 0, marginHorizontal: -16 },
  chips: { gap: 8, paddingHorizontal: 16 },
  chip: { minHeight: 40, justifyContent: "center", borderRadius: 99, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, paddingHorizontal: 14 },
  chipOn: { backgroundColor: colors.brand, borderColor: colors.brand },
  chipText: { fontSize: 14, fontWeight: "500", color: colors.text },
})
