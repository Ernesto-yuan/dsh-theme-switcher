import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { build } from 'esbuild'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const buildDir = resolve(root, 'build')
const packageJson = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))
const tailwindCli = resolve(root, 'node_modules/@tailwindcss/cli/dist/index.mjs')

rmSync(buildDir, { recursive: true, force: true })
mkdirSync(buildDir, { recursive: true })

const tailwind = spawnSync(
  process.execPath,
  [
    tailwindCli,
    '-i',
    resolve(root, 'src/client/tailwind.css'),
    '-o',
    resolve(buildDir, 'tailwind.css'),
    '--minify',
  ],
  { cwd: root, encoding: 'utf8' },
)

if (tailwind.status !== 0) {
  process.stderr.write(tailwind.stdout ?? '')
  process.stderr.write(tailwind.stderr ?? '')
  process.exit(tailwind.status ?? 1)
}

const result = await build({
  entryPoints: [resolve(root, 'src/client/index.tsx')],
  bundle: true,
  write: false,
  format: 'cjs',
  platform: 'browser',
  target: 'chrome120',
  jsx: 'automatic',
  loader: { '.css': 'text' },
  external: ['@deepseek-ai/dsh-client-ui-primitives/client', 'react', 'react/jsx-runtime', 'react-dom', 'react-dom/client'],
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'info',
})

const bundle = result.outputFiles[0].text
const wrapper = [
  `window.__ModuleLoader__.load({id:${JSON.stringify(packageJson.name)},factory(require){`,
  'var module={exports:{}};var exports=module.exports;',
  bundle,
  'return module.exports;',
  '}});',
  '',
].join('\n')

writeFileSync(resolve(root, 'client.js'), wrapper)
writeFileSync(resolve(buildDir, 'client.development.js'), wrapper)

console.log(`client.js ${(Buffer.byteLength(wrapper) / 1024).toFixed(1)} KiB`)
