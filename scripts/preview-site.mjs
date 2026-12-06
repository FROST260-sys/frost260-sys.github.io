import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, join, normalize, resolve, sep } from 'node:path'

const root = resolve(process.cwd(), process.env.SITE_DIR || 'site')
const downloads = resolve(process.cwd(), 'releases', 'downloads')
const port = Number(process.env.SITE_PORT || 8090)

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
  '.zip': 'application/zip',
  '.apk': 'application/vnd.android.package-archive',
  '.dmg': 'application/x-apple-diskimage',
  '.AppImage': 'application/octet-stream'
}

function inside(parent, target) {
  return target === parent || target.startsWith(parent + sep)
}

createServer((request, response) => {
  const url = new URL(request.url || '/', 'http://localhost')
  let pathname = decodeURIComponent(url.pathname)
  if (pathname === '/') pathname = '/index.html'
  if (pathname === '/downloads' || pathname === '/downloads/') pathname = '/downloads.html'

  const isDownload = pathname.startsWith('/downloads/')
  const base = isDownload ? downloads : root
  const relative = isDownload ? pathname.slice('/downloads/'.length) : pathname.slice(1)
  let file = normalize(join(base, relative))
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')

  if (!inside(base, file) || !existsSync(file) || !statSync(file).isFile()) {
    response.writeHead(404, { 'content-type': 'text/html; charset=utf-8' })
    response.end('<h1>404</h1><p><a href="/">Back to the site</a></p>')
    return
  }

  response.writeHead(200, {
    'content-type': types[extname(file)] || 'application/octet-stream',
    'cache-control': isDownload ? 'public, max-age=3600' : 'no-cache'
  })
  createReadStream(file).pipe(response)
}).listen(port, () => {
  console.log('Site preview: http://localhost:' + port)
  console.log('Downloads map to releases/downloads so the cards resolve locally.')
})
