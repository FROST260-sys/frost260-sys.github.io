import { chromium } from 'playwright'
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1360, height: 900 } })
await page.goto('https://frost260-sys.github.io/app/', { waitUntil: 'networkidle' })
const landing = await page.evaluate(() => ({
  adCards: document.querySelectorAll('.ad-card').length,
  liveAds: document.querySelectorAll('.live-ad').length,
  labels: Array.from(document.querySelectorAll('.ad-label')).map((el) => el.textContent).slice(0, 6)
}))
await page.getByRole('button', { name: /score my job/i }).first().click()
await page.waitForTimeout(300)
await page.getByPlaceholder(/search your role/i).fill('marketing')
await page.waitForTimeout(200)
await page.locator('.role-option').first().click()
await page.waitForTimeout(400)
await page.getByRole('button', { name: /review my score/i }).click()
await page.waitForTimeout(300)
await page.getByRole('button', { name: /get my score/i }).click()
await page.waitForTimeout(600)
const score = await page.evaluate(() => ({
  adCards: document.querySelectorAll('.ad-card').length,
  liveAds: document.querySelectorAll('.live-ad').length,
  adText: document.querySelector('.ad-card h3')?.textContent ?? null,
  adScript: Boolean(document.getElementById('adjacent-adsense')),
  checkoutPro: document.querySelector('.pro-price')?.textContent ?? null
}))
await page.screenshot({ path: 'ads-live.png', fullPage: false })
console.log(JSON.stringify({ landing, score }, null, 2))
await browser.close()
