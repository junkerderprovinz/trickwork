import { test, expect } from '@playwright/test'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// The package is an ES module, so __dirname does not exist.
const __dirname = path.dirname(fileURLToPath(import.meta.url))

// The badge's name switches between Settings and Back and follows the locale,
// so it is found by its class.
function settingsButton(page: import('@playwright/test').Page) {
  return page.locator('.settings-button')
}

function settingsTab(page: import('@playwright/test').Page, name: string) {
  return page.getByRole('tablist', { name: 'Settings section' }).getByRole('tab', { name, exact: true })
}

test('drop an image, see ASCII output, export as TXT', async ({ page }) => {
  await page.goto('/')

  // The presets import in the hidden Settings view is a file input too.
  const fileInput = page.locator('input[type="file"][accept="image/*"]')
  await fileInput.setInputFiles(path.join(__dirname, 'fixtures', 'small.png'))

  const canvas = page.locator('canvas.preview-canvas')
  await expect(canvas).toBeVisible()
  await expect
    .poll(async () => {
      const box = await canvas.boundingBox()
      return box ? box.width > 0 : false
    })
    .toBe(true)

  // The Export card is always visible beside the preview.
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export active image as TXT' }).click()
  const download = await downloadPromise

  expect(download.suggestedFilename()).toContain('.txt')
  const streamPath = await download.path()
  expect(streamPath).not.toBeNull()
})

test('rotate, invert, and color output all still produce a non-empty preview and export', async ({ page }) => {
  await page.goto('/')

  const fileInput = page.locator('input[type="file"][accept="image/*"]')
  await fileInput.setInputFiles(path.join(__dirname, 'fixtures', 'small.png'))

  const canvas = page.locator('canvas.preview-canvas')
  await expect(canvas).toBeVisible()

  // Invert and Color are icon toggle buttons named by their aria-label.
  await page.getByRole('tab', { name: '90°' }).click()
  await page.getByRole('button', { name: 'Invert colors' }).click()
  await page.getByRole('button', { name: 'Color output' }).click()

  await expect
    .poll(async () => {
      const box = await canvas.boundingBox()
      return box ? box.width > 0 && box.height > 0 : false
    })
    .toBe(true)

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export active image as PNG' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toContain('.png')
})

test('Ctrl+Z undoes a rotate, Ctrl+Y redoes it', async ({ page }) => {
  await page.goto('/')

  // "0°" is a substring of "90°", "180°" and "270°".
  const rotate90 = page.getByRole('tab', { name: '90°', exact: true })
  const rotate0 = page.getByRole('tab', { name: '0°', exact: true })
  await expect(rotate0).toHaveClass(/glim-active/)

  await rotate90.click()
  await expect(rotate90).toHaveClass(/glim-active/)

  await page.keyboard.press('Control+z')
  await expect(rotate0).toHaveClass(/glim-active/)

  await page.keyboard.press('Control+y')
  await expect(rotate90).toHaveClass(/glim-active/)
})

test('a free angle takes over from the rotate steps, steps with the arrow keys and undoes as one step', async ({
  page,
}) => {
  await page.goto('/')
  const field = page.getByLabel('Angle in degrees', { exact: true })
  const rotate0 = page.getByRole('tab', { name: '0°', exact: true })
  await expect(rotate0).toHaveClass(/glim-active/)
  await expect(field).toHaveValue('')

  await field.fill('30')
  await expect(field).toHaveClass(/is-active/)
  await expect(rotate0).not.toHaveClass(/glim-active/)
  await field.press('ArrowUp')
  await expect(field).toHaveValue('31')
  await field.press('Shift+ArrowDown')
  await expect(field).toHaveValue('16')

  // Leaving the field shows the turn as stored.
  await field.fill('-15')
  await field.press('Enter')
  await expect(field).toHaveValue('345')

  // The whole visit was one step.
  await page.keyboard.press('Control+z')
  await expect(rotate0).toHaveClass(/glim-active/)
  await expect(field).toHaveValue('')

  await page.keyboard.press('Control+y')
  await expect(field).toHaveValue('345')
  await page.getByRole('tab', { name: '90°', exact: true }).click()
  await expect(field).toHaveValue('')
  await expect(field).not.toHaveClass(/is-active/)
})

test('undo and redo buttons reflect history state and a dragged slider undoes as one step', async ({
  page,
}) => {
  await page.goto('/')

  const undoButton = page.getByRole('button', { name: 'Undo' })
  const redoButton = page.getByRole('button', { name: 'Redo' })
  await expect(undoButton).toBeDisabled()
  await expect(redoButton).toBeDisabled()

  // Found by label text, since the accessible name includes the live value
  // ("Width (columns) 120") and changes with every key press.
  const widthSlider = page
    .locator('.control-slider', { hasText: 'Width (columns)' })
    .locator('input[type="range"]')
  await widthSlider.focus()
  // All presses fall into one focus session and so into one undo step.
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight')
  await expect(widthSlider).toHaveValue('125')
  await expect(undoButton).toBeEnabled()

  await undoButton.click()
  await expect(widthSlider).toHaveValue('120')
  await expect(undoButton).toBeDisabled()
  await expect(redoButton).toBeEnabled()

  await redoButton.click()
  await expect(widthSlider).toHaveValue('125')
})

test('the character set field is plain editable text', async ({ page }) => {
  await page.goto('/')

  const charsetField = page.getByLabel('Character set', { exact: true })
  const presetSelect = page.getByLabel('Character set preset', { exact: true })
  // ASCGen2's dark-to-light order, with the blank last.
  await expect(charsetField).toHaveValue('@%#*+=-:. ')
  await expect(presetSelect).toHaveValue('standard')

  await charsetField.click()
  await charsetField.press('Control+a')
  await charsetField.pressSequentially('@%#')
  // A charset matching no preset leaves the select empty.
  await expect(presetSelect).toHaveValue('')

  await charsetField.press('Backspace')
  await charsetField.blur()
  // On blur the field redraws from whatever was actually committed ("@%").
  await expect(charsetField).toHaveValue('@%')
})

test('typing a character more than once keeps every repeat', async ({ page }) => {
  await page.goto('/')

  // A repeated character is weighted more, so the field keeps every repeat.
  const charsetField = page.getByLabel('Character set', { exact: true })
  await charsetField.click()
  await charsetField.press('Control+a')
  await charsetField.pressSequentially(' .aaa@')
  await charsetField.blur()
  await expect(charsetField).toHaveValue(' .aaa@')
})

test('a closed select answers the mouse wheel only while it has focus', async ({ page }) => {
  await page.goto('/')

  // The aria-label of the Font info icon contains "font" as well.
  const fontSelect = page.getByLabel('Font', { exact: true })
  const before = await fontSelect.inputValue()
  await fontSelect.hover()
  await page.mouse.wheel(0, 100)
  // Hovered alone it leaves the value to whatever the page scrolls past.
  expect(await fontSelect.inputValue()).toBe(before)

  // That wheel scrolled the page, so the pointer goes back over the select.
  await fontSelect.focus()
  await fontSelect.hover()
  await page.mouse.wheel(0, 100)
  expect(await fontSelect.inputValue()).not.toBe(before)
})

test('Settings replaces the whole page: no preview, no working cards', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByText('Width (columns)', { exact: true })).toBeVisible()
  const badge = settingsButton(page)
  await expect(badge).toHaveAccessibleName('Settings')

  await badge.click()

  // main.ts hides the Convert view with display: none, so its nodes stay in
  // the DOM and toBeHidden is the check.
  await expect(page.getByText('Width (columns)', { exact: true })).toBeHidden()
  await expect(page.locator('canvas.preview-canvas')).toBeHidden()
  await expect(page.getByText('Presets', { exact: true })).toBeVisible()
  await expect(badge).toHaveAccessibleName('Back')

  await badge.click()
  await expect(page.getByText('Width (columns)', { exact: true })).toBeVisible()
  await expect(page.getByText('Presets', { exact: true })).toBeHidden()
  await expect(badge).toHaveAccessibleName('Settings')
})

test('the brand bar shows the shield logo and the tab shows it as the favicon', async ({ page }) => {
  await page.goto('/')
  const logo = page.locator('.brand-bar img.app-brand-logo')
  await expect(logo).toHaveAttribute('src', '/logo.svg')
  const size = await logo.evaluate((img: HTMLImageElement) => ({ w: img.naturalWidth, h: img.naturalHeight }))
  // The shield stands taller than it is wide, as its viewBox of 803.34 by 920.07 says.
  expect(size.h / size.w).toBeCloseTo(920.07 / 803.34, 2)
  const favicon = await page.request.get('/favicon.svg')
  expect(await favicon.text()).toContain('viewBox="0 0 803.34 920.07"')
})

test('the brand bar spans the Import and Crop cards: logo, name and claim in a row, Settings at its end', async ({ page }) => {
  // The page entrance slides the cards in, so the boxes are measured at rest.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 2002, height: 1000 })
  await page.goto('/')
  const box = async (selector: string) => (await page.locator(selector).boundingBox())!
  const bar = await box('.brand-bar')
  const row = await box('.app-primary-row')
  expect(bar.x).toBe(row.x)
  expect(bar.x + bar.width).toBe(row.x + row.width)
  expect(row.y - (bar.y + bar.height)).toBe(32)

  const logo = await box('.brand-bar .app-brand-logo')
  const name = await box('.app-brand-name')
  const claim = await box('.app-brand-claim')
  const settings = (await settingsButton(page).boundingBox())!
  await expect(page.locator('.app-brand-claim')).toHaveText('Worth 1,000 words? We use way more.')
  expect(logo.x - bar.x).toBeLessThan(20)
  expect(name.x).toBeGreaterThan(logo.x + logo.width)
  expect(claim.x).toBeGreaterThan(name.x + name.width)
  expect(settings.x).toBeGreaterThan(claim.x + claim.width)
  expect(bar.x + bar.width - (settings.x + settings.width)).toBeLessThan(20)
  const middle = bar.y + bar.height / 2
  for (const part of [logo, name, claim, settings]) expect(Math.abs(part.y + part.height / 2 - middle)).toBeLessThan(2)
  expect(await page.locator('.brand-bar').evaluate((el) => getComputedStyle(el, '::after').content)).toBe('none')

  // On a phone the claim and then the name give way; the logo and Settings stay.
  await page.setViewportSize({ width: 360, height: 760 })
  const narrow = await box('.brand-bar')
  const firstCard = (await page.locator('.app-primary-row > *').first().boundingBox())!
  expect(narrow.y).toBeLessThan(firstCard.y)
  await expect(page.locator('.app-brand-claim')).toBeHidden()
  await expect(page.locator('.app-brand-name')).toBeHidden()
  await expect(page.locator('.brand-bar .app-brand-logo')).toBeVisible()
  await expect(settingsButton(page)).toBeVisible()
  expect(await page.locator('.brand-bar').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
})

test('Settings sorts its cards into four tabs under the brand bar, which keeps Back at its end', async ({ page }) => {
  await page.goto('/')
  const brand = page.locator('.brand-bar')

  await settingsButton(page).click()
  const tabs = page.getByRole('tablist', { name: 'Settings section' })
  await expect(tabs.getByRole('tab')).toHaveText(['General', 'Look', 'App', 'Info'])
  await expect(settingsTab(page, 'General')).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByText('Presets', { exact: true })).toBeVisible()
  await expect(page.getByText('About TrickWork', { exact: true })).toBeHidden()
  await expect(page.getByText('Shape', { exact: true })).toBeHidden()
  await expect(page.locator('.app-rows')).toBeHidden()

  // The language is a look of the app, like theme and shape.
  await settingsTab(page, 'Look').click()
  await expect(page.getByRole('combobox', { name: 'Language', exact: true })).toBeVisible()
  await expect(page.getByText('Shape', { exact: true })).toBeVisible()
  await expect(page.getByText('Presets', { exact: true })).toBeHidden()

  await page.keyboard.press('ArrowRight')
  await expect(settingsTab(page, 'App')).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('.app-rows')).toBeVisible()
  await expect(page.getByText('Shape', { exact: true })).toBeHidden()

  const onSettings = await brand.boundingBox()
  const strip = await tabs.boundingBox()
  const back = await settingsButton(page).boundingBox()
  const middle = await page.evaluate(() => document.documentElement.clientWidth / 2)
  if (!onSettings || !strip || !back) throw new Error('boxes missing')
  // Settings has no sidecards, so the bar spans the window with Back at its
  // end, and the tabs stand in the middle of the screen below it.
  expect(onSettings.y + onSettings.height).toBeLessThan(strip.y)
  expect(onSettings.x).toBeLessThanOrEqual(strip.x)
  expect(onSettings.x + onSettings.width).toBeGreaterThanOrEqual(strip.x + strip.width)
  expect(back.x).toBeGreaterThanOrEqual(strip.x + strip.width)
  expect(back.y).toBeLessThan(onSettings.y + onSettings.height)
  expect(Math.abs(strip.x + strip.width / 2 - middle)).toBeLessThan(2)

  // Settings opens on the tab it was left on.
  await settingsButton(page).click()
  await settingsButton(page).click()
  await expect(settingsTab(page, 'App')).toHaveAttribute('aria-selected', 'true')
})

test('switching language updates the badge label and every card, including ones on the other page', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByText('Width (columns)', { exact: true })).toBeVisible()

  const badge = settingsButton(page)
  await badge.click()
  await settingsTab(page, 'Look').click()
  // The language picker is a select: open it, then pick the option.
  await page.getByRole('combobox', { name: 'Language', exact: true }).click()
  await page.getByRole('option', { name: 'Deutsch' }).click()

  await expect(badge).toHaveAccessibleName('Zurück')

  // The Convert view was hidden during the switch and still has to update.
  await badge.click()
  await expect(page.getByText('Breite (Spalten)', { exact: true })).toBeVisible()
  await expect(badge).toHaveAccessibleName('Einstellungen')
})

test('exporting then importing settings round-trips a change through a real JSON file', async ({ page }) => {
  await page.goto('/')

  const rotate90 = page.getByRole('tab', { name: '90°', exact: true })
  const rotate0 = page.getByRole('tab', { name: '0°', exact: true })
  await rotate90.click()
  await expect(rotate90).toHaveClass(/glim-active/)

  await settingsButton(page).click()
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export settings' }).click()
  const download = await downloadPromise
  const exportedPath = await download.path()
  expect(exportedPath).not.toBeNull()

  // Change the setting again so the import below has something real to undo.
  await settingsButton(page).click()
  await rotate0.click()
  await expect(rotate0).toHaveClass(/glim-active/)
  await settingsButton(page).click()

  await page.locator('input[type="file"][accept*="json"]').setInputFiles(exportedPath as string)
  await expect(page.getByText('Settings imported.')).toBeVisible()

  await settingsButton(page).click()
  await expect(rotate90).toHaveClass(/glim-active/)
})

test('a malformed settings file is rejected with an error, not a silent crash', async ({ page }) => {
  await page.goto('/')

  await settingsButton(page).click()
  const badFile = {
    name: 'bad-preset.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ trickworkPreset: 1, options: { columns: -5 } })),
  }
  await page.locator('input[type="file"][accept*="json"]').setInputFiles(badFile)
  await expect(page.getByText('That file is not a valid TrickWork preset.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Import settings' })).toHaveClass(/glim-shake/)
})

test('a settings tab slides in from the side it lies on, and new queue rows come in one after another', async ({ page }) => {
  await page.goto('/')
  const fileInput = page.locator('input[type="file"][accept="image/*"]')
  await fileInput.setInputFiles(path.join(__dirname, 'fixtures', 'small.png'))
  await expect(page.locator('.queue-item').first()).toHaveClass(/glim-stagger-row/)

  await settingsButton(page).click()
  const cards = page.locator('.settings-cards')
  await settingsTab(page, 'App').click()
  await expect(cards).toHaveClass(/glim-tab-slide/)
  expect(await cards.evaluate((el) => el.style.getPropertyValue('--tab-dir'))).toBe('1')
  await settingsTab(page, 'General').click()
  expect(await cards.evaluate((el) => el.style.getPropertyValue('--tab-dir'))).toBe('-1')
})

test('preview zoom: buttons change the displayed canvas size and the label resets on a new image', async ({
  page,
}) => {
  await page.goto('/')

  const fileInput = page.locator('input[type="file"][accept="image/*"]')
  await fileInput.setInputFiles(path.join(__dirname, 'fixtures', 'small.png'))

  const canvas = page.locator('canvas.preview-canvas')
  await expect(canvas).toBeVisible()
  const zoomLabel = page.locator('.preview-zoom-label')
  await expect(zoomLabel).toHaveText('100%')
  const initialBox = await canvas.boundingBox()

  await page.getByRole('button', { name: 'Zoom in' }).click()
  await expect(zoomLabel).toHaveText('110%')
  const zoomedInBox = await canvas.boundingBox()
  expect(zoomedInBox?.width).toBeGreaterThan(initialBox?.width ?? 0)

  await zoomLabel.click()
  await expect(zoomLabel).toHaveText('100%')

  await page.getByRole('button', { name: 'Zoom out' }).click()
  await expect(zoomLabel).toHaveText('90%')

  // Selecting another image resets the zoom. addFiles keeps the active image,
  // so the second copy of the fixture is selected explicitly.
  await fileInput.setInputFiles(path.join(__dirname, 'fixtures', 'small.png'))
  const rows = page.getByRole('button', { name: 'Preview small.png' })
  await expect(rows).toHaveCount(2)
  await rows.last().click()
  await expect(zoomLabel).toHaveText('100%')
})

test('crop: dragging on the source image sets a selection that survives undo and Clear selection removes it', async ({
  page,
}) => {
  await page.goto('/')

  const fileInput = page.locator('input[type="file"][accept="image/*"]')
  await fileInput.setInputFiles(path.join(__dirname, 'fixtures', 'small.png'))

  const cropCanvas = page.locator('canvas.crop-source-canvas')
  await expect(cropCanvas).toBeVisible()
  const overlay = page.locator('.crop-overlay')
  await expect(overlay).toBeHidden()
  const clearButton = page.getByRole('button', { name: 'Clear selection' })
  await expect(clearButton).toBeHidden()

  const box = await cropCanvas.boundingBox()
  if (!box) throw new Error('crop canvas has no bounding box')
  // Well past the minimum drag, so it counts as a selection.
  await page.mouse.move(box.x + 5, box.y + 5)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.6, { steps: 8 })
  await page.mouse.up()

  await expect(overlay).toBeVisible()
  await expect(clearButton).toBeVisible()

  // A roughly proportional crop barely changes the grid size, so the check is
  // the overlay surviving undo and redo.
  await page.keyboard.press('Control+z')
  await expect(overlay).toBeHidden()

  await page.keyboard.press('Control+y')
  await expect(overlay).toBeVisible()

  await clearButton.click()
  await expect(overlay).toBeHidden()
  await expect(clearButton).toBeHidden()
})

test('crop: an existing selection can be moved and resized, not just redrawn from scratch', async ({ page }) => {
  await page.goto('/')

  const fileInput = page.locator('input[type="file"][accept="image/*"]')
  await fileInput.setInputFiles(path.join(__dirname, 'fixtures', 'small.png'))

  const cropCanvas = page.locator('canvas.crop-source-canvas')
  await expect(cropCanvas).toBeVisible()
  const overlay = page.locator('.crop-overlay')
  const box = await cropCanvas.boundingBox()
  if (!box) throw new Error('crop canvas has no bounding box')

  // Draw an initial selection roughly in the middle third of the canvas.
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.3)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.6, { steps: 6 })
  await page.mouse.up()
  await expect(overlay).toBeVisible()
  const drawn = await overlay.boundingBox()
  if (!drawn) throw new Error('overlay has no bounding box after drawing')

  // A drag from inside moves the selection at its size.
  const interiorX = drawn.x + drawn.width / 2
  const interiorY = drawn.y + drawn.height / 2
  await page.mouse.move(interiorX, interiorY)
  await page.mouse.down()
  await page.mouse.move(interiorX + 20, interiorY + 15, { steps: 6 })
  await page.mouse.up()
  const moved = await overlay.boundingBox()
  if (!moved) throw new Error('overlay has no bounding box after moving')
  expect(Math.round(moved.width)).toBe(Math.round(drawn.width))
  expect(Math.round(moved.height)).toBe(Math.round(drawn.height))
  expect(moved.x).toBeGreaterThan(drawn.x + 10)
  expect(moved.y).toBeGreaterThan(drawn.y + 5)

  // A drag from the bottom-right corner grows it around the fixed top-left.
  const cornerX = moved.x + moved.width
  const cornerY = moved.y + moved.height
  await page.mouse.move(cornerX, cornerY)
  await page.mouse.down()
  await page.mouse.move(cornerX + 25, cornerY + 20, { steps: 6 })
  await page.mouse.up()
  const resized = await overlay.boundingBox()
  if (!resized) throw new Error('overlay has no bounding box after resizing')
  expect(resized.width).toBeGreaterThan(moved.width + 10)
  expect(resized.height).toBeGreaterThan(moved.height + 8)
  expect(Math.abs(resized.x - moved.x)).toBeLessThan(2)
  expect(Math.abs(resized.y - moved.y)).toBeLessThan(2)
})

test('rainbow mode gives each queue row its own hue, and the language picker shows flags', async ({ page }) => {
  await page.goto('/')

  // The flags are drawings, since Windows has no emoji for them.
  await settingsButton(page).click()
  await settingsTab(page, 'Look').click()
  await page.getByRole('combobox', { name: 'Language', exact: true }).click()
  await expect(page.getByRole('option').first().locator('.glim-flag')).toHaveCSS('background-image', /url\(/)
  await page.keyboard.press('Escape')

  await page.getByRole('switch', { name: 'Rainbow' }).click()
  await settingsButton(page).click()

  const fileInput = page.locator('input[type="file"][accept="image/*"]')
  await fileInput.setInputFiles(path.join(__dirname, 'fixtures', 'small.png'))
  await fileInput.setInputFiles(path.join(__dirname, 'fixtures', 'small.png'))

  const rows = page.locator('.queue-item')
  await expect(rows).toHaveCount(2)
  const hue0 = await rows.nth(0).evaluate((el) => (el as HTMLElement).style.getPropertyValue('--item-hue'))
  const hue1 = await rows.nth(1).evaluate((el) => (el as HTMLElement).style.getPropertyValue('--item-hue'))
  expect(hue0).not.toBe('')
  expect(hue1).not.toBe('')
  expect(hue0).not.toBe(hue1)
})

test('height slider follows width while locked, and becomes independent once unlocked', async ({ page }) => {
  await page.goto('/')

  const fileInput = page.locator('input[type="file"][accept="image/*"]')
  await fileInput.setInputFiles(path.join(__dirname, 'fixtures', 'small.png')) // 16x16, square

  const widthSlider = page
    .locator('.control-slider', { hasText: 'Width (columns)' })
    .locator('input[type="range"]')
  const heightSlider = page
    .locator('.control-slider', { hasText: 'Height (rows)' })
    .locator('input[type="range"]')
  // Found through its wrapper, since its name follows the lock state.
  const lockToggle = page.locator('.control-slider-with-toggle .glim-icon-btn')

  // Locked by default: a square source at 120 columns gives 60 rows, since
  // CELL_ASPECT_COMPENSATION is 2.
  await expect(heightSlider).toHaveValue('60')
  await expect(heightSlider).toBeDisabled()
  await expect(lockToggle).toHaveAttribute('aria-pressed', 'true')

  // While locked, Width moves the displayed Height, which only the second
  // slider's <input> can show, not the store.
  await widthSlider.focus()
  await widthSlider.fill('60') // half the default width, same square source -> half the rows too
  await expect(heightSlider).toHaveValue('30')

  // Unlocked, Height is a control of its own.
  await lockToggle.click()
  await expect(lockToggle).toHaveAttribute('aria-pressed', 'false')
  await expect(heightSlider).toBeEnabled()
  await heightSlider.focus()
  await heightSlider.fill('99')
  await expect(heightSlider).toHaveValue('99')

  // Widening again leaves the unlocked Height alone.
  await widthSlider.fill('200')
  await expect(heightSlider).toHaveValue('99')

  // Locking again drops the override and returns to the auto value for 200
  // columns.
  await lockToggle.click()
  await expect(lockToggle).toHaveAttribute('aria-pressed', 'true')
  await expect(heightSlider).toBeDisabled()
  await expect(heightSlider).toHaveValue('100')
})

test('a card dragged by its handle lands in its new place, and Escape puts it back', async ({ page }) => {
  await page.goto('/')
  const order = () => page.locator('.app-secondary > .glim-card').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.cardId))
  const handleOf = (id: string) => page.locator(`.app-secondary > [data-card-id="${id}"] .card-drag-handle`)
  await expect.poll(order).toEqual(['adjust', 'transform', 'filters', 'history', 'queue', 'export'])

  const from = await handleOf('adjust').boundingBox()
  const past = await page.locator('.app-secondary > [data-card-id="transform"]').boundingBox()
  if (!from || !past) throw new Error('card boxes missing')
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(from.x + from.width / 2, past.y + past.height, { steps: 10 })
  await expect(page.locator('.glim-drag-lift')).toHaveCount(1)
  await page.mouse.up()
  await expect.poll(order).toEqual(['transform', 'adjust', 'filters', 'history', 'queue', 'export'])

  const again = await handleOf('history').boundingBox()
  if (!again) throw new Error('history handle missing')
  await page.mouse.move(again.x + again.width / 2, again.y + again.height / 2)
  await page.mouse.down()
  await page.mouse.move(again.x + again.width / 2, again.y + 300, { steps: 10 })
  await page.keyboard.press('Escape')
  await page.mouse.up()
  await expect(page.locator('.glim-drag-lift, .glim-drag-settle')).toHaveCount(0)
  await expect.poll(order).toEqual(['transform', 'adjust', 'filters', 'history', 'queue', 'export'])

  await page.reload()
  await expect.poll(order).toEqual(['transform', 'adjust', 'filters', 'history', 'queue', 'export'])
})

test('the other cards tremble while one is held, the card in hand stays still, and nothing moves under reduced motion', async ({ page }) => {
  await page.goto('/')
  const handle = page.locator('.app-secondary > [data-card-id="adjust"] .card-drag-handle')
  const box = (await handle.boundingBox())!
  const motion = () =>
    page.evaluate(() => {
      const of = (selector: string) => getComputedStyle(document.querySelector(selector)!).animationName
      return { held: of('.glim-drag-lift'), other: of('.glim-drag-shift') }
    })
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  const lively = await motion()
  expect(lively.other).not.toBe('none')
  expect(lively.held).toBe('none')
  await page.mouse.up()

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.mouse.down()
  expect((await motion()).other).toBe('none')
  await page.mouse.up()
})

test('the App card in the browser offers the desktop downloads of the running version', async ({ page }) => {
  await page.goto('/')
  await settingsButton(page).click()
  await settingsTab(page, 'Info').click()
  const version = await page.locator('.version-number').first().textContent()
  await settingsTab(page, 'App').click()
  const buttons = page.locator('.app-rows a.glim-readme-btn')
  await expect(buttons).toHaveCount(11)
  for (const href of await buttons.evaluateAll((els) => els.map((e) => (e as HTMLAnchorElement).href))) {
    expect(href).toContain(`/releases/download/v${version}/trickwork-`)
  }
  await expect(page.getByRole('link', { name: 'Windows ARM64' })).toHaveAttribute('href', /windows-arm64-installer\.exe$/)
  await expect(page.getByRole('link', { name: 'Linux ARM64' })).toHaveAttribute('href', /linux-arm64$/)
  await expect(page.getByRole('link', { name: 'Flatpak x64' })).toHaveAttribute('href', /linux-amd64\.flatpak$/)
  await expect(page.getByRole('link', { name: 'Flatpak ARM64' })).toHaveAttribute('href', /linux-arm64\.flatpak$/)
  await expect(page.getByRole('link', { name: 'AppImage x64' })).toHaveAttribute('href', /linux-amd64\.AppImage$/)
  await expect(page.getByRole('link', { name: 'AppImage ARM64' })).toHaveAttribute('href', /linux-arm64\.AppImage$/)
  await expect(page.getByRole('link', { name: 'macOS Zip' })).toHaveAttribute('href', /macos-universal\.zip$/)
  await expect(page.getByRole('link', { name: /^macOS/ }).first()).toContainText('Apple and Intel')
  const firsts = await page.locator('.app-rows .glim-readme-btn-unit').evaluateAll((units) =>
    units.map((u) => (u.querySelector('a') as HTMLAnchorElement).href.split('/trickwork-')[1]),
  )
  expect(firsts).toEqual(['windows-amd64-installer.exe', 'macos-universal.dmg', 'linux-amd64', 'linux-amd64.AppImage', 'linux-amd64.flatpak'])
})

test('a segment of an App card button shows one word and no second line', async ({ page }) => {
  await page.goto('/')
  await settingsButton(page).click()
  await settingsTab(page, 'App').click()
  const segments = page.locator('.app-rows .glim-readme-btn-seg')
  await expect(segments).toHaveCount(6)
  await expect(segments.locator('.glim-readme-btn-sub')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Windows ARM64' })).toContainText('ARM64')
})

test('an App card button shows its second line only under the pointer, over the whole unit', async ({ page }) => {
  await page.goto('/')
  await settingsButton(page).click()
  await settingsTab(page, 'App').click()
  const windows = page.locator('.app-rows .glim-readme-btn-unit').first()
  const lines = windows.locator('.glim-readme-btn-sub')
  await expect(lines).toHaveCount(1)
  for (const line of await lines.all()) await expect(line).toHaveCSS('opacity', '0')

  // The pointer on a segment brings in the line of the button it hangs on too.
  await page.getByRole('link', { name: 'Windows Portable' }).hover()
  for (const line of await lines.all()) await expect(line).toHaveCSS('opacity', '0.9')
  await expect(windows.locator('.glim-readme-btn').first()).toHaveCSS('background-color', 'rgb(0, 120, 212)')
  await expect(page.locator('.app-rows .glim-readme-btn-unit').nth(1).locator('.glim-readme-btn-sub')).toHaveCSS('opacity', '0')
})

test('the About card gives with the README buttons, the coffee one in its own artwork', async ({ page }) => {
  await page.goto('/')
  await settingsButton(page).click()
  await settingsTab(page, 'Info').click()
  const coffee = page.getByRole('button', { name: 'Buy me a coffee', exact: true })
  await expect(coffee).toHaveClass(/glim-readme-btn/)
  await expect(coffee.locator('.glim-readme-btn-art svg path')).toHaveCount(7)
  for (const name of ['PayPal', 'Crypto', 'GitHub', 'Discord']) {
    const btn = page.getByRole('button', { name, exact: true })
    await expect(btn).toHaveClass(/glim-readme-btn/)
    // One line each, so the name stays in the middle.
    await expect(btn.locator('.glim-readme-btn-sub')).toHaveCount(0)
  }
  await coffee.hover()
  await expect(coffee).toHaveCSS('background-color', 'rgb(255, 221, 0)')

  // The manual's book opens under the pointer.
  const manual = page.getByRole('button', { name: 'Manual Open', exact: true })
  await expect(manual.locator('.glim-mark-rest')).toBeVisible()
  await expect(manual.locator('.glim-mark-hover')).toBeHidden()
  await manual.hover()
  await expect(manual.locator('.glim-mark-hover')).toBeVisible()
  await expect(manual.locator('.glim-mark-rest')).toBeHidden()
})

test('the About card opens the crypto window, which shows the picked coin and closes with Escape', async ({ page }) => {
  await page.goto('/')
  await settingsButton(page).click()
  await settingsTab(page, 'Info').click()
  await page.getByRole('button', { name: 'Crypto' }).click()
  const window = page.getByRole('dialog')
  await expect(window).toBeVisible()
  await expect(window.locator('.glim-give-address')).toHaveText(/^bc1q/)
  await window.getByRole('option', { name: 'SOL, Solana' }).click()
  await expect(window.locator('.glim-give-address')).toHaveText('GrTyhSbZVArdaZAr3TqWDrkEGahomLtNZJ41qPLm3dHd')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('the Help card sends people to GitHub or Discord and opens the server invite', async ({ page }) => {
  await page.addInitScript(() => {
    const opened: string[] = []
    Object.assign(window, { opened })
    window.open = (url) => {
      opened.push(String(url))
      return null
    }
  })
  await page.goto('/')
  await settingsButton(page).click()
  await settingsTab(page, 'Info').click()
  const help = page.locator('.settings-card:visible').filter({ has: page.locator('.glim-eyebrow', { hasText: /^Help$/ }) })
  await expect(help.locator('.about-text')).toHaveText("Problems, wishes or suggestions? You're welcome to open an issue on GitHub, or come say hi on Discord.")
  await expect(help.locator('.glim-readme-btn-name')).toHaveText(['GitHub', 'Discord', 'Manual', 'Bug report'])

  const discord = help.getByRole('button', { name: 'Discord', exact: true })
  await discord.hover()
  await expect(discord).toHaveCSS('background-color', 'rgb(88, 101, 242)')
  await discord.click()
  expect(await page.evaluate(() => (window as unknown as { opened: string[] }).opened)).toEqual(['https://discord.gg/sZCnbuY2CH'])
})

test('the Info tab holds Version, Components, Help and About, and Release notes opens the running version', async ({ page }) => {
  await page.goto('/')
  await settingsButton(page).click()
  await settingsTab(page, 'Info').click()
  const titles = page.locator('.settings-card:visible .eyebrow-row .glim-eyebrow, .settings-card:visible > .glim-eyebrow')
  await expect(titles).toHaveText(['Version', 'Components', 'Help', 'About TrickWork'])
  const numbers = page.locator('.version-number')
  await expect(numbers).toHaveCount(2)
  await expect(numbers.first()).toHaveAttribute('href', /trickwork\/releases\/tag\/v\d+\.\d+\.\d+$/)
  // GlimStone folds its patch tags away, so its number opens the newest release.
  await expect(numbers.nth(1)).toHaveAttribute('href', 'https://github.com/junkerderprovinz/glimstone/releases/latest')

  const version = await numbers.first().textContent()
  await page.getByRole('button', { name: 'Release notes' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText(`New in ${version}`)
  await expect(dialog.locator('.notes-list li').first()).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
})

test('Check for updates turns green when GitHub knows no newer release, and red with a toast when unreachable', async ({ page }) => {
  let reachable = true
  await page.route('https://api.github.com/**', async (route) => {
    if (!reachable) return route.abort()
    const version = await page.locator('.version-number').first().textContent()
    await route.fulfill({ contentType: 'application/json', body: JSON.stringify({ tag_name: `v${version}` }) })
  })
  await page.goto('/')
  await settingsButton(page).click()
  await settingsTab(page, 'Info').click()

  const check = page.getByRole('button', { name: 'Check for updates' })
  await check.click()
  await expect(page.getByRole('button', { name: 'Up to date' })).toHaveClass(/glim-btn--ok/)

  reachable = false
  await page.getByRole('button', { name: 'Up to date' }).click()
  await expect(page.getByRole('button', { name: 'Check failed' })).toHaveClass(/glim-btn--danger/)
  await expect(page.getByRole('alert')).toContainText('GitHub could not be reached')
})

test('the browser has no Updates card, since only the desktop app updates itself', async ({ page }) => {
  await page.goto('/')
  await settingsButton(page).click()
  await settingsTab(page, 'General').click()
  await expect(page.getByRole('switch', { name: 'Update automatically' })).toHaveCount(0)
})

test('a strip keeps its one row on a phone and shows its glyphs alone where the words do not fit', async ({ page }) => {
  await page.goto('/')
  await settingsButton(page).click()
  await settingsTab(page, 'Look').click()
  const strip = page.getByRole('tablist', { name: 'Labels' })
  const tops = async () => strip.getByRole('tab').evaluateAll((tabs) => tabs.map((tab) => Math.round(tab.getBoundingClientRect().top)))
  await expect(strip.locator('.glim-sel-label').first()).toBeVisible()

  await page.setViewportSize({ width: 360, height: 760 })
  await expect.poll(async () => new Set(await tops()).size).toBe(1)
  await expect(strip.locator('.glim-sel-label').first()).toBeHidden()
  await expect(strip.getByRole('tab', { name: 'Symbol', exact: true })).toBeVisible()
})

test('the OLED switch puts the dark theme on true black and stays on after a reload', async ({ page }) => {
  await page.goto('/')
  await settingsButton(page).click()
  await settingsTab(page, 'Look').click()
  await page.getByRole('tablist', { name: 'Theme' }).getByRole('tab', { name: 'Dark' }).click()
  const oled = page.getByRole('switch', { name: 'OLED' })
  await expect(oled).toHaveAttribute('aria-checked', 'false')
  await oled.click()
  await expect(oled).toHaveAttribute('aria-checked', 'true')
  await expect(page.locator('html')).toHaveAttribute('data-oled', '')

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-oled', '')
  await settingsButton(page).click()
  await settingsTab(page, 'Look').click()
  await expect(page.getByRole('switch', { name: 'OLED' })).toHaveAttribute('aria-checked', 'true')
})

test('under Light the OLED switch refuses, shakes and says why', async ({ page }) => {
  await page.goto('/')
  await settingsButton(page).click()
  await settingsTab(page, 'Look').click()
  await page.getByRole('tablist', { name: 'Theme' }).getByRole('tab', { name: 'Light' }).click()
  const oled = page.getByRole('switch', { name: 'OLED' })
  await expect(oled).toHaveAttribute('aria-disabled', 'true')
  // The reason is the switch's description, shown as a bubble on hover and as a line on a touch screen.
  await expect(page.locator(`#${await oled.getAttribute('aria-describedby')}`)).toHaveText('Only with Dark or System. Light is chosen above.')
  // Playwright waits for an aria-disabled control to enable, and a person
  // can still press this one.
  await oled.click({ force: true })
  await expect(oled).toHaveAttribute('aria-checked', 'false')
  await expect(oled.locator('xpath=..')).toHaveClass(/glim-shake/)
  await expect(page.locator('html')).not.toHaveAttribute('data-oled')
})

test('a browser without a system colour shows no system swatch', async ({ page }) => {
  await page.goto('/')
  await settingsButton(page).click()
  await settingsTab(page, 'Look').click()
  await expect(page.getByRole('radiogroup', { name: 'Accent' }).getByRole('radio').first()).toHaveAccessibleName('Sunflower')
})

test('the browser draws no window bar, since the browser has its own frame', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.glim-window-bar')).toHaveCount(0)
  const scrolls = await page.evaluate(() => document.documentElement.scrollHeight > innerHeight)
  expect(scrolls).toBe(true)
})

// Stands in for the desktop build: the page comes from Wails' own origin, and
// /wails/runtime.js answers the bound setting methods and keeps the event
// listeners where a test can reach them.
const DESKTOP = 'http://wails.localhost/'

const FAKE_RUNTIME = `
const w = window
export const Call = {
  ByName: async (name, ...args) => {
    if (name === 'main.App.AutoUpdate') return w.__stored
    if (name === 'main.App.Flatpak') return w.__flatpak
    if (name === 'main.App.SystemAccent') return w.__accent
    if (name === 'main.App.Installer') return 'v1.3.5'
    if (name === 'main.App.SetAutoUpdate') {
      w.__calls.push(args[0])
      if (w.__refuse) throw new Error('read-only')
      return null
    }
    if (name === 'main.App.SaveExport') {
      w.__saves.push(args)
      return 'C:/Users/me/' + args[0]
    }
    throw new Error('not bound: ' + name)
  },
}
export const Events = {
  On: (name, cb) => {
    w.__listeners[name] = (data) => cb({ name, data })
    return () => {}
  },
}
export const Browser = { OpenURL: async () => {} }
export const Window = {
  Minimise: async () => { w.__window.push('minimise') },
  ToggleMaximise: async () => {
    w.__window.push('toggle')
    w.__maximised = !w.__maximised
    window.dispatchEvent(new Event('resize'))
  },
  Close: async () => { w.__window.push('close') },
  IsMaximised: async () => w.__maximised,
}
export const System = { invoke: (message) => w.__window.push(message) }
`

async function fakeDesktop(page: import('@playwright/test').Page, stored: boolean, refuse = false, flatpak = false, accent = '') {
  await page.addInitScript(
    ([initial, refused, sandboxed, colour]) => {
      const w = window as unknown as Record<string, unknown>
      w.__stored = initial
      w.__refuse = refused
      w.__flatpak = sandboxed
      w.__accent = colour
      w.__calls = []
      w.__saves = []
      w.__listeners = {}
      w.__window = []
      w.__maximised = false
    },
    [stored, refuse, flatpak, accent] as const,
  )
  await page.route(`${DESKTOP}**`, async (route) => {
    const url = new URL(route.request().url())
    if (url.pathname === '/wails/runtime.js') {
      await route.fulfill({ contentType: 'text/javascript', body: FAKE_RUNTIME })
      return
    }
    const response = await route.fetch({ url: `http://localhost:4173${url.pathname}${url.search}` })
    await route.fulfill({ response })
  })
}

test('the desktop General tab shows the stored update setting and saves a change', async ({ page }) => {
  await fakeDesktop(page, false)
  await page.goto(DESKTOP)
  await settingsButton(page).click()
  await settingsTab(page, 'General').click()
  const toggle = page.getByRole('switch', { name: 'Update automatically' })
  await expect(toggle).toHaveAttribute('aria-checked', 'false')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-checked', 'true')
  expect(await page.evaluate(() => (window as unknown as { __calls: boolean[] }).__calls)).toEqual([true])
})

test('a Flatpak keeps the update switch off and leaves the updates to the software centre', async ({ page }) => {
  await fakeDesktop(page, false, false, true)
  await page.goto(DESKTOP)
  await settingsButton(page).click()
  await settingsTab(page, 'General').click()
  const toggle = page.getByRole('switch', { name: 'Update automatically' })
  await expect(toggle).toBeDisabled()
  await expect(toggle).toHaveAttribute('aria-checked', 'false')
  await expect(page.getByLabel('The Flatpak gets its updates from your software centre or from flatpak update.')).toBeVisible()
  await toggle.click({ force: true })
  expect(await page.evaluate(() => (window as unknown as { __calls: boolean[] }).__calls)).toEqual([])
})

async function findNewerRelease(page: import('@playwright/test').Page) {
  await page.route('https://api.github.com/**', (route) =>
    route.fulfill({ contentType: 'application/json', body: JSON.stringify({ tag_name: 'v99.0.0' }) }),
  )
  await page.goto(DESKTOP)
  await settingsButton(page).click()
  await settingsTab(page, 'Info').click()
  await page.getByRole('button', { name: 'Check for updates' }).click()
}

test('the desktop app says a newer release arrives with Update automatically', async ({ page }) => {
  await fakeDesktop(page, true)
  await findNewerRelease(page)
  await expect(page.getByRole('status').filter({ hasText: 'TrickWork 99.0.0' })).toContainText('TrickWork 99.0.0 is out. With Update automatically on, it arrives by itself.')
})

test('a Flatpak says its software centre brings a newer release', async ({ page }) => {
  await fakeDesktop(page, false, false, true)
  await findNewerRelease(page)
  await expect(page.getByRole('status').filter({ hasText: 'TrickWork 99.0.0' })).toContainText('TrickWork 99.0.0 is out. Your software centre or flatpak update brings it.')
})

test('the desktop offers its system colour first among the accents and keeps it as the system choice', async ({ page }) => {
  await fakeDesktop(page, true, false, false, '#3366CC')
  await page.goto(DESKTOP)
  await settingsButton(page).click()
  await settingsTab(page, 'Look').click()
  const system = page.getByRole('radiogroup', { name: 'Accent' }).getByRole('radio').first()
  await expect(system).toHaveAccessibleName('System colour')
  await system.click()
  await expect(system).toHaveAttribute('aria-checked', 'true')
  expect(await page.evaluate(() => document.documentElement.style.getPropertyValue('--accent').toLowerCase())).toBe('#3366cc')
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('glim-appearance') ?? '{}').accent)).toBe('system')
})

test('the desktop app lists its installer in the Components card', async ({ page }) => {
  await fakeDesktop(page, true)
  await page.goto(DESKTOP)
  await settingsButton(page).click()
  await settingsTab(page, 'Info').click()

  const rows = page.locator('.version-row', { has: page.locator('.glim-info-icon') })
  await expect(rows).toContainText(['PommelPorter', 'GlimStone'])
  await expect(rows.first().locator('.version-number')).toHaveAttribute('href', 'https://github.com/junkerderprovinz/pommelporter/releases/latest')
})

test('a refused save puts the switch back and says so in a toast', async ({ page }) => {
  await fakeDesktop(page, true, true)
  await page.goto(DESKTOP)
  await settingsButton(page).click()
  await settingsTab(page, 'General').click()
  const toggle = page.getByRole('switch', { name: 'Update automatically' })
  await expect(toggle).toHaveAttribute('aria-checked', 'true')
  await toggle.click()
  await expect(page.getByRole('alert')).toHaveText('TrickWork could not save this setting.')
  await expect(page.getByRole('switch', { name: 'Update automatically' })).toHaveAttribute('aria-checked', 'true')
})

test('the desktop build exports through the native save dialog instead of a download', async ({ page }) => {
  await fakeDesktop(page, true)
  await page.goto(DESKTOP)
  await page.locator('input[type="file"][accept="image/*"]').setInputFiles(path.join(__dirname, 'fixtures', 'small.png'))
  let downloaded = false
  page.on('download', () => (downloaded = true))
  await page.getByRole('button', { name: 'Export active image as TXT' }).click()
  await page.waitForFunction(() => (window as unknown as { __saves: unknown[] }).__saves.length === 1)
  const [filename, bytes] = await page.evaluate(() => (window as unknown as { __saves: [string, number[]][] }).__saves[0]!)
  expect(filename).toMatch(/\.txt$/)
  expect(bytes.length).toBeGreaterThan(0)
  expect(bytes.every((b) => Number.isInteger(b) && b >= 0 && b < 256)).toBe(true)
  expect(downloaded).toBe(false)
})

test('a downloaded update shows a toast that goes away on its own', async ({ page }) => {
  await fakeDesktop(page, true)
  await page.goto(DESKTOP)
  // The listener arrives once the runtime has loaded.
  await page.waitForFunction(() => 'update:ready' in (window as unknown as { __listeners: object }).__listeners)
  await page.evaluate(() =>
    (window as unknown as { __listeners: Record<string, (v: string) => void> }).__listeners['update:ready']('1.4.0'),
  )
  const toast = page.getByRole('status').filter({ hasText: 'Version 1.4.0' })
  await expect(toast).toHaveText('Version 1.4.0 has been downloaded and starts the next time you open TrickWork.')
  await expect(toast).toHaveCount(0, { timeout: 6000 })
})

test('the desktop window draws its own title bar, whose buttons reach the window', async ({ page }) => {
  await fakeDesktop(page, true)
  await page.goto(DESKTOP)
  const bar = page.getByRole('banner', { name: 'TrickWork' })
  const calls = () => page.evaluate(() => (window as unknown as { __window: string[] }).__window)
  await bar.getByRole('button', { name: 'Minimise' }).click()
  await bar.getByRole('button', { name: 'Maximise' }).click()
  await expect(bar.getByRole('button', { name: 'Restore' })).toBeVisible()
  await bar.getByRole('button', { name: 'Close' }).click()
  expect(await calls()).toEqual(['minimise', 'toggle', 'close'])

  const box = (await bar.boundingBox())!
  await page.mouse.move(box.x + 40, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + 80, box.y + box.height / 2)
  await page.mouse.up()
  expect(await calls()).toContain('wails:drag')
})

test('under the window bar the page scrolls in a region that starts at the bar', async ({ page }) => {
  await fakeDesktop(page, true)
  await page.goto(DESKTOP)
  const bar = page.getByRole('banner', { name: 'TrickWork' })
  await expect(bar).toBeVisible()
  const layout = await page.evaluate(() => {
    const scroller = document.getElementById('app')!
    return {
      barBottom: document.querySelector('.glim-window-bar')!.getBoundingClientRect().bottom,
      scrollerTop: scroller.getBoundingClientRect().top,
      scrollerBottom: scroller.getBoundingClientRect().bottom,
      overflows: scroller.scrollHeight > scroller.clientHeight,
      documentScrolls: document.documentElement.scrollHeight > innerHeight,
    }
  })
  expect(layout.scrollerTop).toBe(layout.barBottom)
  expect(layout.scrollerBottom).toBe(page.viewportSize()!.height)
  expect(layout.overflows).toBe(true)
  expect(layout.documentScrolls).toBe(false)

  await page.mouse.move(400, 400)
  await page.mouse.wheel(0, 600)
  await expect.poll(() => page.evaluate(() => document.getElementById('app')!.scrollTop)).toBeGreaterThan(0)
  expect((await bar.boundingBox())!.y).toBe(0)
})

test('a neutral button lights to the raised hover colour, a subtle and a zoom button to the hover colour', async ({ page }) => {
  await page.goto('/')
  await page.locator('input[type="file"][accept="image/*"]').setInputFiles(path.join(__dirname, 'fixtures', 'small.png'))
  await expect(page.locator('canvas.preview-canvas')).toBeVisible()

  for (const [button, token] of [
    [settingsButton(page), '--hover-raised'],
    [page.getByRole('button', { name: 'Export active image as TXT' }), '--hover'],
    [page.getByRole('button', { name: 'Zoom in' }), '--hover'],
  ] as const) {
    // The probe sits beside the button, so a rainbow position's hue reaches it too.
    const hover = await button.evaluate((el, token) => {
      const probe = document.createElement('span')
      probe.style.backgroundColor = `var(${token})`
      el.parentElement!.append(probe)
      const colour = getComputedStyle(probe).backgroundColor
      probe.remove()
      return colour
    }, token)
    await button.hover()
    await expect.poll(() => button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(hover)
  }
})

test('the colour swatches sit at the end of their named row, the palette reset right after its swatches', async ({ page }) => {
  await page.goto('/')
  await settingsButton(page).click()
  await settingsTab(page, 'Look').click()
  await page.getByRole('switch', { name: 'Rainbow' }).click()

  const colours = page.locator('.settings-card:visible').nth(1)
  const palette = page.getByRole('group', { name: 'Rainbow palette' }).locator('.palette-swatch')
  for (const [name, swatches] of [
    ['Accent', page.getByRole('radiogroup', { name: 'Accent' }).getByRole('radio')],
    ['Ground tone', page.getByRole('radiogroup', { name: 'Ground tone' }).getByRole('radio')],
    ['Rainbow palette', palette],
  ] as const) {
    const label = colours.locator('.glim-field-row > .glim-field-row-name', { hasText: name })
    await expect(label).toBeVisible()
    const labelBox = (await label.boundingBox())!
    const first = (await swatches.first().boundingBox())!
    // One line: the swatches share the label's row and stand at its far end.
    expect(first.y).toBeLessThan(labelBox.y + labelBox.height)
    expect(first.x).toBeGreaterThan(labelBox.x + labelBox.width)
  }
  const last = (await palette.last().boundingBox())!
  const reset = (await palette.last().locator('xpath=following-sibling::button[1]').boundingBox())!
  expect(reset.x - (last.x + last.width)).toBeLessThan(12)
})

test('the Look tab holds a Look card and a Colours card, every setting in a field row', async ({ page }) => {
  await page.goto('/')
  await settingsButton(page).click()
  await settingsTab(page, 'Look').click()

  const cards = page.locator('.settings-card:visible')
  await expect(cards).toHaveCount(2)
  await expect(cards.nth(0).locator('.glim-eyebrow')).toHaveText('Look')
  await expect(cards.nth(1).locator('.glim-eyebrow')).toHaveText('Colours')

  const names = (card: number) => cards.nth(card).locator('.glim-field-row > .glim-field-row-name')
  await expect(names(0)).toHaveText(['Language', 'Theme', 'OLED', 'Ground tone', 'Shape', 'Lighting', 'Icons', 'Animations', 'Labels', 'Layout'])
  await expect(names(1)).toHaveText(['Accent', 'Ground tone', 'Rainbow mode'])
  await expect(page.locator('.settings-view .setting-row, .switch-row')).toHaveCount(0)
})

function lookRow(page: import('@playwright/test').Page, name: string) {
  return page.locator('.settings-card:visible .glim-field-row').filter({ has: page.getByText(name, { exact: true }) })
}

test('Lighting, Icons and Layout set the page and come back after a reload', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await settingsButton(page).click()
  await settingsTab(page, 'Look').click()
  const root = page.locator('html')
  await expect(root).toHaveAttribute('data-light', 'edge')
  await expect(root).toHaveAttribute('data-glyphs', 'filled')
  await expect(root).toHaveAttribute('data-layout', 'cards')

  await lookRow(page, 'Lighting').getByRole('tab', { name: 'Glow' }).click()
  await lookRow(page, 'Icons').getByRole('tab', { name: 'Line' }).click()
  await lookRow(page, 'Layout').getByRole('tab', { name: 'Without cards' }).click()
  await expect(root).toHaveAttribute('data-light', 'glow')
  await expect(root).toHaveAttribute('data-glyphs', 'line')
  await expect(root).toHaveAttribute('data-layout', 'flat')

  // Every glyph shows its line drawing, and a card lies on the ground.
  const tabGlyph = page.getByRole('tablist', { name: 'Settings section' }).locator('svg').first()
  await expect(tabGlyph.locator('.glim-glyph-line')).toBeVisible()
  await expect(tabGlyph.locator('.glim-glyph-filled')).toBeHidden()
  const card = page.locator('.settings-card:visible').first()
  expect(await card.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgba(0, 0, 0, 0)')

  await page.reload()
  await expect(root).toHaveAttribute('data-light', 'glow')
  await expect(root).toHaveAttribute('data-glyphs', 'line')
  await expect(root).toHaveAttribute('data-layout', 'flat')
  await settingsButton(page).click()
  await settingsTab(page, 'Look').click()
  await expect(lookRow(page, 'Lighting').getByRole('tab', { name: 'Glow' })).toHaveAttribute('aria-selected', 'true')
  await expect(lookRow(page, 'Icons').getByRole('tab', { name: 'Line' })).toHaveAttribute('aria-selected', 'true')
  await expect(lookRow(page, 'Layout').getByRole('tab', { name: 'Without cards' })).toHaveAttribute('aria-selected', 'true')
})

test('the ground tone and its strength set the stone and come back after a reload', async ({ page }) => {
  await page.goto('/')
  await settingsButton(page).click()
  await settingsTab(page, 'Look').click()
  const root = page.locator('html')
  const tone = page.getByRole('radiogroup', { name: 'Ground tone' })
  await expect(tone.getByRole('radio', { name: 'Like the accent' })).toHaveAttribute('aria-checked', 'true')

  await lookRow(page, 'Ground tone').getByRole('tab', { name: 'Strong' }).click()
  await tone.getByRole('radio', { name: 'Teal' }).click()
  await expect(root).toHaveAttribute('data-tone', 'strong')
  expect(await page.evaluate(() => document.documentElement.style.getPropertyValue('--tone').toLowerCase())).toBe('#3ddbd9')

  await page.reload()
  await expect(root).toHaveAttribute('data-tone', 'strong')
  expect(await page.evaluate(() => document.documentElement.style.getPropertyValue('--tone').toLowerCase())).toBe('#3ddbd9')
  await settingsButton(page).click()
  await settingsTab(page, 'Look').click()
  await expect(lookRow(page, 'Ground tone').getByRole('tab', { name: 'Strong' })).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('radiogroup', { name: 'Ground tone' }).getByRole('radio', { name: 'Teal' })).toHaveAttribute('aria-checked', 'true')
})

for (const egg of [
  { row: 'Shape', chosen: 'Square', other: 'Soft', found: 'Leaf', attribute: 'data-shape', value: 'leaf' },
  { row: 'Animations', chosen: 'Wild', other: 'Subtle', found: 'Storm', attribute: 'data-motion', value: 'storm' },
  { row: 'Lighting', chosen: 'Glow', other: 'Edge', found: 'Stone', attribute: 'data-light', value: 'stone' },
]) {
  test(`five more taps on ${egg.chosen} find ${egg.found}, offered only while chosen or while the Look tab stays open`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await settingsButton(page).click()
    await settingsTab(page, 'Look').click()
    const row = lookRow(page, egg.row)
    await expect(row.getByRole('tab', { name: egg.found })).toHaveCount(0)

    const chosen = row.getByRole('tab', { name: egg.chosen })
    for (let i = 0; i < 5; i++) await chosen.click()
    await expect(page.locator('html')).not.toHaveAttribute(egg.attribute, egg.value)
    await chosen.click()
    await expect(page.locator('html')).toHaveAttribute(egg.attribute, egg.value)
    await expect(row.getByRole('tab', { name: egg.found })).toHaveAttribute('aria-selected', 'true')

    await row.getByRole('tab', { name: egg.other }).click()
    await expect(row.getByRole('tab', { name: egg.found })).toHaveCount(1)
    await settingsTab(page, 'General').click()
    await settingsTab(page, 'Look').click()
    await expect(row.getByRole('tab', { name: egg.found })).toHaveCount(0)
  })
}

test('a selector strip in the settings is as tall as a GlimStone button, like in the sibling apps', async ({ page }) => {
  await page.goto('/')
  await settingsButton(page).click()
  await settingsTab(page, 'Look').click()

  const buttonHeight = await page.evaluate(() =>
    parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--btn-h')) *
    parseFloat(getComputedStyle(document.documentElement).fontSize))
  const segments = page.locator('.settings-view .glim-sel--well .glim-sel-seg:visible')
  await expect(segments.first()).toBeVisible()
  for (const box of await segments.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))) {
    expect(box).toBeCloseTo(buttonHeight, 0)
  }
})

test('the version list names GlimStone without a subtitle', async ({ page }) => {
  await page.goto('/')
  await settingsButton(page).click()
  await settingsTab(page, 'Info').click()

  await expect(page.locator('.version-row', { hasText: 'GlimStone' })).toBeVisible()
  await expect(page.locator('.version-row .version-sub')).toHaveCount(0)
})
