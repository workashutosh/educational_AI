const GENERIC = "Something went wrong. Please try again in a moment."

/** Turn an API error body into one sentence a student can act on. */
export function friendlyError(data: unknown, status: number): string {
  if (status === 401) return "Please sign in again."
  if (status === 429) return "The AI is busy right now. Please wait a moment and try again."
  if (status >= 500) return GENERIC
  const body = (data ?? {}) as { detail?: unknown; errors?: Record<string, unknown> }
  // Field errors first: `detail` repeats them with a technical "field:" prefix.
  if (body.errors && typeof body.errors === "object") {
    const first = Object.entries(body.errors)[0]
    if (first) {
      const [field, value] = first
      const message = String(Array.isArray(value) ? value[0] : value)
      const label = field.replace(/_/g, " ")
      return message === "Required." ? `${label[0].toUpperCase()}${label.slice(1)} is required.` : message
    }
  }
  const detail = typeof body.detail === "string" ? body.detail.trim() : ""
  return detail && detail.length <= 220 ? detail : GENERIC
}

/** "school.example.com/" → "https://school.example.com"; LAN addresses keep http. */
export function normalizeServer(value: string): string {
  const v = value.trim().replace(/\/+$/, "")
  if (!v) return ""
  if (/^https?:\/\//i.test(v)) return v
  const local = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(v)
  return `${local ? "http" : "https"}://${v}`
}
