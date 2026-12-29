import "katex/dist/katex.min.css"

import { toHtml } from "@/lib/richtext"

import type { MathViewProps } from "./MathView"

/** Browser preview only: WebView has no web implementation. */
export function MathView({ text, size, color, bold }: MathViewProps) {
  return (
    <div
      style={{ font: `${bold ? 600 : 400} ${size}px/1.5 Roboto, sans-serif`, color, overflowWrap: "break-word" }}
      dangerouslySetInnerHTML={{ __html: toHtml(text) }}
    />
  )
}
