import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'

const baseURL = process.env.MOTION_URL ?? 'http://127.0.0.1:4173'
const executablePath = process.env.MOTION_CHROMIUM
const browser = await chromium.launch({ executablePath })
const output = 'artifacts'
await mkdir(output, { recursive: true })

async function open(page) {
  await page.goto(baseURL, { waitUntil: 'load' })
  await page.evaluate(async () => {
    await document.fonts.ready
    await document.querySelector('.hero-image').decode()
  })
}

async function enter(page) {
  await page.getByRole('link', { name: 'Enter showroom' }).click()
  const stage = page.locator('.showroom-stage')
  await stage.locator('.signal-live').waitFor({ timeout: 45_000 })
  return stage
}

const desktopProfile = { viewport: { width: 1440, height: 800 } }
const mobileProfile = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }

async function profile(settings) {
  const page = await browser.newPage({ ...settings, reducedMotion: 'no-preference' })
  try {
    await open(page)
    await page.waitForFunction(() => performance.getEntriesByName('first-contentful-paint').length > 0)
    const initial = await page.evaluate(() => ({
      navigationMs: Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),
      firstContentfulPaintMs: Math.round(performance.getEntriesByName('first-contentful-paint')[0].startTime),
      assetBodyBytesBeforeShowroom: performance.getEntriesByType('resource').reduce((sum, entry) => sum + entry.encodedBodySize, 0),
      liveModelRequestedDuringOpening: performance.getEntriesByType('resource').some((entry) => entry.name.endsWith('.glb')),
      openMs: performance.now(),
    }))
    await enter(page)
    return await page.evaluate(async ({ openMs, ...initial }) => {
      const canvas = document.querySelector('.viewer canvas')
      const gl = canvas.getContext('webgl2')
      const debug = gl.getExtension('WEBGL_debug_renderer_info')
      const renderer = debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
      const readyMs = performance.getEntriesByName('motion-showroom-ready').at(-1).startTime
      const count = 90
      const intervals = await new Promise((resolve) => {
        const frames = []
        let previous
        function next(time) {
          if (previous !== undefined) frames.push(time - previous)
          previous = time
          if (frames.length === count) resolve(frames)
          else requestAnimationFrame(next)
        }
        requestAnimationFrame(next)
      })
      const sorted = [...intervals].sort((a, b) => a - b)
      return {
        ...initial, renderer,
        showroomReadyAfterClickMs: Math.max(0, Math.round(readyMs - openMs)),
        canvasPixels: [canvas.width, canvas.height],
        animationCallbacksPerSecond: Math.round(10000 * count / intervals.reduce((sum, time) => sum + time, 0)) / 10,
        frameTimeP95Ms: Math.round(sorted[Math.ceil(count * .95) - 1] * 100) / 100,
      }
    }, initial)
  } finally {
    await page.close()
  }
}

try {
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  await open(desktop)
  await desktop.screenshot({ path: output + '/desktop-opening.png' })
  const stage = await enter(desktop)
  await stage.screenshot({ path: output + '/desktop-showroom.png' })
  const dusk = desktop.waitForResponse((response) => response.url().endsWith('industrial_sunset_02_puresky.hdr'))
  await desktop.getByRole('button', { name: 'Arctic silver' }).click()
  await desktop.getByRole('button', { name: 'Dusk', exact: true }).click()
  await (await dusk).finished()
  await desktop.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  await stage.screenshot({ path: output + '/desktop-customized.png' })
  await desktop.getByRole('button', { name: 'Open photo mode' }).click()
  const transfer = desktop.waitForEvent('download')
  await desktop.getByRole('button', { name: 'Download photo' }).click()
  const download = await transfer
  await download.saveAs(output + '/showroom-photo.png')
  await desktop.close()

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, reducedMotion: 'reduce',
  })
  await open(mobile)
  await mobile.screenshot({ path: output + '/mobile-opening.png' })
  await (await enter(mobile)).screenshot({ path: output + '/mobile-showroom.png' })
  await mobile.close()

  const desktopSamples = []
  for (let i = 0; i < 3; i++) desktopSamples.push(await profile(desktopProfile))
  const results = {
    browserVersion: browser.version(),
    desktop: { ...desktopProfile, samples: desktopSamples },
    emulatedMobile: { ...mobileProfile, samples: [await profile(mobileProfile)] },
  }
  await writeFile(output + '/performance.json', JSON.stringify(results, null, 2) + '\n')
  console.log(JSON.stringify(results, null, 2))
} finally {
  await browser.close()
}
