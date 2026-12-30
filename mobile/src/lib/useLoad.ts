import { useIsFocused } from "expo-router"
import { useCallback, useEffect, useRef, useState } from "react"

import { errorMessage } from "./api"

/** Load data when the screen opens and whenever it regains focus, with pull-to-refresh. Memoise `load`. */
export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState("")
  const [refreshing, setRefreshing] = useState(false)
  const latest = useRef(0)

  const run = useCallback(async () => {
    const ticket = ++latest.current
    try {
      const next = await load()
      if (ticket !== latest.current) return
      setData(next)
      setError("")
    } catch (err) {
      if (ticket === latest.current) setError(errorMessage(err))
    }
  }, [load])

  // Load on mount even if the screen isn't focused yet: right after sign-in, Android
  // mounts Home before focusing it and never sends the focus event.
  const focused = useIsFocused()
  const started = useRef(false)
  useEffect(() => {
    if (!focused && started.current) return
    started.current = true
    void run()
    return () => {
      latest.current++
    }
  }, [run, focused])

  const refresh = useCallback(async () => {
    setRefreshing(true)
    await run()
    setRefreshing(false)
  }, [run])

  return { data, error, refreshing, refresh, reload: run }
}
