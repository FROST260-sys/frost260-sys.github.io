import { chromium } from 'playwright'
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
await page.goto('http://127.0.0.1:8127/', { waitUntil: 'networkidle' })
const info = await page.evaluate(() => {
  const width = window.innerWidth
  const nodes = [...document.querySelectorAll('*')].map((node) => {
    const rect = node.getBoundingClientRect()
    return { tag: node.tagName, cls: node.className && String(node.className).slice(0, 60), left: Math.round(rect.left), right: Math.round(rect.right), width: Math.round(rect.width) }
  }).filter((item) => item.right > width + 1 || item.left < -1).slice(0, 12)
  return { width, scrollWidth: document.documentElement.scrollWidth, nodes }
})
console.log(JSON.stringify(info, null, 2))
await browser.close()
