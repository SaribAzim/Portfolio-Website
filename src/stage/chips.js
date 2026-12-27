import * as THREE from 'three'

/*
  20,000 solid chips, one draw call. Every formation lives in the vertex shader or in a
  per-instance attribute, so `state.phase` (0..5) can be scrubbed directly by scroll:

    0 ring    orbiting the name (depth-tested, so it passes in front and behind)
    1 lanes   ten streams, one per pod
    2 loose   a 50x40x10 block of weights, spread out
    3 packed  the same block, compressed
    4 grid    a coverage map, 93% one colour
    5 hello   the contact section
*/
export const COUNT = 20000

// Written by scroll timelines, read once per frame.
export const state = { phase: 0, reveal: 0, exit: 0, contact: false }

const HEX = {
  white: '#FFFFFF', ink: '#100C14', hot: '#FF4A1C', pink: '#FF9FDB', blue: '#1B34FF', sun: '#FFD21F',
}
const rgb = (h) => new THREE.Vector3(...[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255))
// three colours per phase
const PALETTE = [
  ['white', 'pink', 'blue'],
  ['sun', 'white', 'pink'],
  ['blue', 'hot', 'white'],
  ['blue', 'hot', 'ink'],
  ['ink', 'ink', 'hot'],
  ['white', 'white', 'sun'],
].flat().map((k) => rgb(HEX[k]))

const CAM_Z = 12
const HALF_Y = 5

const chipVert = /* glsl */ `
  attribute vec3 aLoose, aPacked, aGrid, aHello;
  attribute vec4 aRand;
  attribute float aKind, aCovered;
  uniform float uPhase, uTime, uIntro, uGridCell, uHelloCell, uBlock, uForce, uThin;
  uniform vec2 uHalf, uPointer;
  uniform vec3 uPal[18];
  varying vec3 vColor;

  float seg(float k) {
    float d = aRand.w * 0.45;
    float t = clamp((uPhase - k - d) / 0.55, 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
  }
  mat3 rot(vec3 a, float t) {
    float s = sin(t), c = cos(t), o = 1.0 - c;
    return mat3(o*a.x*a.x+c, o*a.x*a.y+a.z*s, o*a.x*a.z-a.y*s,
                o*a.x*a.y-a.z*s, o*a.y*a.y+c, o*a.y*a.z+a.x*s,
                o*a.x*a.z+a.y*s, o*a.y*a.z-a.x*s, o*a.z*a.z+c);
  }
  vec3 pal(int p) { return uPal[p * 3 + int(aKind)]; }

  void main() {
    // 0: ring
    float a = aRand.x * 6.28318 + uTime * (0.22 + aRand.y * 0.1);
    float fat = (aRand.z - 0.5);
    float R = uHalf.x * 0.86 + fat * 0.8 * uThin;
    vec3 ring = vec3(cos(a) * R, 0.0, sin(a) * 4.2 * uThin);
    ring.y = -sin(a) * uHalf.y * 0.2 + cos(a) * uHalf.y * 0.5 * uThin + (aRand.y - 0.5) * (0.22 + 0.34 * sin(a * 2.0 + uTime * 0.6)) * uThin;
    ring *= mix(3.2, 1.0, uIntro);

    // 1: lanes
    float lane = floor(aRand.x * 10.0);
    float lx = fract(aRand.y + uTime * (0.05 + 0.05 * aRand.z));
    vec3 lanes = vec3((lx * 2.0 - 1.0) * uHalf.x * 1.3,
      uHalf.y * (0.86 - lane * 0.105) + (aRand.z - 0.5) * uHalf.y * 0.055,
      (aRand.w - 0.5) * 0.8);

    // 2, 3: the block, slowly turning
    mat3 spin = rot(normalize(vec3(0.25, 1.0, 0.0)), 0.5 + sin(uTime * 0.35) * 0.45) * rot(vec3(1.0, 0.0, 0.0), 0.42);
    vec3 lift = vec3(0.0, uHalf.y * 0.32, 0.0);
    vec3 loose = spin * aLoose + lift;
    vec3 packed = spin * aPacked + lift;

    float s1 = seg(0.0), s2 = seg(1.0), s3 = seg(2.0), s4 = seg(3.0), s5 = seg(4.0);
    vec3 p = mix(ring, lanes, s1);
    p = mix(p, loose, s2);
    p = mix(p, packed, s3);
    p = mix(p, aGrid, s4);
    p = mix(p, aHello, s5);

    // chips burst outward while travelling between formations
    float mid = sin(3.14159 * s1) + sin(3.14159 * s2) + sin(3.14159 * s4) + sin(3.14159 * s5);
    p += (aRand.xyz - 0.5) * mid * vec3(3.0, 3.0, 5.0);

    float c0 = 0.04 + aRand.w * 0.045;
    vec3 size = vec3(c0 * mix(0.75, 1.0, uThin));
    size = mix(size, vec3(0.2 + aRand.w * 0.22, 0.05, 0.05), s1);
    size = mix(size, vec3(uBlock * 0.55), s2);
    size = mix(size, vec3(uBlock * 0.42), s3);
    size = mix(size, vec3(uGridCell * 0.8), s4);
    size = mix(size, vec3(uHelloCell), s5);

    // the pointer ploughs through them
    vec2 d = p.xy - uPointer;
    float push = exp(-dot(d, d) * 0.9) * uForce;
    p.xy += normalize(d + 0.0001) * push * 1.1;
    p.z += push * (0.6 + aRand.z * 1.4);

    // tumble in the ring and in transit, square up when a formation lands
    float tumble = clamp((1.0 - s1) + mid + push * 1.5, 0.0, 1.0);
    mat3 r = rot(normalize(aRand.xyz - 0.5 + 0.001), tumble * (uTime * (0.6 + aRand.x) + aRand.y * 6.28));
    mat3 block = s2 * (1.0 - s4) > 0.5 ? spin : mat3(1.0);
    r = block * r;

    vec3 n = r * normal;
    float light = 0.74 + 0.26 * smoothstep(-0.3, 0.8, dot(n, normalize(vec3(0.35, 0.6, 0.75))));

    vec3 c = mix(pal(0), pal(1), s1);
    c = mix(c, pal(2), s2);
    c = mix(c, pal(3), s3);
    c = mix(c, uPal[12 + int(aCovered) * 2], s4);
    c = mix(c, pal(5), s5);
    vColor = c * light;

    gl_Position = projectionMatrix * viewMatrix * vec4(p + r * (position * size), 1.0);
  }
`
const chipFrag = /* glsl */ `
  varying vec3 vColor;
  void main() { gl_FragColor = vec4(vColor, 1.0); }
`

const typeVert = /* glsl */ `
  varying vec2 vUv;
  varying vec2 vPos;
  void main() {
    vUv = uv;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vPos = w.xy;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`
// The name: rows slide independently, letters swell under the cursor, and fast movement
// drags out pink and blue plates like a misregistered print.
const typeFrag = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uPointer, uVel, uPlane;
  uniform float uReveal, uExit, uTime;
  uniform vec3 uInk, uA, uB;
  varying vec2 vUv;
  varying vec2 vPos;

  float ink(vec2 uv) {
    float row = floor((1.0 - uv.y) * 3.0);
    float dir = mod(row, 2.0) < 0.5 ? 1.0 : -1.0;
    float e = clamp(uReveal * 1.5 - row * 0.25, 0.0, 1.0);
    e = 1.0 - pow(1.0 - e, 4.0);
    uv.x += dir * ((1.0 - e) * 1.15 + uExit * uExit * 1.4);
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
    return texture2D(uMap, uv).a;
  }
  void main() {
    vec2 d = vPos - uPointer;
    float g = exp(-dot(d, d) * 0.16);
    vec2 uv = vUv - (d * g * 0.32) / uPlane;
    vec2 drag = uVel * (0.25 + g) / uPlane;
    drag.x += (1.0 - uReveal) * 0.05 + uExit * 0.05;
    float k = ink(uv);
    float a = ink(uv + drag);
    float b = ink(uv + drag * 2.0);
    vec3 col = mix(mix(uB, uA, a), uInk, k);
    float alpha = max(k, max(a, b));
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
  }
`

function shuffled(n) {
  const a = new Uint32Array(n)
  for (let i = 0; i < n; i++) a[i] = i
  for (let i = n - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0
    const t = a[i]
    a[i] = a[j]
    a[j] = t
  }
  return a
}

export function createStage(canvas, { reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace // colours are authored as final sRGB values
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera((2 * Math.atan(HALF_Y / CAM_Z) * 180) / Math.PI, 1, 0.1, 60)
  camera.position.z = CAM_Z

  // ---- chips
  const geo = new THREE.InstancedBufferGeometry()
  const box = new THREE.BoxGeometry(1, 1, 1)
  geo.index = box.index
  geo.setAttribute('position', box.attributes.position)
  geo.setAttribute('normal', box.attributes.normal)
  geo.instanceCount = COUNT
  const attr = (name, size) => {
    const at = new THREE.InstancedBufferAttribute(new Float32Array(COUNT * size), size)
    geo.setAttribute(name, at)
    return at
  }
  const aLoose = attr('aLoose', 3)
  const aPacked = attr('aPacked', 3)
  const aGrid = attr('aGrid', 3)
  const aHello = attr('aHello', 3)
  const aRand = attr('aRand', 4)
  const aKind = attr('aKind', 1)
  const aCovered = attr('aCovered', 1)
  for (let i = 0; i < COUNT * 4; i++) aRand.array[i] = Math.random()
  for (let i = 0; i < COUNT; i++) {
    const r = Math.random()
    aKind.array[i] = r < 0.55 ? 0 : r < 0.82 ? 1 : 2
  }
  // exactly 7% of chips are "uncovered"
  shuffled(COUNT).forEach((id, i) => (aCovered.array[id] = i < COUNT * 0.07 ? 1 : 0))
  const slot = shuffled(COUNT)

  const pointer = new THREE.Vector2(99, 99)
  const U = {
    uPhase: { value: 0 }, uTime: { value: 0 }, uIntro: { value: 0 }, uForce: { value: 0 },
    uGridCell: { value: 0.05 }, uHelloCell: { value: 0.05 }, uBlock: { value: 0.1 }, uThin: { value: 1 },
    uHalf: { value: new THREE.Vector2(8, HALF_Y) }, uPointer: { value: pointer }, uPal: { value: PALETTE },
  }
  const chips = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: chipVert, fragmentShader: chipFrag, uniforms: U }))
  chips.frustumCulled = false
  scene.add(chips)

  // ---- type
  const typeCanvas = document.createElement('canvas')
  let map = null
  const T = {
    uMap: { value: null }, uPointer: { value: pointer }, uVel: { value: new THREE.Vector2() },
    uPlane: { value: new THREE.Vector2(1, 1) }, uReveal: { value: 0 }, uExit: { value: 0 }, uTime: U.uTime,
    uInk: { value: rgb(HEX.ink) }, uA: { value: rgb(HEX.pink) }, uB: { value: rgb(HEX.blue) },
  }
  const type = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({ vertexShader: typeVert, fragmentShader: typeFrag, uniforms: T, transparent: true, depthWrite: false }),
  )
  scene.add(type)

  let W = 1
  let H = 1
  let halfX = 8

  function drawName(rect) {
    const dpr = renderer.getPixelRatio()
    const w = (typeCanvas.width = Math.min(4096, Math.round(rect.width * dpr)))
    const h = (typeCanvas.height = Math.round(rect.height * dpr))
    const c = typeCanvas.getContext('2d')
    const rows = ['SYED', 'SARIB', 'AZIM']
    const gap = h * 0.022
    const rh = (h - gap * 2) / 3
    const stretch = w / 5 / rh > 0.8 ? 'extra-expanded' : 'extra-condensed'
    c.clearRect(0, 0, w, h)
    c.fillStyle = '#000'
    rows.forEach((t, i) => {
      c.font = `900 ${stretch} 300px Anybody, "Arial Black", sans-serif`
      const m = c.measureText(t)
      const tw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight
      const th = m.actualBoundingBoxAscent
      c.save()
      c.translate(0, i * (rh + gap) + rh)
      c.scale(w / tw, rh / th)
      c.fillText(t, m.actualBoundingBoxLeft, 0)
      c.restore()
    })
    map?.dispose()
    map = new THREE.CanvasTexture(typeCanvas)
    map.colorSpace = THREE.NoColorSpace
    map.anisotropy = 4
    T.uMap.value = map
    const px = (HALF_Y * 2) / H
    type.scale.set(rect.width * px, rect.height * px, 1)
    type.position.set((rect.left + rect.width / 2 - W / 2) * px, -(rect.top + rect.height / 2 - H / 2) * px, 0)
    T.uPlane.value.set(type.scale.x, type.scale.y)
  }

  function layout(nameRect) {
    W = canvas.clientWidth
    H = canvas.clientHeight || innerHeight
    renderer.setPixelRatio(Math.min(1.75, devicePixelRatio || 1))
    renderer.setSize(W, H, false)
    camera.aspect = W / H
    camera.updateProjectionMatrix()
    halfX = HALF_Y * camera.aspect
    U.uHalf.value.set(halfX, HALF_Y)
    U.uThin.value = THREE.MathUtils.clamp(halfX / 7, 0.35, 1)
    const upper = HALF_Y * 0.32 // formations sit in the upper part; copy goes below

    // block of weights: 50 x 40 x 10
    const block = Math.min((halfX * 1.25) / 50, 0.112)
    U.uBlock.value = block
    // coverage map, squarer on narrow screens
    const cols = camera.aspect > 1 ? 250 : 125
    const rows = COUNT / cols
    const cell = Math.min((halfX * 1.84) / cols, (HALF_Y * 1.02) / rows)
    U.uGridCell.value = cell
    for (let i = 0; i < COUNT; i++) {
      const x = (i % 50) - 24.5
      const y = (Math.floor(i / 50) % 40) - 19.5
      const z = Math.floor(i / 2000) - 4.5
      aLoose.setXYZ(i, x * block * 1.05, y * block * 1.05, z * block * 3.4)
      aPacked.setXYZ(i, x * block * 0.44, y * block * 0.44, z * block * 0.44)
      const g = slot[i]
      aGrid.setXYZ(i, ((g % cols) - (cols - 1) / 2) * cell, ((rows - 1) / 2 - Math.floor(g / cols)) * cell + upper, 0)
    }
    aLoose.needsUpdate = aPacked.needsUpdate = aGrid.needsUpdate = true

    // "HELLO" sampled from canvas type
    const tc = document.createElement('canvas')
    const wide = camera.aspect > 1
    tc.width = 600
    tc.height = 170
    const c = tc.getContext('2d', { willReadFrequently: true })
    c.font = '900 extra-expanded 160px Anybody, "Arial Black", sans-serif'
    const m = c.measureText('HELLO')
    c.scale(600 / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight), 170 / m.actualBoundingBoxAscent)
    c.fillText('HELLO', m.actualBoundingBoxLeft, m.actualBoundingBoxAscent)
    const data = c.getImageData(0, 0, 600, 170).data
    const on = []
    for (let y = 0; y < 170; y++) for (let x = 0; x < 600; x++) if (data[(y * 600 + x) * 4 + 3] > 128) on.push(x, y)
    const span = halfX * 1.86
    const s = span / 600
    // never taller than the space above the contact links
    const sy = Math.min(s * (wide ? 1 : 1.5), (HALF_Y * 0.8) / 170)
    U.uHelloCell.value = Math.sqrt(s * sy) * 1.7
    const top = HALF_Y - (84 / H) * HALF_Y * 2 - 85 * sy
    for (let i = 0; i < COUNT; i++) {
      const k = ((Math.random() * on.length) / 2) | 0
      aHello.setXYZ(i, (on[k * 2] - 300) * s, (85 - on[k * 2 + 1]) * sy + top, (Math.random() - 0.5) * 0.7)
    }
    aHello.needsUpdate = true
    if (nameRect) drawName(nameRect)
  }

  // ---- pointer
  const target = new THREE.Vector2(99, 99)
  const prev = new THREE.Vector2(99, 99)
  let force = 0
  const onMove = (e) => {
    const px = (HALF_Y * 2) / H
    const x = (e.clientX - W / 2) * px
    const y = -(e.clientY - canvas.getBoundingClientRect().top - H / 2) * px
    if (target.x > 90) {
      pointer.set(x, y)
      prev.copy(pointer)
    }
    target.set(x, y)
    force = Math.min(1.5, force + 0.12)
  }
  if (!reduced) addEventListener('pointermove', onMove, { passive: true })

  let time = 0
  function render(dt) {
    if (!reduced) time += dt
    U.uTime.value = time
    if (target.x < 90) {
      pointer.lerp(target, 1 - Math.exp(-dt * 9))
      const v = T.uVel.value
      v.x += ((pointer.x - prev.x) * 1.6 - v.x) * Math.min(1, dt * 10)
      v.y += ((pointer.y - prev.y) * 1.6 - v.y) * Math.min(1, dt * 10)
      v.clampLength(0, 0.9)
      prev.copy(pointer)
    }
    force = Math.max(0.45, force - dt * 1.2)
    U.uForce.value = target.x < 90 ? force : 0
    U.uPhase.value = state.contact ? 5 : state.phase
    U.uIntro.value = state.reveal
    T.uReveal.value = state.reveal
    T.uExit.value = state.exit
    type.visible = !state.contact && state.exit < 0.99
    renderer.render(scene, camera)
  }

  return {
    layout,
    render,
    dispose() {
      removeEventListener('pointermove', onMove)
      map?.dispose()
      geo.dispose()
      chips.material.dispose()
      type.material.dispose()
      renderer.dispose()
    },
  }
}
