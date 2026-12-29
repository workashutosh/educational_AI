import AsyncStorage from "@react-native-async-storage/async-storage"

import { friendlyError, normalizeServer } from "./errors.ts"

const SERVER_KEY = "classkit_server"

/** Server baked in at build time; empty means the login screen asks for it. */
export const BUILT_IN_SERVER = normalizeServer(process.env.EXPO_PUBLIC_API_URL ?? "")

let server = BUILT_IN_SERVER
let token: string | null = null
let onUnauthorized: () => void = () => {}
let clockOffset = 0

export async function loadServer(): Promise<string> {
  if (!BUILT_IN_SERVER) server = (await AsyncStorage.getItem(SERVER_KEY)) ?? ""
  return server
}

export async function setServer(value: string) {
  server = normalizeServer(value)
  await AsyncStorage.setItem(SERVER_KEY, server)
}

export function setToken(value: string | null) {
  token = value
}

export function setUnauthorizedHandler(fn: () => void) {
  onUnauthorized = fn
}

/** Current time by the server's clock, so a wrong phone clock can't break test timers. */
export function serverNow(): number {
  return Date.now() + clockOffset
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export function errorMessage(err: unknown): string {
  return err instanceof ApiError ? err.message : "Something went wrong. Please try again."
}

/** Absolute URL and auth header for a server path (attachments). */
export function authedUrl(path: string) {
  return { url: server + path, headers: { Authorization: `Token ${token ?? ""}` } }
}

type Options = { method?: "GET" | "POST" | "PATCH" | "DELETE"; body?: unknown; form?: FormData; auth?: boolean; timeoutMs?: number }

/** `path` is relative to the versioned API root, e.g. `courses/`. */
export async function api<T>(path: string, options: Options = {}): Promise<T> {
  const { body, form, auth = true, timeoutMs = form ? 180_000 : 30_000 } = options
  if (!server) throw new ApiError("Enter your school's server address first.", 0)

  const headers: Record<string, string> = { Accept: "application/json" }
  if (body !== undefined) headers["Content-Type"] = "application/json"
  const sentToken = auth ? token : null
  if (sentToken) headers.Authorization = `Token ${sentToken}`

  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), timeoutMs)
  let res: Response
  let text: string
  const sentAt = Date.now()
  try {
    res = await fetch(`${server}/api/v1/${path}`, {
      method: options.method ?? "GET",
      headers,
      body: form ?? (body === undefined ? undefined : JSON.stringify(body)),
      signal: abort.signal,
    })
    text = await res.text()
  } catch {
    throw new ApiError(
      abort.signal.aborted
        ? "The server took too long to answer. Please try again."
        : "Can't reach the server. Check your internet connection.",
      0,
    )
  } finally {
    clearTimeout(timer)
  }

  const serverDate = Date.parse(res.headers.get("Date") ?? "")
  // The Date header has 1 s resolution; ignore drift that small.
  if (!Number.isNaN(serverDate)) {
    const offset = serverDate - (sentAt + Date.now()) / 2
    clockOffset = Math.abs(offset) > 2000 ? offset : 0
  }

  let data: unknown = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    if (res.ok) throw new ApiError("This address is not a ClassKit server.", res.status)
  }
  if (!res.ok) {
    // Ignore late 401s from a previous sign-in.
    if (res.status === 401 && sentToken && sentToken === token) onUnauthorized()
    throw new ApiError(friendlyError(data, res.status), res.status)
  }
  return data as T
}
