// Facial layer in the native 1024 × 1536 rig coordinates.
// smile, blush, eyebrow slope, eyelid weight, sideways glance, head roll
const poses = {
  neutral: [0.07, 0.06, 0, 0, 0, 0],
  slight_blush: [0.62, 0.7, 0.22, 0.05, -4, -2],
  warm_smile: [1, 0.36, 0.19, 0.12, 0, 2],
  amused: [0.86, 0.2, -0.14, 0.19, 2, -2],
  annoyed: [-0.71, 0, -1, 0.23, 2, 0],
  guarded: [-0.28, 0, -0.45, 0.14, 5, 1.3],
  tired: [-0.12, 0, 0.42, 0.31, -2, 2.5],
}

function ellipse(c, x, y, w, h, color) {
  c.beginPath()
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
  c.fillStyle = color
  c.fill()
}
function stroke(c, path, color, width) {
  c.strokeStyle = color
  c.lineCap = 'round'
  c.lineWidth = width
  c.stroke(new Path2D(path))
}
function glow(c, x, y, w, h, color) {
  c.save()
  c.translate(x, y)
  c.scale(w, h)
  const g = c.createRadialGradient(0, 0, 0.12, 0, 0, 1)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  ellipse(c, 0, 0, 1, 1, g)
  c.restore()
}

function eye(c, art, side, dx, dy, closure, slope) {
  const x = side === 1 ? 426 : 594
  const y = side === 1 ? 430 : 427
  c.save()
  c.translate(x, y)
  c.scale(side, 1)
  // Iris travels within the eye socket. Keep the lash line on top.
  c.save()
  c.clip(new Path2D('M-46 -1 Q-8 -36 41 -3 Q26 26 -25 17 Q-41 13 -46 -1'))
  c.scale(side, 1)
  c.drawImage(art, x - 52, y - 31, 104, 58, -52 + dx, -31 + dy, 104, 58)
  c.restore()

  if (closure > 0.012) {
    c.save()
    const lid = -29 + closure * 55
    const cover = new Path2D('M-61 -8 Q-41 -39 3 -32 Q36 -31 46 0 Q-4 ' + (2 * lid + 3) + ' -61 -8')
    const tone = c.createLinearGradient(0, -34, 0, 20)
    tone.addColorStop(0, '#ce8063')
    tone.addColorStop(0.68, '#f6b193')
    tone.addColorStop(1, '#ef9f85')
    c.globalAlpha = Math.min(1, closure * 5)
    c.fillStyle = tone
    c.fill(cover)
    stroke(
      c,
      'M-64 -11 Q-51 -4 -43 -5 Q-4 ' + 2 * lid + ' 44 -2 Q15 ' + (lid - 6) + ' -8 ' + (lid - 6),
      '#461f1d',
      4.3,
    )
    stroke(c, 'M-60 -13 L-48 -3 M-51 -14 L-42 -1', '#3c1717', 2.3)
    c.restore()
  }
  if (Math.abs(slope) > 0.05) {
    c.save()
    c.globalAlpha = Math.min(0.9, Math.abs(slope) * 1.3)
    const lift = slope * 14
    stroke(c, 'M-32 -52 Q-12 -63 38 ' + (-54 - lift), '#683322', 5)
    c.restore()
  }
  c.restore()
}

function mouth(c, smile, talk) {
  const intensity = Math.min(1, Math.abs(smile) * 3 + talk * 2)
  if (intensity < 0.25) return
  c.save()
  c.globalAlpha = intensity
  glow(c, 515, 555, 51, 22, '#fdb699')
  glow(c, 515, 555, 42, 16, '#ffc19f')
  const w = 27 + Math.max(smile, 0) * 8
  const y = 554 - smile * 7
  const round = 553 + smile * 12 + talk * 3
  const lip = 'M' + (515 - w) + ' ' + y + ' Q515 ' + round + ' ' + (515 + w) + ' ' + y
  if (talk > 0.04) {
    c.fillStyle = '#923f40'
    c.fill(new Path2D(lip + ' Q515 ' + (round + 22 * talk) + ' ' + (515 - w) + ' ' + y))
  }
  stroke(c, lip, '#8b3e30', 2.5)
  ellipse(c, 513, 559 + smile * 4 + talk * 8, 4, 1.4, '#ffffffa0')
  c.restore()
}

export function rigFace(canvas, art, parent, live) {
  const c = canvas.getContext('2d')
  const pose = [...poses.neutral]
  let frame,
    px = 0,
    py = 0,
    gx = 0,
    gy = 0,
    blinkAt = performance.now() + 2400,
    prev = 0
  const point = (e) => {
    px = (e.clientX / innerWidth) * 2 - 1
    py = (e.clientY / innerHeight) * 2 - 1
  }
  window.addEventListener('pointermove', point)
  const step = (now) => {
    frame = requestAnimationFrame(step)
    const { expression, speaking, still } = live.current
    if (!art.naturalWidth) return
    const dt = Math.min(0.08, (now - prev) / 1000)
    prev = now
    const damp = 1 - Math.exp(-dt * 7)
    const target = poses[expression] || poses.neutral
    target.forEach((v, i) => (pose[i] += (v - pose[i]) * damp))
    const [smile, blush, slope, weight, glance, tilt] = pose
    const t = still ? 0 : now / 1000
    if (now > blinkAt + 175) blinkAt = now + 2200 + Math.random() * 3300
    const blink = still ? 0 : Math.max(0, 1 - Math.abs(now - blinkAt - 80) / 80)
    gx += ((still ? 0 : px) * 3.4 + glance - gx) * damp
    gy += ((still ? 0 : py) * 2 - gy) * damp
    const breath = Math.sin(t * 1.65)
    parent.style.transform =
      'translate3d(' +
      (Math.sin(t * 0.84) * 2.6 + glance) +
      'px,' +
      (weight * 13 - breath * 3) +
      'px,0) rotate(' +
      (tilt + Math.sin(t * 0.71) * 0.32) +
      'deg)'
    c.setTransform(1, 0, 0, 1, -322, -325)
    c.clearRect(322, 325, 390, 268)
    // Repaint only the facial region instead of redrawing the entire portrait.
    c.drawImage(art, 322, 325, 390, 268, 322, 325, 390, 268)
    for (const side of [1, -1]) {
      eye(c, art, side, gx, gy, weight + (1 - weight) * blink, slope)
      const a = Math.round(blush * 135)
        .toString(16)
        .padStart(2, '0')
      glow(c, 510 - 87 * side, 482, 70, 40, '#ff5767' + a)
    }
    mouth(c, smile, speaking && !still ? Math.max(0, 0.85 * Math.sin(t * 21) * Math.cos(t * 5)) : 0)
  }
  frame = requestAnimationFrame(step)
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('pointermove', point)
  }
}
