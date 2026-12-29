import { File, Paths } from "expo-file-system"
import * as Sharing from "expo-sharing"

import { ApiError, authedUrl } from "./api"

export type Picked = { uri: string; name: string; type: string; size?: number }

/** Download a protected attachment and hand it to another app to open or save. */
export async function openRemoteFile(path: string, name: string) {
  const { url, headers } = authedUrl(path)
  const safeName = name.replace(/[^\w.\- ]+/g, "_") || "attachment"
  let file: File
  try {
    file = await File.downloadFileAsync(url, new File(Paths.cache, safeName), { headers, idempotent: true })
  } catch {
    throw new ApiError("Could not download this file. Please try again.", 0)
  }
  await Sharing.shareAsync(file.uri, { dialogTitle: name })
}

/**
 * Add a picked file to a form. Expo's fetch rejects React Native's classic
 * `{ uri, name, type }` parts; it wants an object that can read its own bytes.
 */
export function appendFile(form: FormData, field: string, picked: Picked) {
  const file = new File(picked.uri)
  const part = { name: picked.name.replace(/[^\w.\-]+/g, "_"), type: picked.type, bytes: () => file.bytes() }
  form.append(field, part as unknown as Blob)
}
