import { useId, useState } from 'react'

import { runCommand } from '@/easter-eggs/commands'

interface Props {
  onPlay: () => void
}

/** A tiny shell. Genuinely code, so it is the one place the mono carries a whole block. */
export function CommandLine({ onPlay }: Props) {
  const [value, setValue] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const id = useId()

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const result = runCommand(value)
    if (result.action === 'clear') {
      setHistory([])
    } else if (value.trim()) {
      setHistory((h) => [...h, `$ ${value.trim()}`, ...result.lines].slice(-8))
    }
    if (result.action === 'play') onPlay()
    setValue('')
  }

  return (
    <div className="max-w-[40rem]">
      <label htmlFor={id} className="text-sm text-ink-2">
        There’s a tiny shell here too. Type <code className="font-mono text-[0.9em]">help</code>.
      </label>
      {history.length > 0 && (
        <ol aria-live="polite" className="mt-2 space-y-1 font-mono text-sm text-ink-2">
          {history.map((line, i) => (
            <li key={`${i}-${line}`} className={line.startsWith('$ ') ? 'text-ink-3' : undefined}>
              {line}
            </li>
          ))}
        </ol>
      )}
      <form
        onSubmit={submit}
        className="mt-2 flex h-10 items-center gap-2 rounded-lg border border-line-input bg-surface-2 px-3 font-mono text-base focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-ring"
      >
        <span aria-hidden="true" className="text-ink-3">
          $
        </span>
        <input
          id={id}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          className="w-full min-w-0 bg-transparent text-ink outline-none"
        />
      </form>
    </div>
  )
}
