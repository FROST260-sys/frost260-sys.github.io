import { spawnSync } from 'node:child_process'
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const root = process.cwd()
const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
const platform = process.platform
const arch = process.arch
const out = join(root, 'releases', 'desktop')
await mkdir(out, { recursive: true })

function run(command, args) {
  // shell:false keeps paths with spaces intact; npx.cmd resolves directly on Windows.
  const result = spawnSync(command, args, { stdio: 'inherit', shell: false })
  if (result.status !== 0) process.exit(result.status ?? 1)
}

run('node', ['scripts/build-target.mjs', 'desktop'])

const stage = join(root, 'dist-desktop-app')
await rm(stage, { recursive: true, force: true })
await mkdir(stage, { recursive: true })
await cp(join(root, 'dist-desktop'), join(stage, 'dist-desktop'), { recursive: true })
await cp(join(root, 'electron'), join(stage, 'electron'), { recursive: true })
const minimal = {
  name: pkg.name,
  productName: 'Adjacent',
  version: pkg.version,
  description: 'Task-level AI exposure, a human moat, and a 30-day move.',
  main: 'electron/main.cjs',
  author: { name: 'Adjacent' },
  license: 'MIT'
}
await writeFile(join(stage, 'package.json'), JSON.stringify(minimal, null, 2) + '\n', 'utf8')

// Run the local packager CLI through this node binary: no shell, no space-in-path bugs.
const packager = process.execPath
const packagerCli = join(root, 'node_modules', '@electron', 'packager', 'bin', 'electron-packager.mjs')
// Cross-platform builds download the matching Electron runtime.
const crossPlatform = process.argv[2]
const args = [packagerCli, stage, 'Adjacent', '--out', out, '--overwrite', '--asar', '--prune=true', '--ignore=node_modules', '--app-version', pkg.version]
if (platform === 'darwin') args.push('--platform=' + (crossPlatform === 'win' ? 'win32' : crossPlatform === 'linux' ? 'linux' : 'darwin'), '--arch=' + arch, '--icon=public/icon-512.png', '--extend-info=electron/Info.plist')
if (platform === 'win32') args.push('--platform=' + (crossPlatform === 'mac' ? 'darwin' : crossPlatform === 'linux' ? 'linux' : 'win32'), '--arch=' + arch, '--icon=public/icon-256.png')
if (platform === 'linux') args.push('--platform=' + (crossPlatform === 'win' ? 'win32' : crossPlatform === 'mac' ? 'darwin' : 'linux'), '--arch=' + arch, '--icon=public/icon-512.png')

run(packager, args)
console.log('Desktop package written under releases/desktop/')
