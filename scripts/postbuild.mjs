// Runs after `vite build`:
//  1. Replaces __SITE_URL__ with the real site URL (Netlify sets $URL at build time).
//  2. Writes dist/<slug>/index.html for each topic with its own title, description
//     and OG image, so shared links like /bikes get the right preview card
//     (social crawlers don't run JavaScript).
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const DIST = join(ROOT, 'dist')
const SITE_URL = (process.env.SITE_URL || process.env.URL || 'https://ffguides.netlify.app').replace(/\/$/, '')

const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const base = readFileSync(join(DIST, 'index.html'), 'utf8')
writeFileSync(join(DIST, 'index.html'), base.replaceAll('__SITE_URL__', SITE_URL))

const topicsDir = join(ROOT, 'src/topics')
for (const slug of readdirSync(topicsDir)) {
  const file = join(topicsDir, slug, 'topic.json')
  if (!existsSync(file)) continue
  const meta = JSON.parse(readFileSync(file, 'utf8'))
  writePage(meta.slug, { title: meta.title, description: meta.description, og: `og-${meta.slug}.png` })

  const quizFile = join(topicsDir, slug, 'quiz.json')
  if (existsSync(quizFile)) {
    const quiz = JSON.parse(readFileSync(quizFile, 'utf8'))
    writePage(`${meta.slug}/quiz`, { title: quiz.title, description: quiz.description, og: `og-${meta.slug}-quiz.png` })
  }
}

function writePage(path, { title, description, og }) {
  const desc = attr(description)
  const html = base
    .replace(/<title>.*?<\/title>/, `<title>${attr(`${title} · Failing Forward Guides`)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${desc}`)
    .replace(/(<meta (?:property|name)="(?:og|twitter):title" content=")[^"]*/g, `$1${attr(title)}`)
    .replace(/(<meta (?:property|name)="(?:og|twitter):description" content=")[^"]*/g, `$1${desc}`)
    .replace(/(<meta property="og:image:alt" content=")[^"]*/, `$1${attr(title)}`)
    .replaceAll('__SITE_URL__/og/og-home.png', `__SITE_URL__/og/${og}`)
    .replace(/(<meta property="og:url" content=")__SITE_URL__\//, `$1__SITE_URL__/${path}`)
    .replace(/(<link rel="canonical" href=")__SITE_URL__\//, `$1__SITE_URL__/${path}`)
    .replaceAll('__SITE_URL__', SITE_URL)
  mkdirSync(join(DIST, path), { recursive: true })
  writeFileSync(join(DIST, path, 'index.html'), html)
  console.log(`✓ dist/${path}/index.html`)
}
console.log(`Site URL: ${SITE_URL}`)
