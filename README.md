# `whatever-expressive-core`

Deterministic Material 3 Expressive core for React 19 and Tailwind CSS v4: dynamic color engine, neutral `surfaceTint` control, adaptive nested surfaces, design tokens (including Google Sans Flex & JetBrains Mono), theme provider, and ESLint rules.

## Setup

Import the stylesheet once:

```css
@import "tailwindcss";
@import "whatever-expressive-core/styles.css";
```

Wrap your app with `<M3eProvider>`:

```tsx
import { M3eProvider, Surface, useM3Theme, useColorMode } from 'whatever-expressive-core'

export function Root({ children }: { children: React.ReactNode }) {
  return (
    <M3eProvider
      primary="#0B57D0"
      mode="system"
      motion="expressive"
      surfaceTint={1}
    >
      {children}
    </M3eProvider>
  )
}
```

When `primary` (or `source`) is provided without `variant`, `M3eProvider` automatically picks `tonalSpot` instead of `baseline`.

`mode` applies until the user picks one with `useColorMode().setMode`, which is remembered in `localStorage`.

### Next.js and other server-rendered apps

`<M3eProvider>` can go straight into a server component such as the root layout. Add `<ColorModeScript>` so dark mode does not flash light before React loads (give it the same `mode` as the provider):

```tsx
import { ColorModeScript, M3eProvider } from 'whatever-expressive-core'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ColorModeScript />
      </head>
      <body>
        <M3eProvider primary="#0B57D0">{children}</M3eProvider>
      </body>
    </html>
  )
}
```

`Surface`, `cn`, and the color functions also run in server components. Hooks need `"use client"`, as usual.

## Controlling `surfaceTint`

`surfaceTint` scales the chroma of `neutralPalette` and `neutralVariantPalette` (range `0` to `2`, default `1`):

- `0`: pure neutral surfaces (white/gray/black) while keeping accent roles colorful.
- `0.35`: subtle brand tint in surfaces.
- `1`: official Material 3 neutral tint.
- `1.5–2`: stronger tinted surfaces.

You can set it on `<M3eProvider surfaceTint={0.3} />`, on `<M3ThemeScope surfaceTint={0} />`, or at runtime via `useM3Theme().updateTheme({ surfaceTint: 0.3 })`.

## Scripts

- `pnpm build` — compile TypeScript to `dist/` and copy CSS + `eslint.mjs`.
- `pnpm typecheck` — run `tsc --noEmit`.
- `pnpm gen:surfaces` — regenerate `src/surface.generated.css` from `src/surface.ts`.
- `pnpm check:contrast` — verify WCAG contrast across variants, contrasts, seeds, dark/light, and `surfaceTint` values.

## Credits & License

MIT License. See [LICENSE](./LICENSE) and [NOTICE](./NOTICE) for full upstream attributions (`Crysta1221/shadcn-m3e`, Compose Material 3, Material Web, `@material/material-color-utilities`, `shadcn/ui`, Material Symbols, Google Sans Flex, and JetBrains Mono).
