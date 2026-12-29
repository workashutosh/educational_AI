import katex from "katex"
import "katex/contrib/mhchem"

const MATH = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\))/

export function hasMath(text: string): boolean {
  return MATH.test(text)
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
}

function renderMath(source: string): string {
  const display = source.startsWith("$$") || source.startsWith("\\[")
  const tex = source.startsWith("$") && !display ? source.slice(1, -1) : source.slice(2, -2)
  return katex.renderToString(tex, { displayMode: display, throwOnError: false, trust: false, output: "html" })
}

/** Light markdown + LaTeX to safe HTML: prose is escaped, KaTeX runs with trust off. */
export function toHtml(text: string): string {
  const math: string[] = []
  const prose = text
    .split(MATH)
    .map((part, i) => {
      if (i % 2 === 0) return part.replace(/[\u0000\u0001]/g, "")
      math.push(renderMath(part))
      const slot = `\u0000${math.length - 1}\u0000`
      // Display math is its own block; \u0001 marks line breaks around it for removal.
      return part.startsWith("$$") || part.startsWith("\\[") ? `\u0001${slot}\u0001` : slot
    })
    .join("")
  return escapeHtml(prose)
    .replace(/\s*\u0001\s*/g, "\n\u0001\n")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/^#{1,4} (.+)$/gm, "<h3>$1</h3>")
    .replace(/^\s*[-*] (.+)$/gm, `<div style="display:flex;gap:8px"><span>•</span><span>$1</span></div>`)
    .replace(/(<\/(?:h3|div)>)\n+/g, "$1")
    .replace(/\n*\u0001\n*/g, "")
    .replace(/\n{2,}/g, "<p></p>")
    .replace(/\n/g, "<br>")
    .replace(/\u0000(\d+)\u0000/g, (_, i) => math[Number(i)])
}

export type Span = { text: string; bold?: boolean; code?: boolean }
export type Block = { kind: "heading" | "bullet" | "text"; marker?: string; spans: Span[] }

function toSpans(text: string): Span[] {
  return text
    .split(/(\*\*.+?\*\*|`[^`]+`)/)
    .filter(Boolean)
    .map((part) => {
      if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) return { text: part.slice(2, -2), bold: true }
      if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) return { text: part.slice(1, -1), code: true }
      return { text: part }
    })
}

/** Light markdown to blocks for native <Text> (used when there is no math). */
export function toBlocks(text: string): Block[] {
  const blocks: Block[] = []
  for (const paragraph of text.replace(/\r/g, "").trim().split(/\n{2,}/)) {
    let open: string[] = []
    const flush = () => {
      if (open.length) blocks.push({ kind: "text", spans: toSpans(open.join("\n")) })
      open = []
    }
    for (const line of paragraph.split("\n")) {
      const heading = /^#{1,4} (.+)$/.exec(line)
      const bullet = /^\s*(?:[-*]|(\d+)[.)]) (.+)$/.exec(line)
      if (heading) {
        flush()
        blocks.push({ kind: "heading", spans: toSpans(heading[1]) })
      } else if (bullet) {
        flush()
        blocks.push({ kind: "bullet", marker: bullet[1] ? `${bullet[1]}.` : "•", spans: toSpans(bullet[2]) })
      } else {
        open.push(line)
      }
    }
    flush()
  }
  return blocks
}
