import { readFile, writeFile } from 'node:fs/promises'

const target = 'public/partner.json'
const args = process.argv.slice(2)
function flag(name) { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined }
function has(name) { return args.includes(name) }

let data = { enabled: false, label: 'Partner', title: '', copy: '', cta: 'Visit partner', url: '' }
try { data = JSON.parse(await readFile(target, 'utf8')) } catch {}

if (has('--disable')) {
  data.enabled = false
  data.url = ''
  await writeFile(target, JSON.stringify(data, null, 2) + '\n', 'utf8')
  console.log('Partner card disabled.')
  process.exit(0)
}

const url = flag('--url')
if (!url || !/^https:\/\//.test(url)) {
  console.log('Usage: npm run partner -- --url "https://affiliate-link" [--title "Opera GX"] [--copy "..."] [--cta "Get Opera GX"]')
  console.log('       npm run partner -- --disable')
  process.exit(1)
}

data = {
  enabled: true,
  label: flag('--label') ?? data.label ?? 'Partner',
  title: flag('--title') ?? data.title ?? 'Partner offer',
  copy: flag('--copy') ?? data.copy ?? '',
  cta: flag('--cta') ?? data.cta ?? 'Visit partner',
  url
}
await writeFile(target, JSON.stringify(data, null, 2) + '\n', 'utf8')
console.log('Partner card armed. Rebuild and deploy to serve it.')
