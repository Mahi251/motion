// Verify a deployed (or locally served) build: node scripts/verify-site.mjs https://<user>.github.io/motion/
// Fails on any failed request, HTTP error, page error, missing experience or broken inspection restore.
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] ?? process.env.MOTION_URL
if (!url) throw new Error('Pass the site URL, for example https://user.github.io/motion/')
const folder = 'artifacts/deployment'
await mkdir(folder, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.MOTION_CHROMIUM })
const problems = []

async function check(label, contextOptions) {
  const context = await browser.newContext({ reducedMotion: 'reduce', ...contextOptions })
  const page = await context.newPage()
  const requests = []
  page.on('pageerror', error => problems.push(`${label}: page error ${error.message}`))
  page.on('requestfailed', request => problems.push(`${label}: failed ${request.url()} ${request.failure()?.errorText}`))
  page.on('response', response => {
    requests.push(response.url())
    if (response.status() >= 400) problems.push(`${label}: HTTP ${response.status()} ${response.url()}`)
  })
  const start = Date.now()
  await page.goto(url)
  const canvas = page.locator('canvas[data-scene]')
  await page.locator('canvas[data-scene="car"][data-settled="true"]').waitFor({ timeout: 60_000 })
  const firstFrame = Date.now() - start
  const go = async progress => {
    await page.locator('.scroll-viewport').evaluate((view, p) => { view.scrollTop = Math.round((view.scrollHeight - view.clientHeight) * p) }, progress)
    await page.locator('canvas[data-settled="true"]').waitFor()
  }
  await page.screenshot({ path: `${folder}/${label}-automotive.png` })
  await go(1)
  if (await canvas.getAttribute('data-frame') !== '1.000000') problems.push(`${label}: automotive did not reach the cockpit`)
  await page.screenshot({ path: `${folder}/${label}-cockpit.png` })
  await page.getByRole('tab', { name: 'Architecture' }).click()
  await page.locator('canvas[data-scene="house"][data-settled="true"]').waitFor({ timeout: 60_000 })
  const exterior = await canvas.getAttribute('data-camera')
  await page.getByRole('button', { name: 'Inspect objects' }).click()
  await page.getByLabel('Inspect another object').selectOption('bedroom')
  await page.locator('canvas[data-selection="bedroom"][data-settled="true"]').waitFor()
  await page.screenshot({ path: `${folder}/${label}-bedroom-from-outside.png` })
  await page.getByRole('button', { name: 'Resume experience' }).click()
  await page.locator('canvas[data-selection=""][data-settled="true"]').waitFor()
  if (await canvas.getAttribute('data-camera') !== exterior) problems.push(`${label}: inspection did not restore the exterior camera`)
  await go(1)
  await page.screenshot({ path: `${folder}/${label}-upper-rooms.png` })
  const models = requests.filter(item => /\.(glb|webp|hdr|wasm)(\?|$)/.test(item)).length
  console.log(JSON.stringify({ label, url, firstFrameMs: firstFrame, assetRequests: models, tier: await canvas.getAttribute('data-tier') }))
  await context.close()
}

try {
  await check('desktop', { viewport: { width: 1440, height: 900 } })
  await check('phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
} finally {
  await browser.close()
}
if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log('Site verified: both experiences, assets and outside inspection restore.')
