/** Friendly note for anyone who opens the developer console. Printed once. */
export function greetTheCurious(): void {
  if (typeof console === 'undefined') return
  const css = getComputedStyle(document.documentElement)
  const hue = css.getPropertyValue('--house-hue').trim() || 'green'
  const ink = css.getPropertyValue('--house-ink-3').trim() || 'gray'
  const label = `font-family: ui-monospace, monospace; color: ${hue}; font-weight: 600;`
  const body = `font-family: ui-monospace, monospace; color: ${ink};`
  console.log('%cHello, internet.', label)
  console.log('%cCurious, are we? Good. That’s usually where things start.', body)
  console.log(
    '%cThe game lives in src/game. The best score lives in localStorage. The Konami code lives in your muscle memory.',
    body,
  )
}
