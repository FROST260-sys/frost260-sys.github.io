import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { deflateSync } from 'node:zlib'

const root = process.cwd()
const out = join(root, 'public')
await mkdir(out, { recursive: true })

function crc32(buffer) {
  let crc = 0xffffffff
  for (const byte of buffer) {
    crc ^= byte
    for (let i = 0; i < 8; i += 1) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1
  }
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length, 0)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body), 0)
  return Buffer.concat([length, body, crc])
}

function png(size, painter) {
  const stride = size * 4 + 1
  const raw = Buffer.alloc(stride * size)
  for (let y = 0; y < size; y += 1) {
    raw[y * stride] = 0
    for (let x = 0; x < size; x += 1) {
      const [r, g, b, a] = painter(x / size, y / size)
      const offset = y * stride + 1 + x * 4
      raw[offset] = r
      raw[offset + 1] = g
      raw[offset + 2] = b
      raw[offset + 3] = a
    }
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header[8] = 8
  header[9] = 6
  header[10] = 0
  header[11] = 0
  header[12] = 0
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ])
}

function logo(fx, fy) {
  // Squircle lime field, charcoal "A" mark, transparent outside the rounded square.
  const x = fx
  const y = fy
  const inset = 0.035
  const radius = 0.22
  const left = inset
  const right = 1 - inset
  const top = inset
  const bottom = 1 - inset
  const cx = x < left + radius ? left + radius : x > right - radius ? right - radius : x
  const cy = y < top + radius ? top + radius : y > bottom - radius ? bottom - radius : y
  const outside = (x < left || x > right || y < top || y > bottom) || Math.hypot(x - cx, y - cy) > radius
  if (outside) return [0, 0, 0, 0]

  // Triangle stroke of the A, in normalized coordinates inside the squircle.
  const px = (x - 0.5) * 2
  const py = (y - 0.5) * 2
  const apex = { x: 0, y: -0.78 }
  const leftFoot = { x: -0.6, y: 0.7 }
  const rightFoot = { x: 0.6, y: 0.7 }
  function distToSegment(ax, ay, bx, by) {
    const dx = bx - ax
    const dy = by - ay
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
  }
  const stroke = 0.19
  const d = Math.min(
    distToSegment(apex.x, apex.y, leftFoot.x, leftFoot.y),
    distToSegment(apex.x, apex.y, rightFoot.x, rightFoot.y),
    distToSegment(-0.32, 0.12, 0.32, 0.12)
  )
  if (d < stroke) return [0x0b, 0x0d, 0x0f, 255]
  return [0xd8, 0xff, 0x6a, 255]
}

const sizes = [16, 32, 48, 64, 128, 180, 192, 256, 384, 512, 1024]
for (const size of sizes) {
  await writeFile(join(out, 'icon-' + size + '.png'), png(size, logo))
}
await writeFile(join(out, 'icon-512.png'), png(512, logo))
await writeFile(join(out, 'apple-touch-icon.png'), png(180, logo))
await writeFile(join(out, 'maskable-512.png'), png(512, (x, y) => {
  // Full-bleed lime field with a safe-zone mark for Android maskable icons.
  const inset = 0.14
  const px = (x - 0.5) * 2
  const py = (y - 0.5) * 2
  const scale = 0.62
  const dx = px / scale
  const dy = py / scale
  const apex = { x: 0, y: -0.78 }
  const leftFoot = { x: -0.6, y: 0.7 }
  const rightFoot = { x: 0.6, y: 0.7 }
  function distToSegment(ax, ay, bx, by) {
    const gx = bx - ax
    const gy = by - ay
    const t = Math.max(0, Math.min(1, ((dx - ax) * gx + (dy - ay) * gy) / (gx * gx + gy * gy)))
    return Math.hypot(dx - (ax + t * gx), dy - (ay + t * gy))
  }
  const d = Math.min(
    distToSegment(apex.x, apex.y, leftFoot.x, leftFoot.y),
    distToSegment(apex.x, apex.y, rightFoot.x, rightFoot.y),
    distToSegment(-0.32, 0.12, 0.32, 0.12)
  )
  if (d < 0.19) return [0x0b, 0x0d, 0x0f, 255]
  return [0xd8, 0xff, 0x6a, 255]
}))

const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40"><rect x="1" y="1" width="38" height="38" rx="9" fill="#D8FF6A"/><path d="M11 29.5 20 10l9 19.5" stroke="#0B0D0F" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.5 22.5h9" stroke="#0B0D0F" stroke-width="3.4" stroke-linecap="round"/></svg>'
await writeFile(join(out, 'icon.svg'), svg, 'utf8')

console.log('icons written to public/')
