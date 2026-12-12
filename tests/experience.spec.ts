import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const travel = 26_000
const frame = (page: Page) => page.locator('canvas[data-frame]')
const scroll = (page: Page) => page.locator('.scroll-viewport')
const offset = (page: Page) => scroll(page).evaluate(node => node.scrollTop)

async function enter(page: Page) {
  await page.goto('/')
  await expect(frame(page)).toHaveAttribute('data-scene', 'car', { timeout: 30_000 })
  await page.getByLabel('Experience settings').click()
  await page.getByRole('combobox', { name: 'Graphics', exact: true }).selectOption('economy')
  await page.getByLabel('Experience settings').click()
}

async function move(page: Page, amount: number) {
  await scroll(page).evaluate((node, top) => { node.scrollTop = top }, amount)
  await expect(frame(page)).toHaveAttribute('data-frame', (amount / travel).toFixed(6))
}

test('both tracks play forward and backward with independently restored offsets and one canvas', async ({ page }) => {
  await enter(page)
  const original = await frame(page).elementHandle()
  await page.mouse.move(960, 700)
  await page.mouse.wheel(0, 520)
  await expect.poll(() => offset(page)).toBeGreaterThan(0)
  await move(page, 7280)
  await expect(page.getByRole('heading', { name: 'Exploded view' })).toBeVisible()
  await move(page, travel)
  await expect(page.getByRole('heading', { name: 'Inside the cockpit' })).toBeVisible()
  await move(page, 7280)
  await expect(page.getByRole('heading', { name: 'Exploded view' })).toBeVisible()
  await page.getByRole('tab', { name: 'Architecture' }).click()
  await expect(frame(page)).toHaveAttribute('data-scene', 'house')
  expect(await offset(page)).toBe(0)
  await page.mouse.click(692, 566)
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Glazing & mullions' })).toBeVisible()
  await page.keyboard.press('Escape')
  await move(page, 19240)
  await expect(page.getByRole('heading', { name: 'Ground floor' })).toBeVisible()
  await move(page, travel)
  await expect(page.getByRole('heading', { name: 'Upper rooms' })).toBeVisible()
  await move(page, 11180)
  await expect(page.getByRole('heading', { name: 'Envelope' })).toBeVisible()
  await page.getByRole('tab', { name: 'Automotive' }).click()
  await expect(frame(page)).toHaveAttribute('data-scene', 'car')
  await expect(frame(page)).toHaveAttribute('data-frame', '0.280000')
  expect(await offset(page)).toBe(7280)
  await page.getByRole('tab', { name: 'Automotive' }).press('ArrowRight')
  await expect(frame(page)).toHaveAttribute('data-scene', 'house')
  await expect(frame(page)).toHaveAttribute('data-frame', '0.430000')
  expect(await offset(page)).toBe(11180)
  expect(await frame(page).evaluate((node, saved) => node === saved, original)).toBe(true)
})

test('a real vehicle mesh opens a modal that freezes exact scroll, camera and focus', async ({ page }) => {
  await enter(page)
  await page.mouse.click(770, 521)
  const popup = page.getByRole('dialog')
  await expect(popup.getByRole('heading', { name: 'Front bodywork' })).toBeVisible()
  await expect(popup.getByRole('button', { name: 'Close inspection' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(popup).toBeHidden()
  await move(page, 19065)
  const trigger = page.getByRole('button', { name: 'Inspect objects' })
  await trigger.click()
  const frozen = await offset(page)
  await expect(popup.getByRole('heading', { name: 'Driver’s door' })).toBeVisible()
  await page.mouse.move(480, 400)
  await page.mouse.wheel(0, 1400)
  await page.keyboard.press('PageDown')
  await scroll(page).evaluate(node => { node.scrollTop = 130 })
  await expect.poll(() => offset(page)).toBe(frozen)
  await page.setViewportSize({ width: 1280, height: 800 })
  await popup.getByLabel('Inspect another object').selectOption('wheel-1-1')
  await expect(popup.getByRole('heading', { name: 'Front right wheel' })).toBeVisible()
  await expect(frame(page)).toHaveAttribute('data-frame', (frozen / travel).toFixed(6))
  await popup.getByRole('button', { name: 'Resume experience' }).click()
  await expect(popup).toBeHidden()
  await expect(trigger).toBeFocused()
  expect(await offset(page)).toBe(frozen)
  await page.keyboard.press('End')
  await expect(frame(page)).toHaveAttribute('data-frame', '1.000000')
})

test('a phone can swipe, switch scenes and inspect the house', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL, isMobile: true, hasTouch: true, deviceScaleFactor: 1, viewport: { width: 390, height: 844 },
  })
  try {
    const page = await context.newPage()
    await enter(page)
    const input = await context.newCDPSession(page)
    await input.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 174, y: 724 }] })
    for (const y of [686, 640, 583, 522]) {
      await input.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 174, y }] })
    }
    await input.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect.poll(() => offset(page)).toBeGreaterThan(110)
    await move(page, travel)
    await expect(page.getByRole('heading', { name: 'Inside the cockpit' })).toBeVisible()
    await move(page, 5200)
    await page.getByRole('tab', { name: 'Architecture' }).tap()
    await expect(frame(page)).toHaveAttribute('data-scene', 'house')
    expect(await offset(page)).toBe(0)
    await page.getByRole('button', { name: 'Inspect objects' }).tap()
    const popup = page.getByRole('dialog')
    await expect(popup.getByRole('heading', { name: 'Glazing & mullions' })).toBeVisible()
    await popup.getByRole('button', { name: 'Resume experience' }).tap()
    await move(page, 23400)
    await expect(page.getByRole('heading', { name: 'Stair & study' })).toBeVisible()
    await move(page, travel)
    await expect(page.getByRole('heading', { name: 'Upper rooms' })).toBeVisible()
    await move(page, 23400)
    await page.setViewportSize({ width: 320, height: 700 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    expect(await offset(page)).toBe(23400)
  } finally {
    await context.close()
  }
})

test('chapter controls and object notes remain reachable without WebGL2', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, name: string, ...args: unknown[]) {
        return name.startsWith('webgl') ? null : Reflect.apply(getContext, this, [name, ...args])
      },
    })
  })
  await page.goto('/')
  await expect(page.getByRole('status')).toContainText('WebGL2 is unavailable')
  await page.getByRole('button', { name: 'Chapter 3, Chassis & drive' }).click()
  await expect(page.getByRole('heading', { name: 'Chassis & drive' })).toBeVisible()
  await page.getByRole('button', { name: 'Inspect objects' }).click()
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Engine' })).toBeVisible()
})

test('outside inspection frames every available part and restores the exact exterior shot', async ({ page }) => {
  test.setTimeout(100_000)
  await enter(page)
  for (const mode of ['Automotive', 'Architecture'] as const) {
    await page.getByRole('tab', { name: mode }).click()
    await expect(frame(page)).toHaveAttribute('data-scene', mode === 'Automotive' ? 'car' : 'house')
    const exterior = await frame(page).getAttribute('data-camera')
    const visible = await frame(page).getAttribute('data-visible-parts')
    await page.getByRole('button', { name: 'Inspect objects' }).click()
    const popup = page.getByRole('dialog')
    const picker = popup.getByLabel('Inspect another object')
    const ids = await picker.locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value))
    expect(ids).toContain(mode === 'Automotive' ? 'transmission' : 'bathroom')
    for (const id of ids) {
      await picker.selectOption(id)
      await expect(frame(page)).toHaveAttribute('data-selection', id)
      await expect(frame(page)).toHaveAttribute('data-visible-parts', new RegExp('(^|,)' + id + '(,|$)'))
      await expect(frame(page)).not.toHaveAttribute('data-camera', exterior!)
      await expect(frame(page)).toHaveAttribute('data-frame', '0.000000')
    }
    await picker.selectOption(mode === 'Automotive' ? 'powertrain' : 'bedroom')
    await expect(frame(page)).toHaveAttribute('data-selection', mode === 'Automotive' ? 'powertrain' : 'bedroom')
    await expect(frame(page)).not.toHaveAttribute('data-visible-parts', /front-body|roof/)
    const inspectionCamera = await frame(page).getAttribute('data-camera')
    await popup.getByRole('button', { name: 'Rotate preview right' }).click()
    await expect(frame(page)).not.toHaveAttribute('data-camera', inspectionCamera!)
    await popup.getByRole('button', { name: 'Zoom in' }).click()
    await popup.getByRole('button', { name: 'Resume experience' }).click()
    await expect(frame(page)).toHaveAttribute('data-camera', exterior!)
    await expect(frame(page)).toHaveAttribute('data-visible-parts', visible!)
    expect(await offset(page)).toBe(0)
  }
})

test('scroll sensitivity preserves progress and damped input converges in both directions', async ({ page }) => {
  await enter(page)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await move(page, 9100)
  await page.getByLabel('Experience settings').click()
  await page.getByRole('combobox', { name: 'Scroll sensitivity' }).selectOption('fine')
  await expect.poll(() => offset(page)).toBe(13650)
  await expect(frame(page)).toHaveAttribute('data-frame', '0.350000')
  await page.getByRole('combobox', { name: 'Scroll sensitivity' }).selectOption('brisk')
  await expect.poll(() => offset(page)).toBe(5460)
  await page.getByLabel('Experience settings').click()
  await scroll(page).evaluate(node => { node.scrollTop = 15600 })
  await expect(frame(page)).toHaveAttribute('data-frame', '1.000000')
  await scroll(page).evaluate(node => { node.scrollTop = 3120 })
  await expect(frame(page)).toHaveAttribute('data-frame', '0.200000')
  await expect(frame(page)).toHaveAttribute('data-settled', 'true')
})
