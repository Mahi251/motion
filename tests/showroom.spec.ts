import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import type { Page } from '@playwright/test'

async function openShowroom(page: Page) {
  await page.goto('/')
  await page.getByRole('link', { name: 'Enter showroom' }).click()
  await expect(page.locator('.showroom-stage')).toHaveAttribute('data-status', 'ready', { timeout: 35_000 })
  return page.locator('.viewer canvas')
}

test('the cinematic entry defers the live model', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  const vehicleRequests: string[] = []
  page.on('request', (request) => {
    if (request.url().endsWith('.glb')) vehicleRequests.push(request.url())
  })
  await page.goto('/', { waitUntil: 'networkidle' })
  await expect(page.getByRole('heading', { name: 'BUILT FOR MOTION.' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Experience' })).toHaveAttribute('aria-current', 'location')
  await expect(page.locator('.scene-root')).toHaveCount(0)
  expect(vehicleRequests).toHaveLength(0)
  await page.getByRole('button', { name: 'Sound' }).click()
  await expect(page.getByRole('button', { name: 'Sound' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Sound' }).click()
  await expect(page.getByRole('button', { name: 'Sound' })).toHaveAttribute('aria-pressed', 'false')
})

test('real controls change the rendered showroom and photo mode downloads a PNG', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  const canvas = await openShowroom(page)
  const original = await canvas.screenshot()

  const paint = page.getByRole('button', { name: 'Burnt orange' })
  await paint.click()
  await expect(paint).toHaveAttribute('aria-pressed', 'true')
  expect((await canvas.screenshot()).equals(original)).toBe(false)

  await page.getByRole('button', { name: 'Lights' }).click()
  await expect(page.getByRole('button', { name: 'Lights' })).toHaveAttribute('aria-pressed', 'false')
  await page.getByRole('button', { name: 'Dusk', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Dusk', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(canvas).toHaveAttribute('data-environment', 'dusk')
  await page.getByRole('button', { name: 'Rear', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Rear', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('combobox', { name: 'Graphics quality' }).selectOption('low')
  await expect(page.getByRole('combobox', { name: 'Graphics quality' })).toHaveValue('low')

  const cameraBeforeOrbit = await canvas.screenshot()
  const bounds = await canvas.boundingBox()
  if (!bounds) throw new Error('No browser canvas bounds')
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
  await page.mouse.down()
  await page.mouse.move(bounds.x + bounds.width / 2 + 120, bounds.y + bounds.height / 2, { steps: 8 })
  await page.mouse.up()
  expect((await canvas.screenshot()).equals(cameraBeforeOrbit)).toBe(false)
  await page.getByRole('button', { name: 'Reset camera' }).click()
  await expect(page.getByRole('button', { name: 'Front', exact: true })).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('button', { name: 'Open photo mode' }).click()
  await expect(page.getByRole('button', { name: 'Exit photo mode' })).toBeFocused()
  const transfer = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download photo' }).click()
  const download = await transfer
  expect(download.suggestedFilename()).toBe('motion-showroom.png')
  const png = await readFile(await download.path())
  expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
  const photoViewport = await canvas.boundingBox()
  if (!photoViewport) throw new Error('No photo viewport bounds')
  expect(png.readUInt32BE(16)).toBe(Math.floor(photoViewport.width))
  expect(png.readUInt32BE(20)).toBe(Math.floor(photoViewport.height))
  expect(png.length).toBeGreaterThan(20_000)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Open photo mode' })).toBeFocused()
  expect(errors).toEqual([])
})

test('a phone layout keeps the renderer and finishes available', async ({ browser }) => {
  const page = await browser.newPage({
    baseURL: 'http://127.0.0.1:4173', viewport: { width: 390, height: 844 },
    isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: 'reduce',
  })
  try {
    const canvas = await openShowroom(page)
    await expect(canvas).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Make it yours.' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Glacier blue' })).toBeEnabled()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
    await page.setViewportSize({ width: 320, height: 720 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  } finally {
    await page.close()
  }
})

test('a device without WebGL can still reach the editorial sections', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, name: string, ...args: unknown[]) {
        if (name.startsWith('webgl')) return null
        return Reflect.apply(getContext, this, [name, ...args])
      },
    })
  })
  await page.goto('/')
  await page.getByRole('link', { name: 'Enter showroom' }).click()
  await expect(page.getByRole('status')).toHaveText('Live 3D is unavailable on this device.')
  await expect(page.getByRole('button', { name: 'Graphite' })).toBeDisabled()
  await expect(page.getByRole('heading', { name: 'FORM IN MOTION.' })).toBeVisible()
})
