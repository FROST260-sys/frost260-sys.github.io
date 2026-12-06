import { chromium } from 'playwright'

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1360, height: 900 } })
const errors = []
page.on('pageerror', (error) => errors.push(String(error)))
page.on('console', (message) => { if (message.type() === 'error') errors.push('console: ' + message.text()) })

await page.goto('https://frost260-sys.github.io/', { waitUntil: 'networkidle' })
const title = await page.title()
const look = await page.locator('h1').first().innerText()

await page.goto('https://frost260-sys.github.io/downloads.html', { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
const cards = await page.locator('.dl-card').count()
const ready = await page.locator('.dl-card.ready').count()
const dlHref = await page.locator('.dl-card.ready a[download]').first().getAttribute('href')

await page.goto('https://frost260-sys.github.io/app/', { waitUntil: 'networkidle' })
await page.getByRole('button', { name: /score my job/i }).first().click()
await page.waitForTimeout(400)
await page.getByPlaceholder(/search your role/i).fill('data analyst')
await page.waitForTimeout(250)
await page.locator('.role-option').first().click()
await page.waitForTimeout(300)
await page.getByRole('button', { name: /review my score/i }).click()
await page.waitForTimeout(200)
await page.getByRole('button', { name: /get my score/i }).click()
await page.waitForTimeout(500)
const score = await page.locator('.score-dial-center strong').first().innerText()
const planButton = await page.getByRole('button', { name: /see 3 adjacent moves/i }).count()

await page.setViewportSize({ width: 390, height: 844 })
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

console.log(JSON.stringify({ title, look, cards, ready, dlHref, score, planButton, overflow, errors }, null, 2))
await browser.close()
