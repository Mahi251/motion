import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'

const baseURL = process.env.MOTION_URL ?? 'http://127.0.0.1:5173'
const browser = await chromium.launch({ executablePath: process.env.MOTION_CHROMIUM })
const folder = 'artifacts/phase-3'
await mkdir(folder, { recursive: true })

async function open(context) {
  const page = await context.newPage()
  await page.goto(baseURL)
  await page.locator('canvas[data-scene="car"]').waitFor({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
  return page
}

async function switchHouse(page) {
  await page.getByRole('tab', { name: 'Architecture' }).click()
  await page.locator('canvas[data-scene="house"]').waitFor()
}

async function go(page, progress) {
  await page.locator('.scroll-viewport').evaluate((view, p) => { view.scrollTop = Math.round(26000 * p) }, progress)
  await page.locator('canvas[data-frame="' + progress.toFixed(6) + '"][data-settled=true]').waitFor()
}

async function capture(page, filename) {
  await page.screenshot({ path: folder + '/after-' + filename + '.png' })
}

async function inspect(page, id) {
  await page.getByRole('button', { name: 'Inspect objects' }).click()
  await page.getByLabel('Inspect another object').selectOption(id)
  await page.locator('canvas[data-selection="' + id + '"][data-settled=true]').waitFor()
}

async function close(page) {
  await page.getByRole('button', { name: 'Resume experience' }).click()
  await page.locator('canvas[data-selection=""][data-settled=true]').waitFor()
}

async function measure(page, label) {
  await go(page, .15)
  const result = await page.locator('.scroll-viewport').evaluate(view => {
    const canvas = document.querySelector('.world canvas')
    const gl = canvas.getContext('webgl2')
    const debug = gl.getExtension('WEBGL_debug_renderer_info')
    const gpu = debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    const times = []
    const start = performance.now()
    let previous
    return new Promise(resolve => {
      function next(time) {
        if (previous !== undefined) times.push(time - previous)
        previous = time
        const elapsed = time - start
        view.scrollTop = 26000 * (.15 + Math.min(1, elapsed / 2450) * .42)
        if (elapsed < 2450) requestAnimationFrame(next)
        else {
          const ranked = [...times].sort((a, b) => a - b)
          resolve({
            gpu, tier: canvas.dataset.tier, canvas: [canvas.width, canvas.height], callbackCount: times.length,
            callbacksPerSecond: +(times.length / (times.reduce((a, b) => a + b, 0) / 1000)).toFixed(1),
            p95FrameIntervalMs: +ranked[Math.ceil(ranked.length * .95) - 1].toFixed(1),
          })
        }
      }
      requestAnimationFrame(next)
    })
  })
  return { label, ...result }
}

try {
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
  const page = await open(desktop)
  const faults = []
  page.on('pageerror', error => faults.push(error.message))
  await capture(page, 'automotive-exterior')
  await inspect(page, 'powertrain')
  await capture(page, 'automotive-engine')
  await close(page)
  await go(page, 1)
  await capture(page, 'automotive-cockpit')
  const results = [await measure(page, 'desktop automotive')]
  await switchHouse(page)
  await capture(page, 'architecture-exterior')
  await inspect(page, 'bedroom')
  await capture(page, 'architecture-bedroom-inspection')
  await page.getByLabel('Inspect another object').selectOption('bathroom')
  await page.locator('canvas[data-selection="bathroom"][data-settled=true]').waitFor()
  await capture(page, 'architecture-bathroom-inspection')
  await close(page)
  await go(page, .96)
  await capture(page, 'architecture-upper')
  results.push(await measure(page, 'desktop architecture'))
  await desktop.close()

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true,
    isMobile: true, reducedMotion: 'no-preference' })
  const phone = await open(mobile)
  await capture(phone, 'mobile-automotive')
  results.push(await measure(phone, 'emulated phone automotive'))
  await switchHouse(phone)
  await inspect(phone, 'bedroom')
  await capture(phone, 'mobile-architecture-inspection')
  await close(phone)
  results.push(await measure(phone, 'emulated phone architecture'))
  if (faults.length) throw new Error(faults.join('\n'))
  await writeFile(folder + '/performance.json', JSON.stringify({ chromium: browser.version(), samples: results }, null, 2) + '\n')
  console.log(results)
  await mobile.close()
} finally {
  await browser.close()
}
