import { toast } from '@/lib/toast'

const THEME = 'retro'

/*
 * Retro mode lasts one visit: it is never restored on the next load, so the first thing anyone sees is
 * always the light page (docs/design-brief.md).
 */

export function isRetro(): boolean {
  return document.documentElement.dataset.theme === THEME
}

export function setRetro(on: boolean, announce = true): void {
  const root = document.documentElement
  if (on) {
    root.dataset.theme = THEME
    root.classList.add('scanlines')
  } else {
    delete root.dataset.theme
    root.classList.remove('scanlines')
  }
  if (announce) {
    if (on) toast('Retro mode is on', '30 extra lives granted. (Not really.)', 'info')
    else toast('Back to the future', 'Modern mode restored.', 'info')
  }
}

export function toggleRetro(): void {
  setRetro(!isRetro())
}
