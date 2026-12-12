import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const frame = (page: Page) => page.locator('canvas[data-frame]')
const scroll = (page: Page) => page.locator('.scroll-viewport')
const offset = (page: Page) => scroll(page).evaluate(node => node.scrollTop)

async function enter(page: Page) {
  await page.goto('/')
  await expect(frame(page)).toHaveAttribute('data-scene', 'car', { timeout: 30_000 })
}

async function move(page: Page, amount: number) {
  await scroll(page).evaluate((node, top) => { node.scrollTop = top }, amount)
  await expect(frame(page)).toHaveAttribute('data-frame', (amount / 5200).toFixed(6))
}

test('both tracks play forward and backward with independently restored offsets and one canvas', async ({ page }) => {
  await enter(page)
  const original = await frame(page).elementHandle()
  await page.mouse.move(960, 700)
  await page.mouse.wheel(0, 520)
  await expect.poll(() => offset(page)).toBeGreaterThan(0)
  await move(page, 1456)
  await expect(page.getByRole('heading', { name: 'Exploded view' })).toBeVisible()
  await move(page, 5200)
  await expect(page.getByRole('heading', { name: 'Inside the cockpit' })).toBeVisible()
  await move(page, 1456)
  await expect(page.getByRole('heading', { name: 'Exploded view' })).toBeVisible()
  await page.getByRole('tab', { name: 'Architecture' }).click()
  await expect(frame(page)).toHaveAttribute('data-scene', 'house')
  expect(await offset(page)).toBe(0)
  await page.mouse.click(692, 566)
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Glazing & mullions' })).toBeVisible()
  await page.keyboard.press('Escape')
  await move(page, 3848)
  await expect(page.getByRole('heading', { name: 'Ground floor' })).toBeVisible()
  await move(page, 5200)
  await expect(page.getByRole('heading', { name: 'Upper rooms' })).toBeVisible()
  await move(page, 2236)
  await expect(page.getByRole('heading', { name: 'Envelope' })).toBeVisible()
  await page.getByRole('tab', { name: 'Automotive' }).click()
  await expect(frame(page)).toHaveAttribute('data-scene', 'car')
  await expect(frame(page)).toHaveAttribute('data-frame', '0.280000')
  expect(await offset(page)).toBe(1456)
  await page.getByRole('tab', { name: 'Automotive' }).press('ArrowRight')
  await expect(frame(page)).toHaveAttribute('data-scene', 'house')
  await expect(frame(page)).toHaveAttribute('data-frame', '0.430000')
  expect(await offset(page)).toBe(2236)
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
  await move(page, 3813)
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
  await expect(frame(page)).toHaveAttribute('data-frame', (frozen / 5200).toFixed(6))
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
    await move(page, 5200)
    await expect(page.getByRole('heading', { name: 'Inside the cockpit' })).toBeVisible()
    await move(page, 1040)
    await page.getByRole('tab', { name: 'Architecture' }).tap()
    await expect(frame(page)).toHaveAttribute('data-scene', 'house')
    expect(await offset(page)).toBe(0)
    await page.getByRole('button', { name: 'Inspect objects' }).tap()
    const popup = page.getByRole('dialog')
    await expect(popup.getByRole('heading', { name: 'Glazing & mullions' })).toBeVisible()
    await popup.getByRole('button', { name: 'Resume experience' }).tap()
    await move(page, 4680)
    await expect(page.getByRole('heading', { name: 'Stair & study' })).toBeVisible()
    await move(page, 5200)
    await expect(page.getByRole('heading', { name: 'Upper rooms' })).toBeVisible()
    await move(page, 4680)
    await page.setViewportSize({ width: 320, height: 700 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    expect(await offset(page)).toBe(4680)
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
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Drive module' })).toBeVisible()
})
