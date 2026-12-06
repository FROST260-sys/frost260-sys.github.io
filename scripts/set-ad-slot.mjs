import { readFile, writeFile } from 'node:fs/promises'

const target = 'public/ad-slots.json'
const args = process.argv.slice(2)
function flag(name) {
  const index = args.indexOf(name)
  return index >= 0 ? args[index + 1] : undefined
}
function has(name) { return args.includes(name) }

const slot = flag('--slot') ?? 'default'
const file = flag('--file')
const height = Number(flag('--height') ?? 250)
const width = Number(flag('--width') ?? 0)
const label = flag('--label') ?? 'Sponsored'

let config = { enabled: false, slots: {} }
try { config = JSON.parse(await readFile(target, 'utf8')) } catch {}

if (has('--disable')) {
  config.enabled = false
  await writeFile(target, JSON.stringify(config, null, 2) + '\n', 'utf8')
  console.log('All network ads disabled. House sponsor card will show.')
  process.exit(0)
}

if (!file) {
  console.log('Usage: npm run ad:slot -- --slot score --file snippet.html [--height 250] [--label Sponsored]')
  console.log('       npm run ad:slot -- --disable')
  process.exit(1)
}

const html = (await readFile(file, 'utf8')).trim()
if (!html) { console.error('Snippet file is empty.'); process.exit(1) }
if (html.length > 40000) { console.error('Snippet exceeds 40,000 characters.'); process.exit(1) }

config.enabled = true
config.slots = config.slots ?? {}
config.slots[slot] = { html, height: Math.min(600, Math.max(50, Math.round(height) || 250)), ...(width ? { width: Math.min(1200, Math.max(120, Math.round(width))) } : {}), label }
await writeFile(target, JSON.stringify(config, null, 2) + '\n', 'utf8')
console.log('Armed slot "' + slot + '" at ' + height + 'px. Rebuild and deploy to serve it.')
