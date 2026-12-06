import { chromium } from 'playwright'

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1360, height: 900 } })
const errors = []
page.on('pageerror', (error) => errors.push(String(error)))
page.on('console', (message) => { if (message.type() === 'error') errors.push('console: ' + message.text()) })

await page.goto('http://127.0.0.1:8124/', { waitUntil: 'networkidle' })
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

// Downloads page: manifest-driven cards.
await page.goto('http://127.0.0.1:8124/#/downloads', { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
const downloadCards = await page.locator('.download-card').count()
const readyCards = await page.locator('.download-card.ready').count()
const windowsHref = await page.locator('.download-card.ready a[download]').first().getAttribute('href')

// Interview prep: generated questions for the selected target.
await page.goto('http://127.0.0.1:8124/#/interview', { waitUntil: 'networkidle' })
await page.waitForTimeout(500)
const questionCount = await page.locator('.question-card').count()
const storyBeats = await page.locator('.story-beats li').count()
await page.locator('.question-card summary').first().click()
const scaffoldOpen = await page.locator('.question-card[open] .q-scaffold li').count()

// Tracker readiness panel.
await page.goto('http://127.0.0.1:8124/#/tracker', { waitUntil: 'networkidle' })
await page.waitForTimeout(500)
const readinessScore = await page.locator('.readiness-score strong').innerText()

// Mobile overflow check on the new screens.
await page.setViewportSize({ width: 390, height: 844 })
await page.goto('http://127.0.0.1:8124/#/downloads', { waitUntil: 'networkidle' })
await page.waitForTimeout(400)
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
await page.screenshot({ path: 'smoke-downloads-mobile.png', fullPage: false })

console.log(JSON.stringify({ downloadCards, readyCards, windowsHref, questionCount, storyBeats, scaffoldOpen, readinessScore, overflow, errors }, null, 2))
await browser.close()
