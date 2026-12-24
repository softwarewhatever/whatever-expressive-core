// Compiles src/ to dist/, file by file so each keeps its "use client".
import { execFileSync } from 'node:child_process'
import { copyFile, readdir, rm } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { build } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const require = createRequire(import.meta.url)
const src = join(root, 'src')
const dist = join(root, 'dist')

await rm(dist, { recursive: true, force: true })
execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'), '-p', 'tsconfig.build.json'], {
  cwd: root,
  stdio: 'inherit',
})

for (const file of await readdir(src)) {
  if (/\.(css|mjs)$/.test(file)) await copyFile(join(src, file), join(dist, file))
}

// See src/material-color.ts: replaces the re-export with the library itself
await build({
  root,
  configFile: false,
  logLevel: 'warn',
  build: {
    outDir: dist,
    emptyOutDir: false,
    target: 'es2022',
    minify: false,
    lib: { entry: join(src, 'material-color.ts'), formats: ['es'], fileName: () => 'material-color.js' },
  },
})
const mcu = dirname(require.resolve('@material/material-color-utilities'))
await copyFile(join(mcu, 'LICENSE'), join(dist, 'material-color.LICENSE'))
