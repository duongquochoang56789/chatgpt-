import { chromium } from 'playwright'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage()
page.on('console', (m) => {
  if (m.type() === 'error' || m.type() === 'warning') console.log(m.text())
})
page.on('pageerror', (e) => console.error(e))
await page.goto('http://localhost:3000/')
await page.waitForTimeout(2500)
for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [1366, 768],
  [375, 667],
  [844, 390],
]) {
  await page.setViewportSize({ width, height })
  await page.waitForTimeout(300)
  await page.screenshot({ path: '/tmp/ss' + width + '.jpg', quality: 93 })
}
await browser.close()
