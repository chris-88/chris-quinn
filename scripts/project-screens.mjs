#!/usr/bin/env node
/**
 * Copy a folder of journey screenshots into public/projects/<project>/screens/ and merge the
 * per-journey json files into one screens.json that the design page loads.
 *
 *   node scripts/project-screens.mjs <project> <source-folder>
 *
 * The source folder holds one subfolder per journey and a <journey-id>.json beside it:
 *   { "id", "title", "description", "surface", "order",
 *     "screens": [ { "id", "file", "title", "note", "width"?, "height"?, "desktop"? } ] }
 *
 * - Sizes are read from the image files themselves (WebP or PNG) and written in CSS pixels
 *   (image pixels / deviceScale), whatever the json says. A screen taken at another scale
 *   carries its own "scale" (for example 1 for a 390 px wide PNG).
 * - `file` may be "<journey>/<name>" or just "<name>"; either is found in the journey's folder.
 * - Screens listed under "exclude" in scripts/project-screens.config.json are never copied (the
 *   pages are public). "publicNotes" adds a line to a journey saying what was left out.
 * - The destination screens folder is replaced as a whole, so a dropped screen disappears.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const [project, source] = process.argv.slice(2)
if (!project || !source || !/^[a-z0-9-]+$/.test(project)) {
  console.error('Usage: node scripts/project-screens.mjs <project> <source-folder>')
  process.exit(1)
}
const src = resolve(source)
if (!existsSync(src)) {
  console.error(`No such folder: ${src}`)
  process.exit(1)
}
const config = JSON.parse(readFileSync(join(root, 'scripts/project-screens.config.json'), 'utf8'))[project] ?? {}
const scale = Number(config.deviceScale) || 1
const exclude = new Set(config.exclude ?? [])
const notes = config.publicNotes ?? {}

/** Width and height of a WebP or PNG file, from its header. */
function imageSize(path) {
  const b = readFileSync(path)
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const chunk = b.toString('ascii', 12, 16)
    if (chunk === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) }
    if (chunk === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff }
    if (chunk === 'VP8L') {
      const b1 = b[21], b2 = b[22], b3 = b[23], b4 = b[24]
      return { w: 1 + (((b2 & 0x3f) << 8) | b1), h: 1 + (((b4 & 0x0f) << 10) | (b3 << 2) | ((b2 & 0xc0) >> 6)) }
    }
  }
  if (b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }
  throw new Error(`Unknown image format: ${path}`)
}

const dest = join(root, 'public/projects', project, 'screens')
rmSync(dest, { recursive: true, force: true })
mkdirSync(dest, { recursive: true })

const journeys = []
const report = []
for (const name of readdirSync(src).filter((f) => f.endsWith('.json')).sort()) {
  const j = JSON.parse(readFileSync(join(src, name), 'utf8'))
  if (!j.id || !/^[a-z0-9-]+$/.test(j.id) || !Array.isArray(j.screens)) {
    report.push(`skipped ${name}: no id or screens`)
    continue
  }
  const screens = []
  for (const s of j.screens) {
    const key = `${j.id}/${s.id}`
    if (exclude.has(key)) {
      report.push(`left out ${key} (config exclude)`)
      continue
    }
    const candidates = [join(src, s.file), join(src, j.id, basename(s.file))]
    const from = candidates.find((p) => existsSync(p))
    if (!from) {
      report.push(`missing file for ${key}: ${s.file}`)
      continue
    }
    const file = basename(from)
    mkdirSync(join(dest, j.id), { recursive: true })
    copyFileSync(from, join(dest, j.id, file))
    const { w, h } = imageSize(from)
    // A screen taken at another device scale says so with its own "scale".
    const k = Number(s.scale) || scale
    screens.push({
      id: s.id,
      file: `${j.id}/${file}`,
      title: s.title,
      note: s.note ?? '',
      width: Math.round(w / k),
      height: Math.round(h / k),
      ...(s.desktop || w / k > 700 ? { desktop: true } : {}),
    })
  }
  if (!screens.length) continue
  journeys.push({
    id: j.id,
    title: j.title,
    description: j.description ?? '',
    surface: j.surface ?? '',
    order: Number(j.order) || 99,
    ...(notes[j.id] ? { publicNote: notes[j.id] } : {}),
    screens,
  })
  report.push(`${j.id}: ${screens.length} screens`)
}
journeys.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
writeFileSync(
  join(root, 'public/projects', project, 'screens.json'),
  JSON.stringify({ generated: new Date().toISOString().slice(0, 10), journeys }, null, 2) + '\n',
)
console.log(report.join('\n'))
console.log(`Wrote public/projects/${project}/screens.json with ${journeys.length} journeys.`)
