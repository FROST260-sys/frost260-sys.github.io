import { chromium } from 'playwright'
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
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
const data = await page.evaluate(() => {
  const width = document.documentElement.clientWidth
  const offenders = []
  document.querySelectorAll('*').forEach((el) => {
    const rect = el.getBoundingClientRect()
    if (rect.right > width + 1 && rect.width > 0) {
      offenders.push({ tag: el.tagName, cls: el.className && String(el.className).slice(0, 60), right: Math.round(rect.right), width: Math.round(rect.width) })
    }
  })
  return { width, scrollWidth: document.documentElement.scrollWidth, offenders: offenders.slice(0, 20) }
})
console.log(JSON.stringify(data, null, 2))
await browser.close()
