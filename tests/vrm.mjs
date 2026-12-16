import { chromium } from 'playwright'
import assert from 'node:assert/strict'
// A self-contained VRM 1.0 skeleton fixture with a small marker mesh.
function skeleton() {
  const nodes = [],
    humanBones = {}
  function bone(name, parent, x, y) {
    const index = nodes.length
    const entry = { name, translation: [x, y, 0] }
    nodes.push(entry)
    if (parent) (parent.children ??= []).push(index)
    humanBones[name] = { node: index }
    return entry
  }
  const hips = bone('hips', null, 0, 0.9)
  const spine = bone('spine', hips, 0, 0.24)
  const head = bone('head', spine, 0, 0.36)
  head.mesh = 0
  for (const [side, sign] of [
    ['left', 1],
    ['right', -1],
  ]) {
    const leg = bone(side + 'UpperLeg', hips, sign * 0.1, -0.1)
    const knee = bone(side + 'LowerLeg', leg, 0, -0.38)
    bone(side + 'Foot', knee, 0, -0.4)
    const arm = bone(side + 'UpperArm', spine, sign * 0.15, 0.2)
    const elbow = bone(side + 'LowerArm', arm, sign * 0.3, 0)
    bone(side + 'Hand', elbow, sign * 0.25, 0)
  }
  const bin = Buffer.from(new Float32Array([-0.08, 0, 0, 0.08, 0, 0, 0, 0.15, 0]).buffer)
  const gltf = {
    asset: { version: '2.0' },
    scenes: [{ nodes: [0] }],
    scene: 0,
    nodes,
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    buffers: [{ byteLength: bin.length }],
    bufferViews: [{ buffer: 0, byteLength: bin.length }],
    accessors: [
      {
        bufferView: 0,
        componentType: 5126,
        type: 'VEC3',
        count: 3,
        min: [-0.08, 0, 0],
        max: [0.08, 0.15, 0],
      },
    ],
    extensionsUsed: ['VRMC_vrm'],
    extensions: {
      VRMC_vrm: {
        specVersion: '1.0',
        humanoid: { humanBones },
        meta: { name: 'Skeleton test', authors: ['Test'], licenseUrl: 'https://vrm.dev/licenses/1.0/' },
      },
    },
  }
  const json = JSON.stringify(gltf)
  const data = Buffer.from(json.padEnd(Math.ceil(json.length / 4) * 4))
  const header = new Uint32Array([0x46546c67, 2, 28 + data.length + bin.length, data.length, 0x4e4f534a])
  return Buffer.concat([
    Buffer.from(header.buffer),
    data,
    Buffer.from(new Uint32Array([bin.length, 0x004e4942]).buffer),
    bin,
  ])
}
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage()
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('http://localhost:3000/')
  const file = page.locator('[type=file]')
  await file.setInputFiles({ name: 'skeleton.vrm', buffer: skeleton(), mimeType: 'model/gltf-binary' })
  await page.locator('canvas.vrm:visible').waitFor({ timeout: 12000 })
  await page.waitForTimeout(500)
  assert.equal(await page.locator('.sprite:visible').count(), 0)
  await file.setInputFiles({
    name: 'bad.vrm',
    buffer: Buffer.from('invalid'),
    mimeType: 'model/gltf-binary',
  })
  await page.locator('.sprite:visible').waitFor()
  await page.getByText(/Không đọc được mô hình/).waitFor()
  assert.deepEqual(errors, [])
  console.log('Loaded VRM skeleton and recovered from invalid file.')
} finally {
  await browser.close()
}
