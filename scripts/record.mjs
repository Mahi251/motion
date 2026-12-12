import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'

const baseURL = process.env.MOTION_URL ?? 'http://127.0.0.1:5173'
const browser = await chromium.launch({ executablePath: process.env.MOTION_CHROMIUM })
const folder = 'artifacts/phase-3'
const resolution = { width: 1280, height: 800 }
const travel = 26000
await mkdir(folder, { recursive: true })

async function play(page, target, duration) {
  await page.locator('.scroll-viewport').evaluate((viewport, { target, duration }) => {
    const start = viewport.scrollTop
    const startTime = performance.now()
    return new Promise(resolve => {
      function tick(time) {
        const progress = Math.min(1, (time - startTime) / duration)
        viewport.scrollTop = Math.round(start + (target - start) * progress)
        if (progress === 1) resolve()
        else requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
  }, { target, duration })
  await page.waitForFunction(progress => document.querySelector('canvas')?.dataset.frame === progress, (target / travel).toFixed(6))
}

async function record(id, label, popupAt) {
  const context = await browser.newContext({
    viewport: resolution, baseURL, reducedMotion: 'no-preference',
    recordVideo: { dir: 'test-results/recordings', size: resolution },
  })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  const video = page.video()
  try {
    await page.goto('./')
    await page.evaluate(() => document.fonts.ready)
    if (id === 'house') await page.getByRole('tab', { name: label }).click()
    await page.locator('canvas[data-scene="' + id + '"]').waitFor({ timeout: 30_000 })
    await page.waitForTimeout(1300)
    await play(page, popupAt, 3300)

    const pin = page.locator('.object-pin[data-visible="true"]')
    if (await pin.isVisible()) await pin.click()
    else await page.getByRole('button', { name: 'Inspect objects' }).click()
    const popup = page.getByRole('dialog')
    await popup.waitFor()
    const selection = id === 'house' ? 'bedroom' : 'powertrain'
    await popup.getByLabel('Inspect another object').selectOption(selection)
    await page.locator('canvas[data-selection="' + selection + '"][data-settled=true]').waitFor()
    await popup.getByRole('button', { name: 'Rotate preview right' }).click()
    await page.mouse.move(420, 470)
    await page.mouse.wheel(0, -125)
    await page.waitForTimeout(2300)
    const frozen = await page.locator('.scroll-viewport').evaluate(view => view.scrollTop)
    if (frozen !== popupAt) throw new Error(label + ' inspection changed the scroll offset')
    await popup.getByRole('button', { name: 'Resume experience' }).click()
    await page.waitForTimeout(650)
    const resumed = await page.locator('.scroll-viewport').evaluate(view => view.scrollTop)
    if (resumed !== popupAt) throw new Error(label + ' resumed at another offset')

    await play(page, travel, 25_500)
    await page.waitForTimeout(1650)
    await play(page, 0, 19_500)
    await page.waitForTimeout(1500)
    if (errors.length) throw new Error(errors.join('\n'))
  } finally {
    await context.close()
  }
  const destination = folder + '/' + label.toLowerCase() + '-walkthrough.webm'
  await video.saveAs(destination)
  console.log('Saved ' + destination)
}

try {
  const selected = process.argv[2]
  if (selected && !['automotive', 'architecture'].includes(selected)) throw new Error('Choose automotive or architecture')
  if (!selected || selected === 'automotive') await record('car', 'Automotive', 2080)
  if (!selected || selected === 'architecture') await record('house', 'Architecture', 2080)
} finally {
  await browser.close()
}
