import { spawnSync } from 'node:child_process'
import { cp, mkdir, rm } from 'node:fs/promises'
import { join } from 'node:path'

const target = process.argv[2]
if (!['mobile', 'desktop'].includes(target)) {
  console.error('Usage: node scripts/build-target.mjs <mobile|desktop>')
  process.exit(1)
}

const root = process.cwd()
const env = { ...process.env, VITE_APP_TARGET: target === 'mobile' ? 'mobile' : 'desktop' }

function run(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit', shell: process.platform === 'win32', env })
  if (result.status !== 0) process.exit(result.status ?? 1)
}

run('npx', ['tsc', '-b'])
run('npx', ['vite', 'build'])
run('node', ['scripts/prepare-ads.mjs'])

const out = join(root, target === 'mobile' ? 'dist-mobile' : 'dist-desktop')
await rm(out, { recursive: true, force: true })
await mkdir(out, { recursive: true })
await cp(join(root, 'dist'), out, { recursive: true })

if (target === 'mobile') {
  // Capacitor needs an index at the root of webDir; the copied build already has one.
  console.log('Mobile web build ready at', out)
} else {
  console.log('Desktop web build ready at', out)
}
