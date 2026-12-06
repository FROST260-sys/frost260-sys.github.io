import { chromium } from 'playwright'

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1360, height: 900 } })
const errors = []
page.on('pageerror', (error) => errors.push(String(error)))
page.on('console', (message) => { if (message.type() === 'error') errors.push('console: ' + message.text()) })

await page.goto('http://127.0.0.1:8092/', { waitUntil: 'networkidle' })
const title = await page.title()
const hero = await page.locator('h1').first().innerText()
const appHref = await page.locator('[data-app-link]').first().getAttribute('href')
await page.screenshot({ path: 'smoke-site.png', fullPage: false })

await page.goto('http://127.0.0.1:8092/downloads.html', { waitUntil: 'networkidle' })
await page.waitForTimeout(500)
const cards = await page.locator('.dl-card').count()
const ready = await page.locator('.dl-card.ready').count()
const dlHref = await page.locator('.dl-card.ready a[download]').first().getAttribute('href')
const dlText = await page.locator('.dl-card.ready a[download]').first().innerText()

await page.goto('http://127.0.0.1:8092/app/', { waitUntil: 'networkidle' })
const appTitle = await page.title()
const appHero = await page.locator('h1').first().innerText()
await page.getByRole('button', { name: /score my job/i }).first().click()
await page.waitForTimeout(300)
await page.getByPlaceholder(/search your role/i).fill('marketing')
await page.waitForTimeout(200)
await page.locator('.role-option').first().click()
await page.waitForTimeout(300)
await page.getByRole('button', { name: /review my score/i }).click()
await page.waitForTimeout(200)
await page.getByRole('button', { name: /get my score/i }).click()
await page.waitForTimeout(400)
const score = await page.locator('.score-dial-center strong').first().innerText()

await page.goto('http://127.0.0.1:8092/app/#/downloads', { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
const appDownloadReady = await page.locator('.download-card.ready').count()
const appDownloadHref = await page.locator('.download-card.ready a[download]').first().getAttribute('href')

await page.setViewportSize({ width: 390, height: 844 })
await page.goto('http://127.0.0.1:8092/', { waitUntil: 'networkidle' })
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
await page.screenshot({ path: 'smoke-site-mobile.png', fullPage: false })

console.log(JSON.stringify({ title, hero, appHref, cards, ready, dlHref, dlText, appTitle, appHero, score, appDownloadReady, appDownloadHref, overflow, errors }, null, 2))
await browser.close()
