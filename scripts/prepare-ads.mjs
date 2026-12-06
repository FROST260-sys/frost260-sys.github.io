import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const root = process.cwd()
const dist = join(root, 'dist')

function parseEnv(text) {
  const map = new Map()
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const index = line.indexOf('=')
    if (index <= 0) continue
    const key = line.slice(0, index).trim()
    const value = line.slice(index + 1).trim().replace(/^"|"$/g, '')
    map.set(key, value)
  }
  return map
}

async function readEnvFile(file) {
  try {
    return parseEnv(await readFile(join(root, file), 'utf8'))
  } catch {
    return new Map()
  }
}

const env = new Map()
for (const [key, value] of await readEnvFile('.env')) env.set(key, value)
for (const [key, value] of await readEnvFile('.env.production')) env.set(key, value)
for (const [key, value] of Object.entries(process.env)) {
  if (key.startsWith('VITE_') && value) env.set(key, value)
}

const enabled = env.get('VITE_ADS_ENABLED') === 'true'
const client = env.get('VITE_ADSENSE_CLIENT') ?? ''
const slot = env.get('VITE_ADSENSE_SLOT') ?? ''
const testMode = env.get('VITE_ADSENSE_TEST_MODE') !== 'false'

const config = enabled && /^ca-pub-[0-9]{16}$/.test(client) && /^[0-9]{10}$/.test(slot)
  ? { enabled: true, client, slot, testMode }
  : null

await mkdir(dist, { recursive: true })
await writeFile(join(dist, 'ads-config.json'), JSON.stringify({ configured: Boolean(config), ads: config }, null, 2) + '\n', 'utf8')

// Release manifest is optional: copy whatever release-manifest.mjs produced.
import { copyFile } from 'node:fs/promises'
try {
  await copyFile(join(root, 'public', 'releases.json'), join(dist, 'releases.json'))
} catch {
  await writeFile(join(dist, 'releases.json'), JSON.stringify({ generatedAt: null, files: [] }, null, 2) + '\n', 'utf8')
}

const robots = 'User-agent: *\nAllow: /\nSitemap: /sitemap.xml\n'
await writeFile(join(dist, 'robots.txt'), robots, 'utf8')

console.log(config ? 'ads-config.json written (ads configured)' : 'ads-config.json written (ads disabled; slots render nothing until armed)')
