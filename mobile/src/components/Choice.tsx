import Ionicons from "@expo/vector-icons/Ionicons"
import { Pressable, StyleSheet, Text, View } from "react-native"

import { colors } from "@/lib/theme"

import { RichText } from "./RichText"

type Props = {
  index: number
  text: string
  selected: boolean
  /** Set once the answer is known. */
  correct?: boolean
  revealed?: boolean
  multi?: boolean
  onPress?: () => void
}

/** One answer option, used by tests, lessons and quick checks. */
export function Choice({ index, text, selected, correct, revealed, multi, onPress }: Props) {
  const right = revealed && correct
  const wrong = revealed && selected && !correct
  const state = right ? styles.right : wrong ? styles.wrong : selected ? styles.selected : null
  const letter = String.fromCharCode(65 + index)
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={multi ? "checkbox" : "radio"}
      aria-checked={selected} aria-disabled={!onPress}
      accessibilityLabel={`${letter}. ${text}${right ? ", correct answer" : wrong ? ", your answer, incorrect" : ""}`}
      style={[styles.option, state]}
    >
      <View style={[styles.badge, multi && styles.square, selected && styles.badgeOn, right && styles.badgeRight, wrong && styles.badgeWrong]}>
        {right || wrong ? (
          <Ionicons name={right ? "checkmark" : "close"} size={16} color="#fff" />
        ) : (
          <Text style={[styles.letter, selected && { color: "#fff" }]}>{letter}</Text>
        )}
      </View>
      <View style={styles.flex}>
        <RichText size={15} passTouches>
          {text}
        </RichText>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  option: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 52, borderWidth: 1.5, borderColor: colors.border, borderRadius: 14, padding: 12, backgroundColor: colors.card },
  selected: { borderColor: colors.brand, backgroundColor: colors.brandSoft },
  right: { borderColor: colors.success, backgroundColor: colors.successSoft },
  wrong: { borderColor: colors.danger, backgroundColor: colors.dangerSoft },
  badge: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  square: { borderRadius: 8 },
  badgeOn: { backgroundColor: colors.brand, borderColor: colors.brand },
  badgeRight: { backgroundColor: colors.success, borderColor: colors.success },
  badgeWrong: { backgroundColor: colors.danger, borderColor: colors.danger },
  letter: { fontSize: 13, fontWeight: "700", color: colors.muted },
})
