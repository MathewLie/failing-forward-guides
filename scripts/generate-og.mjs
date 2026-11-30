// Generates 1200x630 social share images into public/og/ (run: npm run og).
// One for the hub, one per topic folder that has a topic.json.
import { readdirSync, readFileSync, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const OUT = join(ROOT, 'public/og')
mkdirSync(OUT, { recursive: true })

const ACCENT = '#a8d8ff'
const INK = '#06192b'
const LOGO = JSON.parse(readFileSync(join(ROOT, 'src/components/logo-paths.json'), 'utf8'))
const STACKED = JSON.parse(readFileSync(join(ROOT, 'scripts/logo-stacked.json'), 'utf8'))
const CREAM = '#efece2'
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Simplified line-art road bike (same geometry as the site illustration, scaled).
const bike = (x, y, s, color = '#e4e8ee') => `
<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <g stroke="#3a414c" stroke-width="14"><circle cx="250" cy="440" r="166"/><circle cx="750" cy="440" r="166"/></g>
  <g stroke="#9099a6" stroke-width="18"><circle cx="250" cy="440" r="150"/><circle cx="750" cy="440" r="150"/></g>
  <g stroke="${color}">
    <path d="M454 475 L250 440 L386 250 M454 475 L384 238 M384 242 L676 198 M690 240 L454 475" stroke-width="14"/>
    <path d="M673 188 L694 256" stroke-width="21"/>
    <path d="M694 258 C714 322 738 388 750 440" stroke-width="11"/>
    <path d="M714 160 L758 158 C790 156 798 202 770 219 C758 227 744 230 730 228" stroke-width="9"/>
    <path d="M664 165 L722 160" stroke-width="14"/>
    <path d="M384 240 L362 160" stroke-width="10"/>
  </g>
  <path d="M298 141 C300 135 332 135 362 140 L420 145 C430 146 432 152 422 153 L330 155 C310 156 296 151 298 141 Z" fill="${color}"/>
  <circle cx="454" cy="475" r="52" stroke="${ACCENT}" stroke-width="6"/>
  <path d="M454 475 L510 542" stroke="${color}" stroke-width="13"/>
  <path d="M722 146 L822 140 C834 139 842 134 846 124" stroke="${ACCENT}" stroke-width="7"/>
  ${[ [520,222],[250,440],[742,229],[350,143],[877,547],[228,500],[561,340] ].map(([cx,cy]) =>
    `<circle cx="${cx}" cy="${cy}" r="11" fill="${ACCENT}" stroke="#0a0b0d" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="20" stroke="${ACCENT}" stroke-width="3" opacity=".45"/>`).join('')}
</g>`

function card({ eyebrow, line1, line2, sub, withBike, withWordmark }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="g" cx="78%" cy="62%" r="55%"><stop offset="0" stop-color="${ACCENT}" stop-opacity=".18"/><stop offset="1" stop-color="${ACCENT}" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#0a0b0d"/>
  <rect width="1200" height="630" fill="url(#g)"/>
  ${withBike ? bike(610, 150, 0.6) : ''}
  ${withWordmark ? `<svg x="640" y="150" width="500" height="330" viewBox="${STACKED.viewBox}" preserveAspectRatio="xMidYMid meet"><g fill="${CREAM}"><path d="${STACKED.failing}"/><path d="${STACKED.forward}"/></g></svg>` : ''}
  <g font-family="Helvetica Neue, Helvetica, Arial, sans-serif">
    <svg x="72" y="72" width="44" height="44" viewBox="0 0 100 100"><rect width="100" height="100" rx="24" fill="#1b1e24"/><g transform="${LOGO.monogram.transform}" fill="${CREAM}"><path d="${LOGO.monogram.back}" opacity="${LOGO.monogram.backOpacity}"/><path d="${LOGO.monogram.front}"/></g></svg>
    <text x="132" y="104" fill="#f3f5f7" font-size="26" font-weight="700" letter-spacing="1">FAILING FORWARD GUIDES</text>
    <text x="72" y="210" fill="${ACCENT}" font-size="24" font-weight="700" letter-spacing="4">${esc(eyebrow.toUpperCase())}</text>
    <text x="68" y="318" fill="#f3f5f7" font-size="104" font-weight="800" letter-spacing="-4">${esc(line1)}</text>
    <text xml:space="preserve" x="68" y="420" font-size="104" font-weight="800" letter-spacing="-4"><tspan fill="#6b7480">for </tspan><tspan fill="${ACCENT}">${esc(line2)}</tspan></text>
    <text x="72" y="520" fill="#9aa3af" font-size="28" font-weight="500">${esc(sub)}</text>
    <text x="72" y="566" fill="#f3f5f7" font-size="22" font-weight="700">@mattli._</text>
  </g>
</svg>`
}

async function render(name, svg) {
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(join(OUT, name))
  console.log('✓ public/og/' + name)
}

await render('og-home.png', card({ eyebrow: 'Learning it the hard way', line1: '[Topic]', line2: 'Failures.', sub: 'Triathlon guides from a total beginner (me).', withBike: false, withWordmark: true }))

const topicsDir = join(ROOT, 'src/topics')
for (const slug of readdirSync(topicsDir)) {
  const file = join(topicsDir, slug, 'topic.json')
  if (!existsSync(file)) continue
  const meta = JSON.parse(readFileSync(file, 'utf8'))
  const [l1, ...rest] = meta.title.split(' for ')
  await render(`og-${meta.slug}.png`, card({ eyebrow: meta.eyebrow, line1: l1, line2: rest.join(' for ') || '', sub: 'Tap any part. Learn what it does.', withBike: true }))
  if (existsSync(join(topicsDir, slug, 'quiz.json'))) {
    await render(`og-${meta.slug}-quiz.png`, card({ eyebrow: 'The quiz · No gimmes', line1: l1, line2: rest.join(' for ') || '', sub: 'Can you find the front derailleur?', withBike: true }))
  }
}

// Apple touch icon
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><rect width="180" height="180" fill="#14161a"/><svg width="180" height="180" viewBox="0 0 100 100"><g transform="${LOGO.monogram.transform}" fill="${CREAM}"><path d="${LOGO.monogram.back}" opacity="${LOGO.monogram.backOpacity}"/><path d="${LOGO.monogram.front}"/></g></svg></svg>`))
  .png().toFile(join(ROOT, 'public/apple-touch-icon.png'))
console.log('✓ public/apple-touch-icon.png')
