import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm'

const emotion = {
  warm_smile: 'happy',
  amused: 'happy',
  annoyed: 'angry',
  guarded: 'sad',
  tired: 'relaxed',
  slight_blush: 'happy',
}
export async function mountVRM(canvas, file, live) {
  if (!/\.vrm$/i.test(file.name)) throw Error('Vui lòng chọn tệp .vrm.')
  const loader = new GLTFLoader(new THREE.LoadingManager())
  loader.manager.setURLModifier((url) => {
    if (!url.startsWith('blob:') && !url.startsWith('data:'))
      throw Error('Mô hình cần chứa đầy đủ tài nguyên.')
    return url
  })
  loader.register((parser) => new VRMLoaderPlugin(parser))
  const gltf = await loader.parseAsync(await file.arrayBuffer(), '')
  const vrm = gltf.userData.vrm
  if (!vrm) {
    VRMUtils.deepDispose(gltf.scene)
    throw Error('Định dạng VRM không hợp lệ.')
  }
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7))
  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(26, 1, 0.01, 50)
  const light = new THREE.DirectionalLight(0xffdbb0, 2)
  light.position.set(-2, 3, 2)
  scene.add(vrm.scene, light, new THREE.HemisphereLight(0xfff8ef, 0xf9c4c0, 1.6))
  VRMUtils.rotateVRM0(vrm)
  const bone = (name) => vrm.humanoid.getNormalizedBoneNode(name)
  for (const side of ['left', 'right']) {
    const arm = bone(side + 'UpperArm')
    if (arm) arm.rotation.z = side === 'left' ? -1.31 : 1.31
  }
  vrm.update(0)
  const head = bone('head'),
    spine = bone('spine')
  const center = head.getWorldPosition(new THREE.Vector3())
  const span = Math.max(0.55, center.y * 0.53)
  cam.position.set(center.x, center.y - span * 0.31, center.z + span / (2 * Math.tan((13 * Math.PI) / 180)))
  const ro = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (w && h) {
      cam.aspect = w / h
      cam.updateProjectionMatrix()
      renderer.setSize(w, h, false)
    }
  })
  ro.observe(canvas)
  let x = 0,
    y = 0,
    last = 0,
    frame
  const point = (e) => {
    x = e.clientX / innerWidth - 0.5
    y = e.clientY / innerHeight - 0.5
  }
  window.addEventListener('pointermove', point)
  function render(now) {
    const dt = Math.min(0.05, (now - last) * 0.001)
    last = now
    const { expression, still, speaking, slot } = live.current
    const t = still ? 0 : now * 0.001
    const manager = vrm.expressionManager
    if (manager) {
      for (const name of ['happy', 'angry', 'sad', 'relaxed']) {
        const target = emotion[expression] === name ? (expression === 'slight_blush' ? 0.38 : 0.72) : 0
        manager.setValue(name, THREE.MathUtils.damp(manager.getValue(name) || 0, target, 7, dt))
      }
      manager.setValue('blink', Math.max(0, 1 - Math.abs((t % 4.36) - 3) * 12))
      manager.setValue('aa', speaking ? Math.abs(Math.sin(13 * t)) * 0.38 : 0)
    }
    head.rotation.y = THREE.MathUtils.damp(head.rotation.y, still ? 0 : -x * 0.42, 5, dt)
    head.rotation.x = THREE.MathUtils.damp(head.rotation.x, still ? 0 : y * 0.22, 5, dt)
    head.rotation.z = 0.026 * Math.sin(t * 0.8)
    if (spine) spine.rotation.x = Math.sin(t * 1.6) * 0.014
    light.color.set([0xffdbb0, 0xfffaf3, 0xff9761, 0xaaaaff][slot % 4])
    vrm.update(dt)
    renderer.render(scene, cam)
    frame = requestAnimationFrame(render)
  }
  frame = requestAnimationFrame(render)
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('pointermove', point)
    ro.disconnect()
    VRMUtils.deepDispose(vrm.scene)
    renderer.dispose()
  }
}
