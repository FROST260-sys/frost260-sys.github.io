import { cp, mkdir, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { spawnSync } from 'node:child_process'

const root = process.cwd()
const site = join(root, 'site')
const app = join(root, 'dist-app')
const out = join(root, 'dist-deploy')
const repo = process.env.DEPLOY_REPO || 'frost260-sys/frost260-sys.github.io'
const publicUrl = process.env.DEPLOY_URL || 'https://frost260-sys.github.io'
const downloadBase = 'https://github.com/' + repo + '/releases/latest/download'

async function copyDir(from, to) {
  await mkdir(to, { recursive: true })
  for (const entry of await readdir(from, { withFileTypes: true })) {
    const fromPath = join(from, entry.name)
    const toPath = join(to, entry.name)
    if (entry.isDirectory()) await copyDir(fromPath, toPath)
    else await cp(fromPath, toPath)
  }
}

const vite = join(root, 'node_modules', 'vite', 'bin', 'vite.js')
const build = spawnSync(process.execPath, [vite, 'build', '--outDir', 'dist-app', '--emptyOutDir'], {
  cwd: root,
  stdio: 'inherit',
  env: {
    ...process.env,
    VITE_APP_TARGET: '1',
    VITE_PUBLIC_URL: publicUrl,
    VITE_RELEASES_URL: '../releases.json',
    VITE_DOWNLOAD_BASE: downloadBase
  }
})
if (build.status !== 0) process.exit(build.status ?? 1)

await rm(out, { recursive: true, force: true })
await copyDir(site, out)
await cp(join(root, 'public', 'ad-slots.json'), join(out, 'ad-slots.json'))
await cp(join(root, 'public', 'partner.json'), join(out, 'partner.json'))
await rm(join(out, 'releases.json'), { force: true })
await cp(join(root, 'public', 'releases.json'), join(out, 'releases.json'))
await copyDir(app, join(out, 'app'))
await writeFile(join(out, '.nojekyll'), '', 'utf8')
await writeFile(join(out, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + publicUrl + '/sitemap.xml\n', 'utf8')

const config = 'window.ADJACENT = {\n' +
  "  appUrl: './app/',\n" +
  "  githubRepo: '" + repo + "',\n" +
  "  downloadBase: '',\n" +
  "  contact: '',\n" +
  "  publicUrl: '" + publicUrl + "'\n" +
  '};\n'
await writeFile(join(out, 'config.js'), config, 'utf8')

const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>' + publicUrl + '/</loc></url>\n  <url><loc>' + publicUrl + '/downloads.html</loc></url>\n</urlset>\n'
await writeFile(join(out, 'sitemap.xml'), sitemap, 'utf8')

let bytes = 0
let count = 0
async function measure(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) await measure(path)
    else { bytes += (await stat(path)).size; count += 1 }
  }
}
await measure(out)
console.log('Deploy folder: ' + relative(root, out) + ' — ' + count + ' files, ' + (bytes / 1048576).toFixed(1) + ' MB')
console.log('Site root: ' + publicUrl + '/')
console.log('App: ' + publicUrl + '/app/')
