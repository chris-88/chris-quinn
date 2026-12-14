import type { Palette } from '@/game/types'

/** The chris palette's values for the field, used only if the stylesheet has not loaded. */
const FALLBACK: Palette = {
  bg: '#245538',
  surface: '#1b4229',
  surface2: '#132f1e',
  fg: '#dcebe0',
  muted: '#dcebe0',
  faint: '#f0f6f1',
  line: '#1b4229',
  lineStrong: '#ffffff',
  accent: '#ffffff',
  danger: '#a93a3a',
}

/**
 * Read the live game tokens (--game-* in src/index.css, each pointing at a house token) so the canvas
 * follows the page, including retro mode.
 */
export function readPalette(): Palette {
  if (typeof window === 'undefined') return FALLBACK
  const css = getComputedStyle(document.documentElement)
  const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback
  return {
    bg: v('--game-bg', FALLBACK.bg),
    surface: v('--game-surface', FALLBACK.surface),
    surface2: v('--game-surface-2', FALLBACK.surface2),
    fg: v('--game-fg', FALLBACK.fg),
    muted: v('--game-muted', FALLBACK.muted),
    faint: v('--game-faint', FALLBACK.faint),
    line: v('--game-line', FALLBACK.line),
    lineStrong: v('--game-line-strong', FALLBACK.lineStrong),
    accent: v('--game-accent', FALLBACK.accent),
    danger: v('--game-danger', FALLBACK.danger),
  }
}
