import { Trophy, X } from 'lucide-react'

import { dismissToast, useToasts } from '@/lib/toast'

/* Toasts float, so they take the float shadow and no border; 20px radius like any popover. */
export function Toaster() {
  const toasts = useToasts()
  return (
    <div
      aria-live="polite"
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 flex flex-col items-center gap-2 px-4 sm:items-end sm:px-6"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="animate-toast pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl bg-paper py-3 pr-2 pl-4 shadow-float"
        >
          {t.kind === 'achievement' && (
            <Trophy aria-label="Achievement" className="mt-1 size-4 shrink-0 text-hue" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-md font-medium text-ink">{t.title}</p>
            {t.detail && <p className="mt-1 text-sm text-ink-2">{t.detail}</p>}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-ink-3 transition-colors duration-150 hover:bg-surface-2 hover:text-ink"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
