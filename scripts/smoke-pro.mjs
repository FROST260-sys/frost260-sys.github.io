import { chromium } from 'playwright'

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1360, height: 900 } })
const errors = []
page.on('pageerror', (error) => errors.push(String(error)))
page.on('console', (message) => { if (message.type() === 'error') errors.push('console: ' + message.text()) })

await page.goto('http://127.0.0.1:8127/', { waitUntil: 'networkidle' })

// House sponsor card renders when ads are off.
const sponsor = await page.locator('.ad-card').count()

// Pro activation with a real generated code.
await page.getByRole('button', { name: /^Pro$/ }).first().click()
await page.waitForTimeout(300)
await page.getByPlaceholder('ADJ-XXXX-XXXX-XXXX').fill('ADJ-9GXE-YPLT-Q7TP')
await page.getByRole('button', { name: /^Activate$/ }).click()
await page.waitForTimeout(600)
const proLabel = await page.locator('.site-nav .pro-link').first().innerText()
const adAfterPro = await page.locator('.ad-card').count()
const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('adjacent.v1') ?? '{}').pro === true)

// Wrong code must fail closed.
await page.getByRole('button', { name: /Pro ✓/ }).first().click()
await page.waitForTimeout(300)
const activeCopy = await page.locator('[role="dialog"]').innerText()

// Mobile viewport sanity.
await page.setViewportSize({ width: 390, height: 844 })
await page.goto('http://127.0.0.1:8127/', { waitUntil: 'networkidle' })
const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
await page.screenshot({ path: 'smoke-mobile.png', fullPage: false })

console.log(JSON.stringify({ sponsor, proLabel, adAfterPro, stored, activeCopy: activeCopy.slice(0, 90), overflow, errors }, null, 2))
await browser.close()
