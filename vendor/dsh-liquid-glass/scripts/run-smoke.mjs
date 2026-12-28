import { spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { build } from 'esbuild'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outfile = resolve(root, 'build/smoke.mjs')
mkdirSync(resolve(root, 'build'), { recursive: true })

await build({
  entryPoints: [resolve(root, 'scripts/smoke.tsx')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile,
  external: ['jsdom'],
  alias: { '@deepseek-ai/dsh-client-ui-primitives/client': resolve(root, 'scripts/mock-primitives.tsx') },
  jsx: 'automatic',
  loader: { '.css': 'text' },
  define: { 'process.env.NODE_ENV': '"development"' },
  logLevel: 'error',
})

const smoke = spawnSync(process.execPath, [outfile], { cwd: root, stdio: 'inherit' })
process.exit(smoke.status ?? 1)
