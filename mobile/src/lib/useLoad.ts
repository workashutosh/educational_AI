import { useFocusEffect } from "expo-router"
import { useCallback, useRef, useState } from "react"

import { errorMessage } from "./api"

/** Load data whenever the screen gains focus, with pull-to-refresh. Memoise `load`. */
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

  useFocusEffect(
    useCallback(() => {
      void run()
      return () => {
        latest.current++
      }
    }, [run]),
  )

  const refresh = useCallback(async () => {
    setRefreshing(true)
    await run()
    setRefreshing(false)
  }, [run])

  return { data, error, refreshing, refresh, reload: run }
}
