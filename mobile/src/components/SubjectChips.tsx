import { useSession } from "@/lib/auth"

import { Chips } from "./ui"

/** Subject (AI Bucket) picker. `allowAll` adds an "All" choice with value 0. */
export function SubjectChips(props: { value: number; onChange: (id: number) => void; allowAll?: boolean }) {
  const { buckets } = useSession()
  const options = buckets.map((b) => ({ value: b.id, label: b.name }))
  if (props.allowAll) options.unshift({ value: 0, label: "All" })
  return options.length > 1 ? <Chips options={options} value={props.value} onChange={props.onChange} /> : null
}
