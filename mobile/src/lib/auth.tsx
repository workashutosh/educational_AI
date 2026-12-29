import AsyncStorage from "@react-native-async-storage/async-storage"
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"

import { api, loadServer, setToken, setUnauthorizedHandler } from "./api"
import { secureToken } from "./secureToken"
import type { Session } from "./types"

const SESSION_KEY = "classkit_session"

type Auth = {
  /** undefined while the saved session is being read. */
  session: Session | null | undefined
  signIn: (next: Session) => Promise<void>
  refresh: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<Auth | null>(null)

/** Why this account can't use the app, or null when it is a student. */
export function studentOnlyMessage(s: Session): string | null {
  if (s.membership?.role === "student") return null
  if (s.account_type === "none") return "This account isn't linked to a school yet. Ask your teacher for a join code."
  return "This app is for students. Teachers and parents can sign in on the ClassKit website."
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>()

  const clear = useCallback(async () => {
    setToken(null)
    setSession(null)
    await Promise.all([secureToken.clear(), AsyncStorage.removeItem(SESSION_KEY)])
  }, [])

  const signIn = useCallback(async (next: Session) => {
    const { token, ...rest } = next
    setToken(token)
    await Promise.all([secureToken.set(token), AsyncStorage.setItem(SESSION_KEY, JSON.stringify(rest))])
    setSession(next)
  }, [])

  const refresh = useCallback(async () => signIn(await api<Session>("auth/me/")), [signIn])

  const signOut = useCallback(async () => {
    // Best effort: signing out must work offline too.
    await api("auth/logout/", { method: "POST", timeoutMs: 5000 }).catch(() => {})
    await clear()
  }, [clear])

  useEffect(() => {
    setUnauthorizedHandler(() => void clear())
    void (async () => {
      try {
        await loadServer()
        const [token, saved] = await Promise.all([secureToken.get(), AsyncStorage.getItem(SESSION_KEY)])
        if (!token || !saved) return setSession(null)
        setToken(token)
        setSession({ ...JSON.parse(saved), token })
      } catch {
        return setSession(null)
      }
      // Pick up new subjects; when offline keep the saved session.
      await refresh().catch(() => {})
    })()
  }, [clear, refresh])

  const value = useMemo(() => ({ session, signIn, refresh, signOut }), [session, signIn, refresh, signOut])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): Auth {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}

/** The signed-in session; use only on screens behind the auth guard. */
export function useSession(): Session {
  return useAuth().session!
}
