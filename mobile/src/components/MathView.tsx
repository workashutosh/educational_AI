import { useMemo, useState } from "react"
import { Linking, View } from "react-native"
import { WebView } from "react-native-webview"

import { katexCss } from "@/lib/katexCss"
import { toHtml } from "@/lib/richtext"

export type MathViewProps = { text: string; size: number; color: string; bold?: boolean; passTouches?: boolean }

/** Text containing LaTeX. Formulas are rendered to HTML in JS; the WebView only lays them out. */
export function MathView({ text, size, color, bold, passTouches }: MathViewProps) {
  const [height, setHeight] = useState(size * 1.6)
  const html = useMemo(
    () => `<!doctype html><html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline';font-src data:;script-src 'unsafe-inline'">
<style>${katexCss}
html,body{margin:0;padding:0;background:transparent}
#c{font:${bold ? 600 : 400} ${size}px/1.5 -apple-system,Roboto,sans-serif;color:${color};overflow-wrap:break-word;padding:1px 0}
h3{font-size:1.1em;margin:.5em 0 .25em}p{margin:.6em 0}
code{background:#e9edf4;border-radius:4px;padding:0 4px}
.katex-display{margin:.5em 0;overflow-x:auto;overflow-y:hidden;text-align:left}.katex-display>.katex{text-align:left}
</style></head><body><div id="c">${toHtml(text)}</div><script>
var c=document.getElementById("c");function send(){window.ReactNativeWebView&&window.ReactNativeWebView.postMessage(String(Math.ceil(c.getBoundingClientRect().height)))}
new ResizeObserver(send).observe(c);if(document.fonts)document.fonts.ready.then(send);send()
</script></body></html>`,
    [text, size, color, bold],
  )
  return (
    <View style={{ height }} pointerEvents={passTouches ? "none" : "auto"}>
      <WebView
        source={{ html }}
        originWhitelist={["about:blank"]}
        onShouldStartLoadWithRequest={(r) => {
          if (r.url === "about:blank" || r.url.startsWith("data:")) return true
          if (r.url.startsWith("https://")) void Linking.openURL(r.url)
          return false
        }}
        onMessage={(e) => {
          const h = Number(e.nativeEvent.data)
          if (h > 0) setHeight(h)
        }}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
        textZoom={100}
        style={{ backgroundColor: "transparent" }}
      />
    </View>
  )
}
