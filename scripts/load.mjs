import { createServer } from 'vite'

/** Loads TypeScript modules from src/ in a script */
export async function load(...files) {
  const server = await createServer({
    configFile: false,
    logLevel: 'error',
    server: { middlewareMode: true, ws: false },
    optimizeDeps: { noDiscovery: true },
    // Its files import each other without extensions, which Node cannot resolve
    ssr: { noExternal: ['@material/material-color-utilities'] },
  })
  try {
    return await Promise.all(files.map((file) => server.ssrLoadModule(file)))
  } finally {
    await server.close()
  }
}
