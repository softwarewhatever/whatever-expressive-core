// Writes src/surface.generated.css from the decisions in src/surface.ts.
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { load } from './load.mjs'

const OUT = new URL('../src/surface.generated.css', import.meta.url)
const render = ({ surfaceCss }) => `/* Generated from surface.ts by pnpm gen:surfaces. Do not edit. */\n\n${surfaceCss()}\n`

export const isCurrent = async (surface) => (await readFile(OUT, 'utf8').catch(() => '')) === render(surface)

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [surface] = await load('/src/surface.ts')
  await writeFile(OUT, render(surface))
}
