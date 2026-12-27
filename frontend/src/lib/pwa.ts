/**
 * PWA helpers: service-worker registration and the "Install app" prompt.
 * Chrome/Edge/Android fire `beforeinstallprompt` once, early, so it is
 * captured at module load (imported from main.tsx) and replayed to subscribers.
 */
import { useEffect, useState } from "react"

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> }

let deferred: InstallEvent | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((fn) => fn())

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault()
    deferred = e as InstallEvent
    notify()
  })
  window.addEventListener("appinstalled", () => {
    deferred = null
    notify()
  })
}

export function registerServiceWorker() {
  // Dev server uses HMR; a service worker would serve stale modules there.
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      /* non-fatal: the site works without it */
    })
  })
}

export function isStandalone(): boolean {
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

export function isIOS(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) && !("MSStream" in window)
}

export function useInstallPrompt() {
  const [canPrompt, setCanPrompt] = useState(!!deferred)
  useEffect(() => {
    const fn = () => setCanPrompt(!!deferred)
    listeners.add(fn)
    return () => {
      listeners.delete(fn)
    }
  }, [])
  async function install(): Promise<boolean> {
    if (!deferred) return false
    const ev = deferred
    deferred = null
    notify()
    await ev.prompt()
    return (await ev.userChoice).outcome === "accepted"
  }
  return { canPrompt, install, installed: isStandalone(), ios: isIOS() }
}
