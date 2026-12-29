import { StyleSheet, Text, View } from "react-native"

import { hasMath, toBlocks, type Span } from "@/lib/richtext"
import { colors } from "@/lib/theme"

import { MathView } from "./MathView"

type Props = {
  children: string
  size?: number
  color?: string
  bold?: boolean
  /** Let taps reach a surrounding button. */
  passTouches?: boolean
}

/** Light markdown with LaTeX. Plain text stays native; a WebView is used only for formulas. */
export function RichText({ children, size = 16, color = colors.text, bold, passTouches }: Props) {
  if (hasMath(children)) return <MathView text={children} size={size} color={color} bold={bold} passTouches={passTouches} />
  const base = { fontSize: size, lineHeight: size * 1.5, color, fontWeight: bold ? "600" : "400" } as const
  return (
    <View style={styles.blocks}>
      {toBlocks(children).map((b, i) =>
        b.kind === "bullet" ? (
          <View key={i} style={styles.bullet}>
            <Text style={base}>{b.marker}</Text>
            <Text style={[base, styles.flex]}>{spans(b.spans)}</Text>
          </View>
        ) : (
          <Text key={i} style={[base, b.kind === "heading" && { fontSize: size * 1.1, fontWeight: "700" }]}>
            {spans(b.spans)}
          </Text>
        ),
      )}
    </View>
  )
}

function spans(list: Span[]) {
  return list.map((s, i) =>
    s.bold || s.code ? (
      <Text key={i} style={s.bold ? styles.bold : styles.code}>
        {s.text}
      </Text>
    ) : (
      s.text
    ),
  )
}

const styles = StyleSheet.create({
  blocks: { gap: 8 },
  bullet: { flexDirection: "row", gap: 8 },
  flex: { flex: 1 },
  bold: { fontWeight: "700" },
  code: { fontFamily: "monospace", backgroundColor: "#e9edf4" },
})
