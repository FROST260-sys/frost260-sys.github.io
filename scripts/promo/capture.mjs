import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { mkdir, rm, writeFile } from 'node:fs/promises'

const OUT = fileURLToPath(new URL('./frames/', import.meta.url))
await rm(OUT, { recursive: true, force: true })
await mkdir(OUT, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome' })
const context = await browser.newContext({
  viewport: { width: 540, height: 960 },
  deviceScaleFactor: 2,
  reducedMotion: 'no-preference'
})
const page = await context.newPage()
page.on('console', (m) => { if (m.type() === 'error') console.log('console error:', m.text()) })

const cdp = await context.newCDPSession(page)
let frame = 0
let writing = Promise.resolve()
cdp.on('Page.screencastFrame', async ({ data, sessionId }) => {
  const index = String(++frame).padStart(5, '0')
  writing = writing.then(() => writeFile(OUT + 'frame-' + index + '.jpg', Buffer.from(data, 'base64')))
  try { await cdp.send('Page.screencastFrameAck', { sessionId }) } catch {}
})

const pause = (ms) => page.waitForTimeout(ms)
async function smoothWheel(distance, steps = 16, stepMs = 26) {
  const chunk = distance / steps
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, chunk)
    await page.waitForTimeout(stepMs)
  }
}

await page.goto('http://127.0.0.1:8124/', { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
await pause(600)
await page.addStyleTag({ content: '@keyframes __tick { from { opacity: 0 } to { opacity: 0.02 } } #__tick { position: fixed; left: 0; bottom: 0; width: 1px; height: 1px; background: #000; opacity: 0; animation: __tick 16ms linear infinite; pointer-events: none; z-index: 99999; }' })
await page.evaluate(() => { const el = document.createElement('div'); el.id = '__tick'; document.body.append(el) })
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 94, maxWidth: 1080, maxHeight: 1920, everyNthFrame: 1 })
await pause(500)

// Landing: hero, then a short scroll to the sample card
await smoothWheel(170, 10, 30)
await pause(600)

// Wizard
await page.evaluate(() => { location.hash = 'wizard' })
await pause(700)
await page.locator('.role-option').first().click()
await pause(700)
const groups = page.locator('.task-controls .segmented')
const count = await groups.count()
for (let i = 0; i < count; i++) {
  const label = i % 3 === 0 ? 'Mostly AI' : i % 3 === 1 ? 'Mixed' : 'Mostly AI'
  await groups.nth(i).locator('button').filter({ hasText: label }).first().click()
  await pause(140)
}
await pause(400)
await page.getByRole('button', { name: /review my score/i }).click()
await pause(800)
await smoothWheel(220, 8, 30)
await pause(500)
await page.getByRole('button', { name: /get my score/i }).click()
await pause(1200)

// Score: dial then exposed work
await smoothWheel(240, 10, 32)
await pause(900)
await smoothWheel(420, 16, 30)
await pause(900)

// Plan
await page.evaluate(() => { location.hash = 'plan' })
await pause(1100)
await smoothWheel(520, 18, 30)
await pause(900)

// Adjacent roles
await page.evaluate(() => { location.hash = 'roles' })
await pause(900)
await smoothWheel(420, 14, 30)

await pause(400)
await cdp.send('Page.stopScreencast')
await pause(300)
await writing
console.log('frames:', frame)
await context.close()
await browser.close()
