import { Pause } from 'lucide-react'
import { forwardRef, useImperativeHandle } from 'react'

import { Button } from '@/components/ui/button'
import { useGame } from '@/hooks/useGame'
import { useCoarsePointer } from '@/hooks/useMediaQuery'
import { padScore } from '@/lib/utils'

export interface GameSectionHandle {
  /** Scroll the game into view and start a run. Used by the footer command line. */
  play: () => void
}

/*
 * The page's one bold element: the game field drawn as a pitch, the one large hue area on the page.
 * Copy inside the field is left-aligned and sits on the green in the field tokens (src/index.css), which retro mode remaps.
 */
export const GameSection = forwardRef<GameSectionHandle>(function GameSection(_, ref) {
  const { canvasRef, rootRef, snapshot, supported, start, resume, pause, exit } = useGame()
  const coarse = useCoarsePointer()
  const { phase } = snapshot
  const showTouchHint = coarse || snapshot.touch

  useImperativeHandle(ref, () => ({
    play: () => {
      rootRef.current?.scrollIntoView({ block: 'center' })
      window.setTimeout(start, 350)
    },
  }))

  const backToReality = () => {
    exit()
    window.scrollTo({ top: 0 })
  }

  return (
    <section id="game" aria-labelledby="game-heading" className="mt-12 scroll-mt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 id="game-heading" className="font-display text-2xl font-semibold text-ink">
          One more run
        </h2>
        <dl className="flex items-baseline gap-6 text-sm" aria-live="off">
          <div className="flex items-baseline gap-2">
            <dt className="text-ink-3">Score</dt>
            <dd className="font-mono text-md text-ink tabular-nums">{padScore(snapshot.score)}</dd>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="text-ink-3">Your best</dt>
            <dd className="font-mono text-md text-ink tabular-nums">{padScore(snapshot.best)}</dd>
          </div>
        </dl>
      </div>

      <div
        ref={rootRef}
        data-game-root
        tabIndex={-1}
        aria-label="One more run: the game field"
        className="game-field relative mt-3 overflow-hidden rounded-xl bg-field"
      >
        <div className="h-[min(68svh,540px)] sm:aspect-video sm:h-auto">
          <canvas ref={canvasRef} className="game-canvas" aria-hidden="true" />
        </div>

        {!supported && (
          <Overlay>
            <p className="max-w-[22rem] text-md text-field-ink">
              Your browser couldn’t start the canvas. The rest of the page still works, which is more than I can
              say for most of my experiments.
            </p>
          </Overlay>
        )}

        {supported && phase === 'idle' && (
          <div className="absolute top-0 left-0 max-w-[22rem] p-4 sm:p-6">
            <p className="text-md font-medium text-field-ink">You could leave. Or you could try to beat my best.</p>
            <p className="mt-2 text-sm text-field-ink-2">
              {showTouchHint ? (
                'Drag anywhere on the field to move.'
              ) : (
                <>
                  <Key>Arrow keys</Key> or <Key>WASD</Key> to move. <Key>Space</Key> starts, <Key>Esc</Key>{' '}
                  pauses.
                </>
              )}
            </p>
            <Button variant="field" size="lg" onClick={start} className="mt-4">
              Start a run
            </Button>
          </div>
        )}

        {supported && phase === 'paused' && (
          <Overlay scrim>
            <h3 className="font-display text-xl font-semibold text-field-ink">Paused</h3>
            <p className="mt-2 text-md text-field-ink-2">
              Your score so far is <span className="font-mono tabular-nums">{padScore(snapshot.score)}</span>.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button variant="field" onClick={resume}>
                Resume
              </Button>
              <Button variant="onField" className="px-2" onClick={backToReality}>
                Quit the run
              </Button>
            </div>
            {!showTouchHint && (
              <p className="mt-4 text-sm text-field-ink-2">
                <Key>Esc</Key> or <Key>Space</Key> to resume.
              </p>
            )}
          </Overlay>
        )}

        {supported && phase === 'over' && (
          <Overlay scrim>
            <h3 className="font-display text-xl font-semibold text-balance text-field-ink sm:text-2xl">
              {snapshot.headline}
            </h3>
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-md text-field-ink-2">
              <span>
                You scored <span className="font-mono text-field-ink tabular-nums">{padScore(snapshot.score)}</span>.
                Your best is <span className="font-mono text-field-ink tabular-nums">{padScore(snapshot.best)}</span>.
              </span>
              {snapshot.isNewBest && (
                <span className="rounded-full bg-hue-tint px-3 py-1 text-sm font-medium text-hue-deep">
                  New best
                </span>
              )}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button variant="field" onClick={start} autoFocus>
                Try again
              </Button>
              <Button variant="onField" className="px-2" onClick={backToReality}>
                Back to reality
              </Button>
            </div>
            <p className="mt-4 max-w-[26rem] text-sm text-field-ink-2">
              Your best is kept in this browser only. No leaderboard, no servers, no excuses.
            </p>
          </Overlay>
        )}

        {supported && phase === 'running' && !showTouchHint && (
          <button
            type="button"
            onClick={pause}
            aria-label="Pause the run"
            className="absolute top-3 right-3 inline-flex size-10 items-center justify-center rounded-lg bg-paper/15 text-field-ink transition-colors duration-150 hover:bg-paper/25"
          >
            <Pause aria-hidden="true" className="size-4" />
          </button>
        )}
      </div>

      <p className="mt-3 text-sm text-ink-3">
        {showTouchHint
          ? 'Your finger doesn’t need to be on the square. Drag anywhere.'
          : 'The ticks on the edges show where the next block comes in.'}
      </p>
    </section>
  )
})

function Overlay({ children, scrim = false }: { children: React.ReactNode; scrim?: boolean }) {
  return (
    <div
      className={
        scrim
          ? 'absolute inset-0 flex flex-col items-start justify-center bg-field-scrim/90 p-6 sm:p-12'
          : 'absolute inset-0 flex flex-col items-start justify-center p-6 sm:p-12'
      }
    >
      {children}
    </div>
  )
}

function Key({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded-sm bg-field-scrim px-1 font-mono text-[0.9em] text-field-ink-2">{children}</kbd>
  )
}
