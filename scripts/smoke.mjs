import { chromium } from 'playwright'

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1360, height: 900 } })
const errors = []
page.on('pageerror', (error) => errors.push(String(error)))
page.on('console', (message) => { if (message.type() === 'error') errors.push('console: ' + message.text()) })

await page.goto('http://127.0.0.1:8124/', { waitUntil: 'networkidle' })
const title = await page.title()
const hero = await page.locator('h1').first().innerText()
await page.screenshot({ path: 'smoke-landing.png', fullPage: false })

await page.getByRole('button', { name: /score my job/i }).first().click()
await page.waitForTimeout(400)
const wizardHeading = await page.locator('h1').first().innerText()

await page.getByPlaceholder(/search your role/i).fill('marketing')
await page.waitForTimeout(200)
await page.locator('.role-option').first().click()
await page.waitForTimeout(400)
const taskHeading = await page.locator('h1').first().innerText()

const segmented = page.locator('.segmented').first()
await segmented.getByRole('button', { name: 'Mostly AI' }).click()
await page.waitForTimeout(150)
await page.getByRole('button', { name: /review my score/i }).click()
await page.waitForTimeout(300)
await page.getByRole('button', { name: /get my score/i }).click()
await page.waitForTimeout(500)
const scoreHeading = await page.locator('h1').first().innerText()
const scoreValue = await page.locator('.score-dial-center strong').first().innerText()
await page.screenshot({ path: 'smoke-score.png', fullPage: false })

await page.getByRole('button', { name: /see 3 adjacent moves/i }).click()
await page.waitForTimeout(400)
const rolesHeading = await page.locator('h1').first().innerText()
const roleCount = await page.locator('.adjacent-card').count()
await page.screenshot({ path: 'smoke-roles.png', fullPage: false })

await page.getByRole('button', { name: /build the plan/i }).first().click()
await page.waitForTimeout(400)
const planHeading = await page.locator('h1').first().innerText()
const weekCount = await page.locator('.week-card').count()
await page.locator('.plan-task').first().click()
await page.waitForTimeout(200)
const doneCount = await page.locator('.plan-task.done').count()
await page.screenshot({ path: 'smoke-plan.png', fullPage: false })

await page.getByRole('button', { name: /^Method$/ }).first().click()
await page.waitForTimeout(300)
const modalOpen = await page.locator('[role="dialog"]').count()
await page.keyboard.press('Escape')
await page.waitForTimeout(200)

console.log(JSON.stringify({ title, hero, wizardHeading, taskHeading, scoreHeading, scoreValue, rolesHeading, roleCount, planHeading, weekCount, doneCount, modalOpen, errors }, null, 2))
await browser.close()
