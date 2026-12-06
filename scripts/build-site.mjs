import { cp, mkdir, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { join, relative } from 'node:path'

const root = process.cwd()
const source = join(root, 'site')
const target = join(root, 'site-dist')
const withDownloads = process.argv.includes('--with-downloads')
const downloads = join(root, 'releases', 'downloads')

async function copyDir(from, to) {
  await mkdir(to, { recursive: true })
  for (const entry of await readdir(from, { withFileTypes: true })) {
    const fromPath = join(from, entry.name)
    const toPath = join(to, entry.name)
    if (entry.isDirectory()) await copyDir(fromPath, toPath)
    else await cp(fromPath, toPath)
  }
}

await rm(target, { recursive: true, force: true })
await copyDir(source, target)

let copied = 0
let bytes = 0
if (withDownloads) {
  const out = join(target, 'downloads')
  await mkdir(out, { recursive: true })
  try {
    for (const entry of await readdir(downloads, { withFileTypes: true })) {
      if (!entry.isFile()) continue
      const from = join(downloads, entry.name)
      await cp(from, join(out, entry.name))
      copied += 1
      bytes += (await stat(from)).size
    }
  } catch {
    // No release artifacts yet is a valid state.
  }
}

try { await cp(join(root, 'public', 'ad-slots.json'), join(target, 'ad-slots.json')) } catch {}

await writeFile(join(target, 'robots.txt'), 'User-agent: *\nAllow: /\n', 'utf8')
await writeFile(join(target, '404.html'), '<!doctype html><meta charset="utf-8"><title>Not found — Adjacent</title><link rel="stylesheet" href="site.css"><main style="padding:80px 24px;max-width:640px;margin:auto"><p class="eyebrow">404</p><h1>That page moved.</h1><p class="lede">The app is still one tap away.</p><a class="btn primary" href="index.html">Back to the site</a></main>', 'utf8')

console.log('Wrote ' + relative(root, target))
console.log(copied ? 'Included ' + copied + ' download(s), ' + (bytes / 1048576).toFixed(1) + ' MB.' : 'No binaries bundled. Use GitHub Releases or a download base URL, or rerun with --with-downloads.')
