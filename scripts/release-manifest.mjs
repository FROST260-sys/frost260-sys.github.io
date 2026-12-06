import { createHash } from 'node:crypto'
import { readdir, readFile, stat, writeFile } from 'node:fs/promises'
import { join, relative } from 'node:path'

const root = process.cwd()
const releases = join(root, 'releases', 'downloads')
const output = join(root, 'public', 'releases.json')

function walk(dir, files) {
  return readdir(dir, { withFileTypes: true }).then((entries) => Promise.all(entries.map(async (entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return walk(path, files)
    if (/\.(zip|apk|aab|exe|dmg|AppImage|deb|gz|msi|pkg)$/i.test(entry.name)) {
      const info = await stat(path)
      const sha256 = createHash('sha256').update(await readFile(path)).digest('hex')
      files.push({ name: entry.name, path: relative(releases, path).split('\\').join('/'), bytes: info.size, sha256, modified: info.mtime.toISOString() })
    }
    return undefined
  })))
}

const files = []
try {
  await walk(releases, files)
} catch {
  // No release artifacts yet; write an empty manifest so the site can still build.
}
files.sort((a, b) => a.name.localeCompare(b.name))
await writeFile(output, JSON.stringify({ generatedAt: new Date().toISOString(), files }, null, 2) + '\n', 'utf8')
console.log('Wrote ' + relative(root, output) + ' with ' + files.length + ' release file(s).')
