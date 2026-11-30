// Bakes the Failing Forward logo into plain SVG paths (no fonts needed at runtime).
// Monogram: Spectral 800 italic "FF" echo. Stacked wordmark (share image): Fraunces 900 italic + Pinyon Script. All SIL OFL.
// Output: src/components/logo-paths.json, scripts/logo-stacked.json, public/favicon.svg
// Run: npm run logo   (then npm run og to refresh share images + iPhone icon)
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import opentype from 'opentype.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const load = (p) => opentype.loadSync(join(ROOT, 'node_modules/@fontsource', p))
const serif = load('fraunces/files/fraunces-latin-900-italic.woff')
const script = load('pinyon-script/files/pinyon-script-latin-400-normal.woff')
const spectral = load('spectral/files/spectral-latin-800-italic.woff')

const r = (n) => Math.round(n * 10) / 10
function glyphs(font, text, x, y, size) {
  const p = font.getPath(text, x, y, size)
  return { d: p.toPathData(1), box: p.getBoundingBox() }
}
function viewBoxOf(parts, pad) {
  const x1 = Math.min(...parts.map((p) => p.box.x1)) - pad
  const y1 = Math.min(...parts.map((p) => p.box.y1)) - pad
  const x2 = Math.max(...parts.map((p) => p.box.x2)) + pad
  const y2 = Math.max(...parts.map((p) => p.box.y2)) + pad
  return `${r(x1)} ${r(y1)} ${r(x2 - x1)} ${r(y2 - y1)}`
}

// Monogram: a solid F in front with a faded F echoing behind it (up and to the right), centred in 100×100.
const mFront = glyphs(spectral, 'F', 0, 0, 100)
const mBack = glyphs(spectral, 'F', 26, -22, 100)
const box = {
  x1: Math.min(mFront.box.x1, mBack.box.x1),
  x2: Math.max(mFront.box.x2, mBack.box.x2),
  y1: Math.min(mFront.box.y1, mBack.box.y1),
  y2: Math.max(mFront.box.y2, mBack.box.y2),
}
const s = 80 / Math.max(box.x2 - box.x1, box.y2 - box.y1)
const monogram = {
  transform: `translate(${r(50 - ((box.x1 + box.x2) / 2) * s)} ${r(50 - ((box.y1 + box.y2) / 2) * s)}) scale(${r(s * 1000) / 1000})`,
  front: mFront.d,
  back: mBack.d,
  backOpacity: 0.45,
}

// Stacked wordmark (like the post logo): "Failing" over a script "Forward" tucked underneath. Share images only.
const wFailing = glyphs(serif, 'Failing', 0, 100, 100)
const wForward = glyphs(script, 'Forward', 120, 172, 118)
const stacked = { viewBox: viewBoxOf([wFailing, wForward], 6), failing: wFailing.d, forward: wForward.d }

writeFileSync(join(ROOT, 'src/components/logo-paths.json'), JSON.stringify({ monogram }) + '\n')
writeFileSync(join(ROOT, 'scripts/logo-stacked.json'), JSON.stringify(stacked) + '\n')

const CREAM = '#efece2'
writeFileSync(
  join(ROOT, 'public/favicon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="24" fill="#1b1e24"/><g transform="${monogram.transform}" fill="${CREAM}"><path d="${monogram.back}" opacity="${monogram.backOpacity}"/><path d="${monogram.front}"/></g></svg>\n`,
)
console.log('✓ src/components/logo-paths.json, scripts/logo-stacked.json, public/favicon.svg')
