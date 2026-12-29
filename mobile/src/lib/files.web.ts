import { authedUrl } from "./api"

/** Browser preview only. */
export type Picked = { uri: string; name: string; type: string; size?: number; file?: Blob }

export async function openRemoteFile(path: string, _name: string) {
  const { url, headers } = authedUrl(path)
  const blob = await (await fetch(url, { headers })).blob()
  window.open(URL.createObjectURL(blob))
}

export function appendFile(form: FormData, field: string, picked: Picked) {
  form.append(field, picked.file as Blob, picked.name)
}
