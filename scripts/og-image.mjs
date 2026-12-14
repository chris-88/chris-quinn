// Generates public/og-image.png (1200x630) and public/apple-touch-icon.png from inline SVG, in the house
// palette (chris, house 1.0.1) and faces. Requires `rsvg-convert` (librsvg). Run with: npm run og:image
//
// librsvg cannot read the self-hosted woff2 files and Red Hat is not installed system-wide, so text is set
// as outlines with fontkit from public/fonts/ (the same files the /projects/ pages serve).
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import * as fontkit from 'fontkit'

const W = 1200
const H = 630

const C = {
  paper: '#ffffff',
  ink: '#1c2620',
  ink2: '#48544d',
  ink3: '#5f6d67',
  hue: '#245538',
  deep: '#132f1e',
  tint: '#dcebe0',
  danger: '#a93a3a',
}

const DISPLAY = fontkit.openSync('public/fonts/red-hat-display-latin-wght-normal.woff2')
const TEXT = fontkit.openSync('public/fonts/red-hat-text-latin-wght-normal.woff2')

/** One line of text as an SVG path: font, weight, size (px), x, baseline y, tracking (em), fill. */
function line(font, wght, size, x, y, text, fill, tracking = 0) {
  const face = font.getVariation({ wght })
  const run = face.layout(text)
  const s = size / face.unitsPerEm
  let pen = 0
  const parts = []
  run.glyphs.forEach((g, i) => {
    const pos = run.positions[i]
    const d = g.path.toSVG()
    if (d) parts.push(`<path transform="translate(${(x + (pen + pos.xOffset) * s).toFixed(2)} ${y}) scale(${s} ${-s})" d="${d}"/>`)
    pen += pos.xAdvance + tracking * face.unitsPerEm
  })
  return `<g fill="${fill}">${parts.join('')}</g>`
}

// The field: a portrait pitch on the right with the halfway line, centre circle and spot in chalk.
const F = { x: 664, y: 60, w: 476, h: 510 }
const cx = F.x + F.w / 2
const cy = F.y + F.h / 2

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${C.paper}"/>

  ${line(DISPLAY, 600, 104, 76, 232, 'Hello,', C.ink, -0.02)}
  ${line(DISPLAY, 600, 104, 76, 340, 'internet.', C.ink, -0.02)}

  ${line(TEXT, 400, 30, 80, 422, 'I’m Chris, and this is my playground.', C.ink2)}
  ${line(TEXT, 400, 30, 80, 466, 'There’s a game on the green.', C.ink2)}

  ${line(TEXT, 400, 24, 80, 562, 'chrisquinn.ie', C.ink3)}

  <defs>
    <clipPath id="field"><rect x="${F.x}" y="${F.y}" width="${F.w}" height="${F.h}" rx="16"/></clipPath>
  </defs>
  <rect x="${F.x}" y="${F.y}" width="${F.w}" height="${F.h}" rx="16" fill="${C.hue}"/>
  <!-- Every mark on the field is clipped to its rounded rectangle. -->
  <g clip-path="url(#field)">
  <g stroke="${C.paper}" stroke-opacity="0.22" stroke-width="3" fill="none">
    <line x1="${F.x}" y1="${cy}" x2="${F.x + F.w}" y2="${cy}"/>
    <circle cx="${cx}" cy="${cy}" r="82"/>
  </g>
  <circle cx="${cx}" cy="${cy}" r="5" fill="${C.paper}" fill-opacity="0.22"/>
  <rect x="${cx - 24}" y="${cy - 24}" width="48" height="48" rx="9" fill="${C.paper}"/>

  <g fill="${C.deep}" stroke="${C.tint}" stroke-width="2">
    <rect x="740" y="120" width="44" height="44" rx="6" transform="rotate(18 762 142)"/>
    <rect x="1030" y="440" width="56" height="56" rx="8" transform="rotate(-12 1058 468)"/>
    <rect x="730" y="470" width="30" height="30" rx="4" transform="rotate(33 745 485)"/>
  </g>
  <polygon points="1060,130 1082,152 1060,174 1038,152" fill="${C.danger}" stroke="${C.tint}" stroke-width="2"/>
  </g>
</svg>`

const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="${C.hue}"/>
  <rect x="21" y="21" width="22" height="22" rx="4" fill="${C.paper}"/>
</svg>`

const dir = mkdtempSync(join(tmpdir(), 'og-'))
const ogPath = join(dir, 'og.svg')
const iconPath = join(dir, 'icon.svg')
writeFileSync(ogPath, og)
writeFileSync(iconPath, icon)

function render(svg, out, w, h) {
  execFileSync('rsvg-convert', ['-w', String(w), '-h', String(h), '-o', out, svg], { stdio: 'inherit' })
  console.log(`wrote ${out}`)
}

render(ogPath, 'public/og-image.png', W, H)
render(iconPath, 'public/apple-touch-icon.png', 180, 180)
