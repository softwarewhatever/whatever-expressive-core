# `whatever-expressive-core`

Deterministic Material 3 Expressive core for React 19 and Tailwind CSS v4: dynamic color engine, neutral `surfaceTint` control, adaptive nested surfaces, design tokens (including Google Sans Flex & JetBrains Mono), theme provider, and ESLint rules.

## Setup

Import the stylesheet once:

```css
@import "tailwindcss";
@import "whatever-expressive-core/styles.css";
```

Wrap your app with `<ExpressivenessProvider>`:

```tsx
import { ExpressivenessProvider, Surface, useM3Theme, useColorMode } from 'whatever-expressive-core'

export function Root({ children }: { children: React.ReactNode }) {
  return (
    <ExpressivenessProvider
      primary="#0B57D0"
      mode="system"
      motion="expressive"
      surfaceTint={1}
    >
      {children}
    </ExpressivenessProvider>
  )
}
```

When `primary` (or `source`) is provided without `variant`, `ExpressivenessProvider` automatically picks `tonalSpot` instead of `baseline`.

`mode` applies until the user picks one with `useColorMode().setMode`, which is remembered in `localStorage`.

### Next.js and other server-rendered apps

`<ExpressivenessProvider>` can go straight into a server component such as the root layout. Add `<ColorModeScript>` so dark mode does not flash light before React loads (give it the same `mode` as the provider):

```tsx
import { ColorModeScript, ExpressivenessProvider } from 'whatever-expressive-core'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ColorModeScript />
      </head>
      <body>
        <ExpressivenessProvider primary="#0B57D0">{children}</ExpressivenessProvider>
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

You can set it on `<ExpressivenessProvider surfaceTint={0.3} />`, on `<M3ThemeScope surfaceTint={0} />`, or at runtime via `useM3Theme().updateTheme({ surfaceTint: 0.3 })`.

## Scripts

- `pnpm build` — compile TypeScript to `dist/` and copy CSS + `eslint.mjs`.
- `pnpm typecheck` — run `tsc --noEmit`.
- `pnpm gen:surfaces` — regenerate `src/surface.generated.css` from `src/surface.ts`.
- `pnpm check:contrast` — verify WCAG contrast across variants, contrasts, seeds, dark/light, and `surfaceTint` values.

## Credits & License

This project started from **[shadcn M3E](https://github.com/Crysta1221/shadcn-m3e) by [Crysta1221](https://github.com/Crysta1221)**, and builds on the work of:

| Project | Author | License | Used for |
| --- | --- | --- | --- |
| [shadcn M3E](https://github.com/Crysta1221/shadcn-m3e) | Crysta1221 | MIT | The library this project started from |
| [m3e](https://github.com/matraic/m3e) | matraic | MIT | Shape library, press morph, progress, button groups |
| [M3E Canvas](https://github.com/lnkiai/m3e-canvas) | lnkiai | MIT | Loading indicator shapes and morph model |
| [m3-loading-indicator](https://github.com/Aler1x/m3-loading-indicator) | Alerix | Apache-2.0 | TypeScript port of the Android loading indicator |
| [shadcn/ui](https://github.com/shadcn-ui/ui) | shadcn | MIT | Semantic color tokens and utility CSS |
| [Compose Material 3](https://github.com/androidx/androidx) | The Android Open Source Project | Apache-2.0 | Design tokens and button group behavior |
| [Material Components for Android](https://github.com/material-components/material-components-android) | The Android Open Source Project | Apache-2.0 | Original loading indicator |
| [Material Web](https://github.com/material-components/material-web) | Google | Apache-2.0 | Press ripple |
| [Material Color Utilities](https://github.com/material-foundation/material-color-utilities) | Google | Apache-2.0 | Dynamic color |
| [Material Symbols](https://github.com/google/material-design-icons) | Google | Apache-2.0 | Icons |
| [Google Sans Flex](https://github.com/googlefonts/googlesans-flex) | The Google Sans Flex Project Authors | OFL-1.1 | Typeface |
| [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) | The JetBrains Mono Project Authors | OFL-1.1 | Monospaced typeface |

It also depends on Base UI, React, Tailwind CSS, tw-animate-css, cn, Iconify, and Fontsource.

`whatever-expressive-core` is released under the [MIT License](./LICENSE). See [NOTICE](./NOTICE) and [licenses/](./licenses) for the full attributions and license texts.
