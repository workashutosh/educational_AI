export const colors = {
  brand: "#0058db",
  brandSoft: "#e8f0fc",
  brandBorder: "#c5d8f5",
  bg: "#f4f6fb",
  card: "#ffffff",
  text: "#121826",
  muted: "#5b6578",
  border: "#d5deeb",
  track: "#e1e8f3",
  danger: "#b42318",
  dangerSoft: "#fdeceb",
  success: "#0f7a4b",
  successSoft: "#e5f6ee",
  warn: "#8a5300",
  warnSoft: "#fdf3dc",
}

export type Tone = "blue" | "green" | "amber" | "red" | "gray"

export const tones: Record<Tone, { fg: string; bg: string }> = {
  blue: { fg: colors.brand, bg: colors.brandSoft },
  green: { fg: colors.success, bg: colors.successSoft },
  amber: { fg: colors.warn, bg: colors.warnSoft },
  red: { fg: colors.danger, bg: colors.dangerSoft },
  gray: { fg: colors.muted, bg: "#e9edf4" },
}
