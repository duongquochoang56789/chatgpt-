import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const launch = process.env.CHROMIUM || '/usr/bin/chromium'
const browser = await chromium.launch({ executablePath: launch, args: ['--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 1280, height: 810 } })
const errors = []
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
page.on('pageerror', (e) => errors.push(e.message))
const offline = process.argv.includes('--offline')
const url = offline ? 'http://localhost:3000/Hana.html' : 'http://localhost:3000/'
if (offline)
  await page.route('**/*', (route) => {
    if (route.request().url() === url)
      return route.fulfill({ path: 'release/Hana.html', contentType: 'text/html' })
    errors.push('Unexpected request: ' + route.request().url())
    return route.abort()
  })
page.setDefaultTimeout(12500)
const btn = (name) => page.getByRole('button', { name, exact: true })
const click = (name) => btn(name).click()
const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('hanami.save.1')))
const snap = async (n) => {
  if (process.env.SHOTS) await page.screenshot({ path: '/tmp/ss' + n + '.jpg', quality: 93 })
}
async function respond(action) {
  if (action === 'help') await page.locator('.tactics button').nth(1).click()
  else if (action === 'space') await click('Cho cô ấy nghỉ')
  else {
    await page.getByRole('textbox').fill(action)
    await click('Gửi')
  }
  await page.locator('.next').waitFor()
}
try {
  await page.goto(url)
  await click('Cài đặt')
  await page.getByText('Hiện ngay toàn bộ lời thoại').click()
  await page.getByText('Gemini', { exact: true }).click()
  await page.locator('[type=password]').fill('fake-api-key')
  assert(!(await page.evaluate(() => JSON.stringify(localStorage))).includes('fake-api-key'))
  await page.getByText('Cục bộ', { exact: true }).click()
  await click('Đóng')
  await click('Quan sát')
  await click('Ghim lời Hana')
  await page.waitForTimeout(450)
  await snap('look')
  await respond('help')
  assert.equal((await state()).log.length, 1)
  await page.waitForTimeout(600)
  await snap('reply')
  await page.reload()
  await page.locator('.next').waitFor()
  assert.equal((await state()).pins.length, 1)
  await page.locator('.next').click()
  await page.waitForTimeout(1450)
  await snap('campus')
  await page.keyboard.press('Control+Shift+D')
  await page.locator('dialog .meter').first().waitFor()
  assert.equal(await page.locator('progress').count(), 5)
  await page.keyboard.press('Escape')
  await click('Sổ tay')
  await page.waitForTimeout(500)
  await snap('book')
  await click('Đóng')
  const moves = [
    'Ảnh phim à?',
    'space',
    'Tớ muốn xem ảnh',
    'help',
    'help',
    'Mugi có vẻ thích yên tĩnh',
    'Cậu nhớ cả món latte của tớ',
    'Chúc cậu may mắn',
    'Ảnh cuối chụp ở đâu?',
    'help',
    'Tớ cũng thích triển lãm ảnh',
    'space',
    'help',
    'space',
    'Để tớ nhớ lịch nhé',
    'space',
    'Tớ không thích đám đông người',
    'help',
    'Bưu thiếp sân ga nhé',
  ]
  for (const move of moves) {
    const i = (await state()).slot
    if (i === 7) {
      await click('Sổ tay')
      await click('Gợi lại')
    }
    if (i === 2 || i === 3 || i === 4) {
      await page.waitForTimeout(1700)
      await snap('slot' + i)
    }
    await respond(move)
    assert.equal((await state()).slot, i)
    assert.equal((await state()).ending, null)
    await page.locator('.next').click()
  }
  const free = (await state()).free
  await click('Mời đi chơi')
  await click('Xem triển lãm ảnh')
  await click(free === 2 ? 'Chủ nhật · 16:00' : 'Chủ nhật · 19:00')
  await click('Gửi lời mời')
  await page.locator('.next').waitFor()
  assert.equal((await state()).ending, 'date')
  await page.locator('.next').click()
  await page.waitForTimeout(600)
  await snap('won')
  await click('Bắt đầu tuần mới')
  await page.setViewportSize({ width: 390, height: 844 })
  await click('Cài đặt')
  await click('Chơi lại từ đầu')
  await click('Bắt đầu tuần mới')
  for (let k = 0; k < 2; k++) {
    await click('Mời đi chơi')
    await click('Hát karaoke')
    await click('Thứ Bảy · 19:00')
    await click('Gửi lời mời')
    await page.locator('.next').click()
  }
  assert.equal((await state()).ending, 'blocked')
  await click('Lịch sử hội thoại')
  assert.equal(await page.locator('.entry').count(), 2)
  await click('Đóng')
  await page.keyboard.press('h')
  await page.locator('.showUI').click()
  console.log('Gameplay passed:', url)
  assert.deepEqual(errors, [])
} catch (e) {
  console.error(errors, e, await page.locator('body').innerText())
  process.exitCode = 1
} finally {
  await browser.close()
}
