/**
 * Checks the color decisions in src/surface.ts against real schemes:
 * every variant, contrast level, dark/light theme, and surfaceTint scale.
 *   label on its background    4.5:1
 *   filled button on surface   3:1
 *   nested surface             more than one step and 6 tones from its parent
 */
import { load } from './load.mjs'
import { isCurrent } from './surfaces.mjs'

const [{ generateScheme, SCHEME_VARIANTS }, s] = await load(
  '/src/color.ts',
  '/src/surface.ts',
)

const SEEDS = [
  '#6750A4',
  '#0B57D0',
  '#006A60',
  '#386A20',
  '#B3500B',
  '#B90063',
  '#8B3A00',
  '#EC4899',
  '#6366F1',
  '#1A1A1A',
  '#E60012',
  '#FFD600',
  '#7CFF00',
  '#00E5FF',
  '#001B4D',
  '#808080',
  '#FFFFFF',
  '#000000',
]

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const ratio = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}

const tone = (hex) => {
  const y = luminance(hex)
  return y <= 216 / 24389 ? (y * 24389) / 27 : 116 * Math.cbrt(y) - 16
}

const failures = new Map()
let checks = 0
const expect = (value, min, what, where) => {
  checks++
  if (value >= min) return
  const f = failures.get(what) ?? { count: 0, worst: Infinity }
  failures.set(what, {
    count: f.count + 1,
    min,
    ...(value < f.worst ? { worst: value, where } : { worst: f.worst, where: f.where }),
  })
}

if (!(await isCurrent(s))) {
  failures.set('surface.generated.css is out of date (pnpm gen:surfaces)', {
    count: 1,
    worst: 0,
    min: 1,
    where: 'all',
  })
}

for (const parent of s.SURFACE_ROLES) {
  for (const child of [s.nestedSurface(parent), s.fieldSurface(parent), s.expressiveFieldSurface(parent)]) {
    checks++
    if (!s.isDistinct(parent, child)) {
      failures.set(`${child} nested in ${parent}`, { count: 1, worst: 0, min: 1, where: 'step rule' })
    }
  }
}

for (const variant of SCHEME_VARIANTS) {
  for (const contrast of ['standard', 'medium', 'high']) {
    const tints = contrast === 'standard' ? [0, 0.5, 1, 1.5] : [1]
    for (const surfaceTint of tints) {
      for (const primary of variant === 'baseline' && surfaceTint === 1 ? SEEDS.slice(0, 1) : SEEDS) {
        for (const dark of [false, true]) {
          const c = generateScheme({ source: { primary }, variant, contrast, dark, surfaceTint })
          const where = `${variant} ${contrast} tint=${surfaceTint} ${primary} ${dark ? 'dark' : 'light'}`
          for (const parent of s.SURFACE_ROLES) {
            if (s.isNeutral(parent)) {
              expect(
                Math.abs(tone(c[parent]) - tone(c[s.nestedSurface(parent)])),
                5.5,
                `tones between ${parent} and its child`,
                where,
              )
            }
            expect(ratio(c[s.contentRole(parent)], c[parent]), 4.5, `text on ${parent}`, where)
            for (const emphasis of ['high', 'medium', 'low']) {
              for (const danger of [false, true]) {
                const { label, fill } = s.actionRoles(parent, emphasis, danger)
                const name = `${emphasis}${danger ? ' danger' : ''} button on ${parent}`
                expect(ratio(c[label], c[fill ?? parent]), 4.5, `${name}: label`, where)
                if (fill) expect(ratio(c[fill], c[parent]), 3, `${name}: container`, where)
              }
            }
          }
        }
      }
    }
  }
}

for (const [what, f] of failures) {
  console.error(`✗ ${what}: ${f.worst.toFixed(2)} < ${f.min} in ${f.count} schemes, worst ${f.where}`)
}
console.log(`${checks} checks, ${failures.size ? `${failures.size} rules broken` : 'all pass'}`)
if (failures.size) process.exitCode = 1
