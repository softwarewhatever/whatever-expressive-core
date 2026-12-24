// Material 3 Expressive ESLint rules & preset exported from whatever-expressive-core/eslint.

const inClasses = (pattern, message) =>
  ['Literal[value=PATTERN]', 'TemplateElement[value.raw=PATTERN]'].map(
    (selector) => ({
      selector: selector.replace('PATTERN', `/${pattern}/`),
      message,
    }),
  )

const start = '(^|[\\s:!])'
const colorUtility =
  '(bg|text|border|ring|fill|stroke|outline|from|via|to|shadow|accent|caret|decoration|divide)'
const palette =
  '(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)'

export const expressivenessTokens = [
  ...inClasses(
    `${start}${colorUtility}-(${palette}-[0-9]+|white|black)`,
    'Use an M3 color role, such as bg-primary-container with text-on-primary-container.',
  ),
  {
    selector: 'Literal[value=/#[0-9a-fA-F]{6}/]:not(JSXAttribute[name.name="primary"] > Literal)',
    message: 'Use an M3 color role. Seed colors belong on <ExpressivenessProvider primary="#..." />.',
  },
  {
    selector: 'TemplateElement[value.raw=/#[0-9a-fA-F]{6}/]',
    message: 'Use an M3 color role. Seed colors belong on <ExpressivenessProvider primary="#..." />.',
  },
  ...inClasses(
    `${start}dark:${colorUtility}-`,
    'M3 color roles already change between light and dark.',
  ),
  ...inClasses(
    `${start}(text-(xs|sm|base|lg|[2-9]?xl)|font-(medium|semibold|bold))($|[\\s/])`,
    'Use the M3 type scale, such as text-title-medium or text-title-medium-emphasized.',
  ),
  ...inClasses(
    `${start}shadow-(xs|sm|md|lg|xl|2xl)($|\\s)`,
    'Use shadow-elevation-0 to shadow-elevation-5.',
  ),
  ...inClasses(
    `${start}(duration-|ease-(linear|in|out|in-out)($|\\s))`,
    'Use an M3 spring: motion-spatial-* to move or resize, motion-effects-* for color and opacity.',
  ),
]

const rawM3Only = [
  {
    // Any alias or relative path to where the components are installed
    regex: '(?:^|/)components/(?:expressiveness|m3e)/(?:button|card|search)(?:\\.[jt]sx?)?$',
    importNames: ['M3Button', 'M3Card', 'M3SearchBar'],
    message:
      'Use Button, Card, or SearchBar instead, which adapt automatically to any surface.',
  },
]

const restrictedImports = (extra = []) => [
  'error',
  {
    paths: [
      {
        name: 'lucide-react',
        message: 'Use <Icon> from whatever-expressive-core.',
      },
    ],
    patterns: [...extra],
  },
]

/**
 * Returns flat ESLint config objects enforcing M3 Expressive tokens and
 * component conventions.
 */
export function createExpressivenessEslintConfig({
  appFiles = ['src/**/*.{ts,tsx}'],
  componentFiles = ['**/components/{expressiveness,m3e}/**/*.{ts,tsx}'],
  showcaseFiles = ['src/showcase/**/*.{ts,tsx}'],
  ignores = [],
} = {}) {
  return [
    {
      // Vendored/open UI components and core engine manage their own internals
      files: componentFiles,
      rules: {
        'react-refresh/only-export-components': 'off',
        'react-hooks/set-state-in-effect': 'off',
        'react-hooks/use-memo': 'off',
      },
      linterOptions: { reportUnusedDisableDirectives: 'off' },
    },
    {
      files: appFiles,
      ignores: [...componentFiles, ...ignores],
      rules: {
        'no-restricted-syntax': ['error', ...expressivenessTokens],
        'no-restricted-imports': restrictedImports(rawM3Only),
      },
    },
    ...(showcaseFiles.length > 0
      ? [
          {
            // Showcase also demonstrates the raw M3 variants
            files: showcaseFiles,
            rules: { 'no-restricted-imports': restrictedImports([]) },
          },
        ]
      : []),
  ]
}
