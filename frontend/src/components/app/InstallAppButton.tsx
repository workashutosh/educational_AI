import { useState } from "react"
import { Download, Share, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useInstallPrompt } from "@/lib/pwa"

/** Sidebar control: one-tap install where supported, a short tip on iPhone. */
export function InstallAppButton({ collapsed = false }: { collapsed?: boolean }) {
  const { canPrompt, install, installed, ios } = useInstallPrompt()
  const [tip, setTip] = useState(false)
  if (installed || (!canPrompt && !ios)) return null

  return (
    <div className="relative">
      <Button
        variant="outline"
        size={collapsed ? "icon" : "sm"}
        className={collapsed ? "" : "w-full justify-start"}
        title="Install ClassKit as an app"
        onClick={() => (canPrompt ? void install() : setTip((t) => !t))}
      >
        <Download className="size-4" />
        {collapsed ? null : "Install app"}
      </Button>
      {tip ? (
        <div className="absolute bottom-full left-0 z-50 mb-2 w-60 rounded-xl border border-border bg-white p-3 text-xs shadow-lg">
          <button type="button" className="absolute right-2 top-2 text-muted-foreground" onClick={() => setTip(false)} aria-label="Close">
            <X className="size-3.5" />
          </button>
          <p className="font-medium">Add ClassKit to your Home Screen</p>
          <p className="mt-1 text-muted-foreground">
            Tap <Share className="inline size-3.5" /> Share in Safari, then <b>Add to Home Screen</b>.
          </p>
        </div>
      ) : null}
    </div>
  )
}
