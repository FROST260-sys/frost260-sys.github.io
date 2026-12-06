import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { readFile, realpath, stat } from 'node:fs/promises'
import { extname, isAbsolute, join, relative, resolve } from 'node:path'

const root = process.cwd()
const dist = await realpath(join(root, 'dist')).catch(() => null)
const releases = await realpath(join(root, 'releases')).catch(() => null)
const port = Number(process.env.PORT ?? 8080)
const host = process.env.HOST ?? '0.0.0.0'

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.apk': 'application/vnd.android.package-archive',
  '.zip': 'application/zip',
  '.exe': 'application/octet-stream',
  '.msi': 'application/octet-stream',
  '.dmg': 'application/octet-stream',
  '.pkg': 'application/octet-stream',
  '.deb': 'application/vnd.debian.binary-package',
  '.AppImage': 'application/octet-stream'
}

const releaseName = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,160}\.(zip|apk|aab|exe|dmg|AppImage|deb|gz|msi|pkg)$/

function inside(base, file) {
  const path = relative(base, file)
  return path === '' || (!path.startsWith('..') && !isAbsolute(path))
}

function headers(response) {
  const networkAds = process.env.AD_ALLOW_NETWORK_ADS === 'true'
  const extraScript = networkAds ? " 'unsafe-inline' https:" : ''
  const extraFrame = networkAds ? ' https: data:' : ''
  response.setHeader('X-Content-Type-Options', 'nosniff')
  response.setHeader('X-Frame-Options', 'DENY')
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  response.setHeader('Cross-Origin-Opener-Policy', 'same-origin')
  response.setHeader('Content-Security-Policy', [
    "default-src 'self'",
    "script-src 'self' https://accounts.google.com https://pagead2.googlesyndication.com https://fundingchoicesmessages.google.com https://*.googlesyndication.com" + extraScript,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://*.googleusercontent.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.doubleclick.net" + (networkAds ? " https:" : ''),
    "font-src 'self' data:",
    "connect-src 'self' https://accounts.google.com https://oauth2.googleapis.com https://www.googleapis.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.doubleclick.net https://fundingchoicesmessages.google.com" + (networkAds ? " https:" : ''),
    "frame-src https://accounts.google.com https://googleads.g.doubleclick.net https://*.doubleclick.net https://*.googlesyndication.com https://fundingchoicesmessages.google.com 'self'" + extraFrame,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'"
  ].join('; '))
}

async function sendFile(response, file, cache) {
  const info = await stat(file)
  if (!info.isFile()) return false
  response.setHeader('Content-Type', mime[extname(file)] ?? 'application/octet-stream')
  response.setHeader('Content-Length', info.size)
  response.setHeader('Cache-Control', cache)
  createReadStream(file).pipe(response)
  return true
}

function deny(response, status, message) {
  response.statusCode = status
  response.setHeader('Content-Type', 'text/plain; charset=utf-8')
  response.end(message)
}

createServer(async (request, response) => {
  headers(response)
  if (request.method !== 'GET' && request.method !== 'HEAD') return deny(response, 405, 'Method not allowed')
  let pathname
  try {
    pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname)
  } catch {
    return deny(response, 400, 'Bad request')
  }

  try {
    if (releases && pathname.startsWith('/downloads/')) {
      const name = pathname.slice('/downloads/'.length)
      if (!releaseName.test(name)) return deny(response, 404, 'Not found')
      const file = resolve(releases, 'downloads', name)
      if (!inside(releases, file)) return deny(response, 403, 'Forbidden')
      if (await sendFile(response, file, 'public, max-age=300')) return
      return deny(response, 404, 'Not found')
    }

    if (pathname === '/healthz') {
      response.setHeader('Content-Type', 'application/json; charset=utf-8')
      response.end(JSON.stringify({ ok: true }))
      return
    }

    if (!dist) return deny(response, 500, 'Build output missing. Run npm run build first.')
    const safePath = pathname === '/' ? '/index.html' : pathname
    const candidate = resolve(dist, '.' + safePath)
    if (!inside(dist, candidate)) return deny(response, 403, 'Forbidden')
    const asset = /\.(js|css|png|jpg|jpeg|webp|svg|woff2?|ttf|ico|webmanifest|json|txt|xml)$/i.test(safePath)
    if (await sendFile(response, candidate, asset ? 'public, max-age=31536000, immutable' : 'no-cache')) return
    const fallback = join(dist, 'index.html')
    if (await sendFile(response, fallback, 'no-cache')) return
    deny(response, 404, 'Not found')
  } catch {
    deny(response, 404, 'Not found')
  }
}).listen(port, host, () => {
  console.log('Adjacent serving on http://' + host + ':' + port)
})
