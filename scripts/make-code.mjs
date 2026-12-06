import { createHash } from 'node:crypto'
import { randomBytes } from 'node:crypto'

const count = Number(process.argv[2] ?? 10)
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function block() {
  let out = ''
  const bytes = randomBytes(4)
  for (let i = 0; i < 4; i += 1) out += alphabet[bytes[i] % alphabet.length]
  return out
}

function hash(value) {
  return createHash('sha256').update(value.trim().toUpperCase()).digest('hex')
}

const codes = []
for (let i = 0; i < count; i += 1) {
  codes.push('ADJ-' + block() + '-' + block() + '-' + block())
}

console.log('# License codes — give one per buyer. Keep this list private.')
console.log('# Paste the hashes into VITE_PRO_HASHES (comma-separated).')
console.log('')
for (const code of codes) {
  console.log(code + '  ' + hash(code))
}
console.log('')
console.log('# VITE_PRO_HASHES=')
console.log(codes.map((code) => hash(code)).join(','))
