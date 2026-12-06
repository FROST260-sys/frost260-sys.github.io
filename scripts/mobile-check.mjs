import { chromium } from 'playwright'
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
const report = []
async function check(name) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  const widest = await page.evaluate(() => {
    let worst = null
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect()
      if (r.right > document.documentElement.clientWidth + 1) {
        if (!worst || r.right > worst.right) worst = { right: Math.round(r.right), cls: String(el.className).slice(0, 60) }
      }
    }
    return worst
  })
  report.push({ name, overflow, widest })
}
await page.goto('http://127.0.0.1:8124/', { waitUntil: 'networkidle' })
await check('landing')
await page.getByRole('button', { name: /score my job/i }).first().click()
await page.waitForTimeout(300)
await check('wizard')
await page.getByPlaceholder(/search your role/i).fill('marketing')
await page.waitForTimeout(200)
await page.locator('.role-option').first().click()
await page.waitForTimeout(400)
await check('tasks')
await page.getByRole('button', { name: /review my score/i }).click()
await page.waitForTimeout(300)
await check('review')
await page.getByRole('button', { name: /get my score/i }).click()
await page.waitForTimeout(600)
await check('score')
await page.getByRole('button', { name: /see 3 adjacent moves/i }).click()
await page.waitForTimeout(400)
await check('roles')
await page.getByRole('button', { name: /build the plan/i }).first().click()
await page.waitForTimeout(500)
await check('plan')
await page.locator('.mobile-nav').getByRole('button', { name: /^Trail$/ }).click()
await page.waitForTimeout(400)
await check('tracker')
await page.locator('.mobile-nav').getByRole('button', { name: /^Prep$/ }).click()
await page.waitForTimeout(400)
await check('interview')
await page.evaluate(() => { location.hash = 'downloads' })
await page.waitForTimeout(500)
await check('downloads')
console.log(JSON.stringify(report, null, 2))
await browser.close()
