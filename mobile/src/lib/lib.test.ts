import assert from "node:assert/strict"
import { test } from "node:test"

import { friendlyError, normalizeServer } from "./errors.ts"
import { appRoute } from "./links.ts"
import { hasMath, toBlocks, toHtml } from "./richtext.ts"

test("prose HTML is escaped, including around math", () => {
  const html = toHtml("<img src=x onerror=alert(1)> $x<y$ </script>")
  assert.ok(!/<img|<\/script/i.test(html))
  assert.match(html, /class="katex"/)
})

test("LaTeX cannot inject links or raw HTML", () => {
  const html = toHtml("$\\href{javascript:alert(1)}{x}$ $\\htmlData{a=b}{y}$")
  assert.ok(!/href=|data-a/i.test(html))
})

test("chemistry, display math and broken LaTeX all render", () => {
  assert.match(toHtml("$\\ce{H2O}$"), /class="katex"/)
  assert.match(toHtml("$$\\frac{1}{2}$$"), /katex-display/)
  assert.doesNotThrow(() => toHtml("$\\frac{1$"))
  assert.ok(hasMath("speed is $v$") && !hasMath("costs $5"))
})

test("markdown becomes native blocks", () => {
  const blocks = toBlocks("## Title\nHello **world**\n- one\n2. two")
  assert.deepEqual(blocks.map((b) => b.kind), ["heading", "text", "bullet", "bullet"])
  assert.equal(blocks[1].spans[1].bold, true)
  assert.equal(blocks[3].marker, "2.")
})

test("notification links map to screens", () => {
  assert.equal(appRoute("/app/mock-tests/12"), "/test/12")
  assert.equal(appRoute("/app/doubts?doubt=3"), "/doubts")
  assert.equal(appRoute("/app/chat?bucket=4"), "/ask?bucket=4")
  assert.equal(appRoute("https://evil.example"), null)
})

test("errors read like sentences", () => {
  assert.equal(friendlyError({ errors: { join_code: ["Required."] } }, 400), "Join code is required.")
  assert.equal(friendlyError({ detail: "Finish the earlier lessons first." }, 403), "Finish the earlier lessons first.")
  assert.doesNotMatch(friendlyError({ detail: "Traceback" }, 500), /Traceback/)
})

test("server addresses are normalised", () => {
  assert.equal(normalizeServer(" school.example.com/ "), "https://school.example.com")
  assert.equal(normalizeServer("192.168.1.5:8000"), "http://192.168.1.5:8000")
})

test("bullets directly after display math still become bullets", () => {
  const html = toHtml("Law: $$F=ma$$\n- first $x$\n- second")
  assert.equal(html.match(/•/g)?.length, 2)
  assert.ok(!html.includes("<br>") && !/[\u0000\u0001]/.test(html))
})
