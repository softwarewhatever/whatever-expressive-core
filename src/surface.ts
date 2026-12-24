/**
 * Decides which color roles fit on top of which. The rules come from Google's
 * guidelines; each `rule:` id is an entry in spec/m3/rules.json, with the quote.
 */

/** Position on Google's emphasis scale, one step apart (rule: surface-order) */
const STEP = {
  'surface-container-lowest': 0,
  surface: 0.5,
  'surface-container-low': 1,
  'surface-container': 2,
  'surface-container-high': 3,
  'surface-container-highest': 4,
} as const

const ACCENTS = ['primary', 'secondary', 'tertiary', 'error'] as const
type Accent = (typeof ACCENTS)[number]

export type NeutralSurface = keyof typeof STEP
export type AccentSurface = Accent | `${Accent}-container`
export type SurfaceRole = NeutralSurface | AccentSurface | 'inverse-surface'
export type ContentRole =
  | 'on-surface'
  | 'on-surface-variant'
  | 'inverse-on-surface'
  | 'inverse-primary'
  | 'primary'
  | 'error'
  | `on-${AccentSurface}`

export const NEUTRAL_SURFACES = Object.keys(STEP) as NeutralSurface[]
export const SURFACE_ROLES: SurfaceRole[] = [
  ...NEUTRAL_SURFACES,
  ...ACCENTS.flatMap((a) => [a, `${a}-container`] as const),
  'inverse-surface',
]

export const isNeutral = (role: SurfaceRole): role is NeutralSurface => role in STEP

/** Whether a fill alone separates the two: more than one step (rule: surface-step) */
export function isDistinct(parent: SurfaceRole, child: NeutralSurface) {
  return !isNeutral(parent) || Math.abs(STEP[parent] - STEP[child]) > 1
}

/**
 * `plain` surfaces get a tinted child and `tinted` ones a plain child. The flip
 * is at surface-container, so nesting alternates instead of creeping one step
 * at a time.
 */
export type Polarity = 'plain' | 'tinted' | 'accent'
export function polarity(role: SurfaceRole): Polarity {
  if (!isNeutral(role)) return 'accent'
  return STEP[role] >= STEP['surface-container'] ? 'tinted' : 'plain'
}

/** On plain surfaces: the first role at least 6 tones away in both themes */
const TINTED_CHILD = {
  'surface-container-lowest': 'surface-container',
  surface: 'surface-container-high',
  'surface-container-low': 'surface-container-highest',
} as const

/** The surface of an element that does not name one: `data-surface="auto"` */
export function nestedSurface(parent: SurfaceRole): NeutralSurface {
  if (parent in TINTED_CHILD) return TINTED_CHILD[parent as keyof typeof TINTED_CHILD]
  return isNeutral(parent) ? 'surface-container-lowest' : 'surface'
}

/** Fill of a text field: Google's role where it stands out (rule: text-field-fill) */
export function fieldSurface(parent: SurfaceRole): NeutralSurface {
  return polarity(parent) === 'plain' ? 'surface-container-highest' : nestedSurface(parent)
}

/** Text and icons on `surface` (rule: color-pairs) */
export function contentRole(surface: SurfaceRole): ContentRole {
  if (surface === 'inverse-surface') return 'inverse-on-surface'
  return isNeutral(surface) ? 'on-surface' : `on-${surface}`
}

export type Emphasis = 'high' | 'medium' | 'low'
export type ActionRoles = {
  label: ContentRole | SurfaceRole
  /** Only high emphasis is filled */
  fill?: ContentRole | SurfaceRole
}

/** Colors of a button on `parent` (rules: button-contrast, button-emphasis, inverse-action) */
export function actionRoles(parent: SurfaceRole, emphasis: Emphasis, danger = false): ActionRoles {
  if (isNeutral(parent)) {
    const accent = danger ? 'error' : 'primary'
    if (emphasis === 'high') return { fill: accent, label: `on-${accent}` }
    if (emphasis === 'medium') return { label: danger ? 'error' : 'on-surface-variant' }
    return { label: accent }
  }
  // On color, only the surface's own pair is safe, so the fill inverts it. An
  // error color has no safe pairing here: say what is destructive in the label.
  const content = contentRole(parent)
  if (emphasis === 'high') return { fill: content, label: parent }
  return { label: parent === 'inverse-surface' ? 'inverse-primary' : content }
}

/** The same for expressive text fields, which Google fills with surface-container */
export function expressiveFieldSurface(parent: SurfaceRole): NeutralSurface {
  return polarity(parent) === 'plain' && isDistinct(parent, 'surface-container')
    ? 'surface-container'
    : nestedSurface(parent)
}

const roleVar = (role: ContentRole | SurfaceRole) => `var(--md-sys-color-${role})`

const SHORT: Partial<Record<SurfaceRole, string>> = {
  'surface-container-lowest': 'lowest',
  'surface-container-low': 'low',
  'surface-container': 'base',
  'surface-container-high': 'high',
  'surface-container-highest': 'highest',
}

/** Everything a surface tells its content, as custom properties */
function declarations(role: SurfaceRole) {
  const neutral = isNeutral(role)
  const [high, medium, low] = (['high', 'medium', 'low'] as const).map((e) => actionRoles(role, e))
  const [dangerHigh, dangerMedium] = (['high', 'medium'] as const).map((e) => actionRoles(role, e, true))
  const vars = {
    '--surface-role': role,
    '--surface-polarity': polarity(role),
    '--surface-label': `"${SHORT[role] ?? role} · ${polarity(role)}"`,
    '--surface-fill': roleVar(role),
    '--surface-content': roleVar(contentRole(role)),
    '--surface-content-variant': roleVar(neutral ? 'on-surface-variant' : contentRole(role)),
    // Labels that sit in a notch paint over the outline with this
    '--field-surface': roleVar(role),
    '--field-fill': roleVar(fieldSurface(role)),
    '--field-fill-expressive': roleVar(expressiveFieldSurface(role)),
    '--action-fill': roleVar(high.fill!),
    '--action-on-fill': roleVar(high.label),
    '--action-medium': roleVar(medium.label),
    '--action-low': roleVar(low.label),
    // Google's standard icon button is quieter than a text button
    '--action-icon': roleVar(neutral ? 'on-surface-variant' : low.label),
    // outline-variant is only meant for neutral surfaces
    '--action-outline': roleVar(neutral ? ('outline-variant' as SurfaceRole) : medium.label),
    '--danger-fill': roleVar(dangerHigh.fill!),
    '--danger-on-fill': roleVar(dangerHigh.label),
    '--danger-label': roleVar(dangerMedium.label),
  }
  return Object.entries(vars)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join('\n')
}

/** The stylesheet that carries these decisions down the page (pnpm gen:surfaces) */
export function surfaceCss() {
  const fixed = SURFACE_ROLES.map(
    (role) => `${role === 'surface' ? ':root,\n' : ''}[data-surface='${role}'] {\n${declarations(role)}\n}`,
  )
  // Every element is a style container, so this asks the closest ancestor
  const auto = (query: string, role: NeutralSurface) =>
    `@container style(${query}) {\n[data-surface='auto'] {\n${declarations(role)}\n}\n}`
  return [
    `[data-surface='auto'] {\n${declarations('surface-container')}\n}`,
    ...fixed,
    auto('--surface-polarity: tinted', nestedSurface('surface-container')),
    auto('--surface-polarity: accent', nestedSurface('primary')),
    ...Object.entries(TINTED_CHILD).map(([parent, child]) => auto(`--surface-role: ${parent}`, child)),
  ].join('\n\n')
}
