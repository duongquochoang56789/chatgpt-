import React, { useEffect, useRef, useState } from 'react'
import { rigFace } from './face.js'

const artPath = (name) => window.HANA_ART?.[name] || './art/' + name + '.webp'

function AmbientLight({ time, still }) {
  const ref = useRef()
  useEffect(() => {
    const gl = ref.current.getContext('webgl2', { alpha: true, premultipliedAlpha: false, depth: false })
    if (!gl) return
    const program = gl.createProgram()
    function attach(type, shader) {
      const s = gl.createShader(type)
      gl.shaderSource(s, '#version 300 es\n' + shader)
      gl.compileShader(s)
      gl.attachShader(program, s)
      gl.deleteShader(s)
    }
    attach(
      gl.VERTEX_SHADER,
      `
      out vec2 uv;
      void main(){
        uv=vec2((gl_VertexID<<1)&2, gl_VertexID&2);
        gl_Position=vec4(uv*2.-1.,0.,1.);
      }`,
    )
    attach(
      gl.FRAGMENT_SHADER,
      `
      precision mediump float;
      in vec2 uv;
      out vec4 color;
      uniform float clock;
      uniform vec3 tint;
      uniform vec2 sun;
      void main(){
        vec2 p=uv-sun;
        float ray=p.x+.65*p.y;
        float shafts=.5+.25*sin(ray*39.+clock)+.25*cos(ray*53.-clock*.6);
        float amount=exp(-3.3*length(p))*(.24+.22*shafts);
        color=vec4(tint,amount);
      }`,
    )
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program)
      return
    }
    gl.useProgram(program)
    const clock = gl.getUniformLocation(program, 'clock')
    gl.uniform2fv(
      gl.getUniformLocation(program, 'sun'),
      [
        [0.13, 0.85],
        [0.52, 1],
        [0.2, 0.46],
        [0.7, 0.85],
      ][time],
    )
    gl.uniform3fv(
      gl.getUniformLocation(program, 'tint'),
      [
        [1, 0.68, 0.38],
        [0.56, 0.8, 1],
        [1, 0.39, 0.15],
        [0.38, 0.33, 1],
      ][time],
    )
    const paint = () => {
      gl.uniform1f(clock, performance.now() * 0.00046)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    paint()
    const timer = still ? 0 : setInterval(paint, 1000 / 24)
    return () => {
      clearInterval(timer)
      gl.deleteProgram(program)
    }
  }, [time, still])
  return <canvas ref={ref} className="atmosphere" width="400" height="240" />
}

const specks = Array.from({ length: 49 }, (_, i) => ({
  left: ((i * 71.83) % 100) + '%',
  top: ((i * 31.63) % 110) + '%',
  animationDelay: -((i * 7.397) % 18) + 's',
  animationDuration: 9 + (i % 11) + 's',
  '--size': i % 5 === 0 ? 10 + (i % 12) + 'px' : 2 + (i % 4) + 'px',
  '--drift': (i % 2 ? -1 : 1) * (40 + i * 3) + 'px',
}))
export default function Scene({
  scene,
  slot,
  expression,
  speaking,
  still,
  model,
  onModelError,
  tense,
  observed,
}) {
  const face = useRef(),
    art = useRef(),
    parent = useRef(),
    canvas = useRef()
  const live = useRef({})
  live.current = { expression, slot, speaking, still }
  const [ready, setReady] = useState(false)
  const outfit = scene.place === 'cafe' ? 'hana' : 'casual'
  useEffect(() => rigFace(face.current, art.current, parent.current, live), [outfit])
  useEffect(() => {
    setReady(false)
    if (!model) return
    let active = true,
      cleanup
    import('./vrm.js')
      .then((mod) => active && mod.mountVRM(canvas.current, model, live))
      .then((dispose) => {
        if (!active) return dispose?.()
        cleanup = dispose
        setReady(true)
      })
      .catch(() => {
        if (active) onModelError()
      })
    return () => {
      active = false
      cleanup?.()
    }
  }, [model])
  return (
    <div
      className={'scene time' + (slot % 4) + (observed ? ' looking' : '') + (still ? ' still' : '')}
      aria-hidden
    >
      <div
        className="landscape"
        key={slot}
        style={{ backgroundImage: 'url(' + artPath(scene.place) + ')' }}
      />
      <div className="grade" />
      <AmbientLight time={slot % 4} still={still} />
      <div className="sprite" ref={parent} style={{ visibility: ready ? 'hidden' : 'visible' }}>
        <img key={outfit} ref={art} src={artPath(outfit)} alt="" draggable="false" />
        <canvas width="390" height="268" ref={face} />
      </div>
      {model && (
        <canvas ref={canvas} className="vrm" style={{ visibility: ready ? 'visible' : 'hidden' }} />
      )}
      <div className="shade" />
      <div className="petals">
        {specks.map((style, i) => (
          <i key={i} style={style} className={i % 5 === 0 ? 'petal' : ''} />
        ))}
      </div>
      {tense && <div className="pulse" />}
    </div>
  )
}
