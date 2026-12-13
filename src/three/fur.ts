/**
 * Procedural fur & feather skin generation.
 *
 * Every creature body is skinned with three canvas-generated maps — a colour
 * map with coat gradients, species markings and thousands of individual fur
 * strands, a bump map of the strand grooves, and a normal map derived from
 * that bump data — so fur reads as textured and fuzzy instead of smooth
 * plastic. Textures are cached per species+coat and shared across pets.
 */
import * as THREE from 'three'
import type { Coat } from '@/game/fixtures'

export type Marking =
  | { kind: 'spots'; color: string; count: number; radius: [number, number] }
  | { kind: 'rosettes'; color: string; count: number }
  | { kind: 'stripes'; color: string; count: number }
  | { kind: 'saddle'; color: string }
  | { kind: 'mask'; color: string }
  | { kind: 'tearMarks'; color: string }

export interface FurOptions {
  coat: Coat
  markings?: Marking[]
  strand?: 'fur' | 'feather'
  /** mask / tear marks are face features and only paint the head map */
  seed?: number
}

export interface FurMap {
  map: THREE.CanvasTexture
  bumpMap: THREE.CanvasTexture
  normalMap: THREE.CanvasTexture
}

const SIZE = 512

/* ------------------------------------------------------------- utilities */

/** Deterministic PRNG so each coat always generates the identical skin. */
function mulberry(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const hex = (c: string) => new THREE.Color(c)
const mix = (a: THREE.Color, b: THREE.Color, t: number) =>
  a.clone().lerp(b, t)
const css = (c: THREE.Color) => `#${c.getHexString()}`

function canvas() {
  const c = document.createElement('canvas')
  c.width = c.height = SIZE
  const ctx = c.getContext('2d')!
  return { c, ctx }
}

/* ------------------------------------------------------------ base coats */

/**
 * Coat gradient across the body: the shared map is wrapped cylindrically
 * (u = around the torso with the spine seam at u=0/1, belly at u=0.5, and
 * v = tail to head), so shading is a function of u.
 */
function paintCoat(
  ctx: CanvasRenderingContext2D,
  coat: Coat,
  rand: () => number,
) {
  const base = hex(coat.primary)
  const belly = hex(coat.secondary)
  const dark = base.clone().multiplyScalar(0.72)

  for (let x = 0; x < SIZE; x++) {
    const u = x / SIZE
    // distance from the belly line (u = 0.5), 0 at belly, 1 at the spine
    const d = Math.min(Math.abs(u - 0.5) * 2, 1)
    const bellyMix = Math.pow(1 - d, 2.4) * 0.8
    const dorsalMix = Math.pow(d, 3) * 0.45
    const col = mix(mix(base, belly, bellyMix), dark, dorsalMix)
    ctx.fillStyle = css(col)
    ctx.fillRect(x, 0, 1, SIZE)
  }

  // soft organic mottling so no two areas read as flat fill
  for (let i = 0; i < 240; i++) {
    const r = 8 + rand() * 40
    const light = rand() > 0.5
    const cx = rand() * SIZE
    const cy = rand() * SIZE
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
    g.addColorStop(
      0,
      light ? 'rgba(255,244,220,0.055)' : 'rgba(20,12,6,0.05)',
    )
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()
  }
}

/* ------------------------------------------------------------- markings */

function paintMarkings(
  ctx: CanvasRenderingContext2D,
  marks: Marking[],
  rand: () => number,
) {
  const drawSpot = (x: number, y: number, r: number, color: string) => {
    ctx.fillStyle = color
    ctx.beginPath()
    for (let k = 0; k < 3; k++) {
      const a = rand() * Math.PI * 2
      const rr = r * (0.55 + rand() * 0.5)
      ctx.moveTo(x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4)
      ctx.arc(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3, rr, 0, Math.PI * 2)
    }
    ctx.fill()
  }

  for (const m of marks) {
    if (m.kind === 'spots') {
      const col = css(hex(m.color))
      for (let i = 0; i < m.count; i++) {
        drawSpot(rand() * SIZE, rand() * SIZE, m.radius[0] + rand() * (m.radius[1] - m.radius[0]), col)
      }
    } else if (m.kind === 'rosettes') {
      ctx.strokeStyle = css(hex(m.color))
      for (let i = 0; i < m.count; i++) {
        const x = rand() * SIZE
        const y = rand() * SIZE
        const r = 5 + rand() * 7
        ctx.lineWidth = 2.2 + rand() * 1.6
        ctx.beginPath()
        const segs = 5
        for (let s = 0; s <= segs; s++) {
          const a = (s / segs) * Math.PI * 1.55 + rand() * 0.3
          const rr = r * (0.7 + rand() * 0.5)
          const px = x + Math.cos(a) * rr
          const py = y + Math.sin(a) * rr * 1.25
          if (s === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.stroke()
        if (rand() > 0.6) drawSpot(x, y, r * 0.4, ctx.strokeStyle as string)
      }
    } else if (m.kind === 'stripes') {
      ctx.strokeStyle = css(hex(m.color))
      for (let i = 0; i < m.count; i++) {
        // bands hang down the flanks from the spine (u near 0/1)
        const side = rand() > 0.5
        let x = side ? rand() * SIZE * 0.3 : SIZE - rand() * SIZE * 0.3
        ctx.lineWidth = 2.5 + rand() * 3
        ctx.beginPath()
        ctx.moveTo(x, -10)
        for (let y = 0; y <= SIZE + 10; y += 14) {
          x += (rand() - 0.5) * 6
          ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
    } else if (m.kind === 'saddle') {
      const g = ctx.createLinearGradient(0, SIZE * 0.18, 0, SIZE * 0.78)
      const col = hex(m.color)
      g.addColorStop(0, 'rgba(0,0,0,0)')
      g.addColorStop(0.3, css(col) + 'e6')
      g.addColorStop(0.7, css(col) + 'e6')
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, SIZE * 0.18, SIZE, SIZE * 0.6)
    }
  }
}

/** Face-only markings painted on the head map (face centred at u = 0.5). */
function paintFace(
  ctx: CanvasRenderingContext2D,
  marks: Marking[],
  rand: () => number,
) {
  for (const m of marks) {
    if (m.kind === 'mask') {
      const cx = SIZE * 0.5
      const cy = SIZE * 0.56
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, SIZE * 0.34)
      const col = hex(m.color)
      g.addColorStop(0, css(col) + 'dd')
      g.addColorStop(0.65, css(col) + 'aa')
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, SIZE, SIZE)
    } else if (m.kind === 'tearMarks') {
      // two dark curved lines from the inner eye corners down the muzzle
      ctx.strokeStyle = css(hex(m.color))
      ctx.lineCap = 'round'
      for (const side of [-1, 1]) {
        ctx.lineWidth = 3.4
        ctx.beginPath()
        let x = SIZE * 0.5 + side * SIZE * 0.065
        let y = SIZE * 0.5
        ctx.moveTo(x, y)
        for (let i = 0; i < 9; i++) {
          x += side * (1.6 + rand() * 1.8)
          y += SIZE * 0.032
          ctx.lineTo(x, y)
        }
        ctx.lineWidth *= 0.55
        ctx.stroke()
      }
    }
  }
}

/* --------------------------------------------------------------- strands */

function paintStrands(
  ctx: CanvasRenderingContext2D,
  rand: () => number,
  mode: 'fur' | 'feather',
  grooves: boolean,
) {
  const count = mode === 'fur' ? 3600 : 1500
  for (let i = 0; i < count; i++) {
    const x = rand() * SIZE
    const y = rand() * SIZE
    const len = mode === 'fur' ? 7 + rand() * 12 : 20 + rand() * 30
    const angle =
      mode === 'fur'
        ? -Math.PI / 2 + (rand() - 0.5) * 0.9
        : (rand() - 0.5) * 1.6 + (x < SIZE / 2 ? 0.4 : -0.4)
    const dx = Math.cos(angle) * len
    const dy = Math.sin(angle) * len
    const curve = (rand() - 0.5) * len * 0.55
    const alpha = grooves ? 0.22 + rand() * 0.16 : 0.035 + rand() * 0.05
    // alternate between highlight and shadow strands
    const light = grooves ? false : rand() > 0.42
    ctx.strokeStyle = grooves
      ? `rgba(0,0,0,${alpha})`
      : light
        ? `rgba(255,246,225,${alpha})`
        : `rgba(18,10,4,${alpha * 0.8})`
    ctx.lineWidth = 1
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + dx / 2 + curve, y + dy / 2, x + dx, y + dy)
    ctx.stroke()
    if (grooves && rand() > 0.3) {
      // light ridge hugging each groove sells the embossed fur grain
      ctx.strokeStyle = `rgba(255,255,255,${0.1 + rand() * 0.12})`
      ctx.beginPath()
      ctx.moveTo(x + 1.2, y)
      ctx.quadraticCurveTo(x + dx / 2 + curve + 1.2, y + dy / 2, x + dx + 1.2, y + dy)
      ctx.stroke()
    }
  }
}

/** Derive a tangent-space normal map from the groove (bump) canvas. */
function normalFromBump(bump: HTMLCanvasElement, strength: number) {
  const ctx = bump.getContext('2d')!
  const src = ctx.getImageData(0, 0, SIZE, SIZE)
  const out = ctx.createImageData(SIZE, SIZE)
  const h = (x: number, y: number) =>
    src.data[((y + SIZE) % SIZE) * SIZE + ((x + SIZE) % SIZE) * 4] / 255
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const dx =
        (h(x + 1, y - 1) + 2 * h(x + 1, y) + h(x + 1, y + 1) -
          (h(x - 1, y - 1) + 2 * h(x - 1, y) + h(x - 1, y + 1))) * strength
      const dy =
        (h(x + 1, y + 1) + 2 * h(x, y + 1) + h(x - 1, y + 1) -
          (h(x + 1, y - 1) + 2 * h(x, y - 1) + h(x - 1, y - 1))) * strength
      const nx = -dx
      const ny = dy
      const nz = 1
      const l = Math.hypot(nx, ny, nz)
      const i = (y * SIZE + x) * 4
      out.data[i] = ((nx / l) * 0.5 + 0.5) * 255
      out.data[i + 1] = ((ny / l) * 0.5 + 0.5) * 255
      out.data[i + 2] = ((nz / l) * 0.5 + 0.5) * 255
      out.data[i + 3] = 255
    }
  }
  const { c } = canvas()
  c.getContext('2d')!.putImageData(out, 0, 0)
  return c
}

function toTexture(c: HTMLCanvasElement, srgb: boolean) {
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 4
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  return t
}

/* ------------------------------------------------------------- assembly */

function buildFurMap(opts: FurOptions): FurMap {
  const rand = mulberry(opts.seed ?? 7)
  const mode = opts.strand ?? 'fur'

  const color = canvas()
  paintCoat(color.ctx, opts.coat, rand)
  const bodyMarks = (opts.markings ?? []).filter((m) => m.kind !== 'mask' && m.kind !== 'tearMarks')
  paintMarkings(color.ctx, bodyMarks, rand)
  paintStrands(color.ctx, rand, mode, false)

  const bump = canvas()
  bump.ctx.fillStyle = '#808080'
  bump.ctx.fillRect(0, 0, SIZE, SIZE)
  paintStrands(bump.ctx, rand, mode, true)

  const normal = canvas()
  normal.ctx.drawImage(normalFromBump(bump.c, mode === 'fur' ? 2.4 : 1.6), 0, 0)

  return {
    map: toTexture(color.c, true),
    bumpMap: toTexture(bump.c, false),
    normalMap: toTexture(normal.c, false),
  }
}

function buildHeadMap(opts: FurOptions): FurMap {
  const rand = mulberry((opts.seed ?? 7) + 991)
  const map = buildFurMap({ ...opts, markings: [] })
  const color = map.map.image as HTMLCanvasElement
  const ctx = color.getContext('2d')!
  paintFace(ctx, opts.markings ?? [], rand)
  map.map.needsUpdate = true
  return map
}

const cache = new Map<string, FurMap>()

/** Cached skin for a body region ('body' | 'head'). */
export function furMapFor(key: string, opts: FurOptions, region: 'body' | 'head'): FurMap {
  const k = `${key}|${region}`
  let m = cache.get(k)
  if (!m) {
    m = region === 'head' ? buildHeadMap(opts) : buildFurMap(opts)
    cache.set(k, m)
  }
  return m
}

/* -------------------------------------------------------------- material */

export interface FurMaterialOpts {
  gloss?: number
  exotic?: boolean
  metalness?: number
  bumpScale?: number
}

export function furMaterial(
  fur: FurMap,
  coat: Coat,
  o: FurMaterialOpts = {},
): THREE.MeshPhysicalMaterial {
  const gloss = o.gloss ?? 0
  return new THREE.MeshPhysicalMaterial({
    map: fur.map,
    bumpMap: fur.bumpMap,
    bumpScale: o.bumpScale ?? 0.5,
    normalMap: fur.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    color: '#ffffff',
    roughness: 0.86 - gloss * 0.3,
    metalness: o.metalness ?? (coat.exotic && coat.id === 'gilded' ? 0.3 : 0),
    sheen: 1,
    sheenColor: new THREE.Color(coat.sheen),
    sheenRoughness: 0.5,
    clearcoat: gloss * 0.3 + (coat.exotic ? 0.25 : 0),
    clearcoatRoughness: 0.55,
  })
}

/* ------------------------------------------------------------ eye skins */

const eyeCache = new Map<string, THREE.CanvasTexture>()

/** Iris with a round (canid) or slit (feline) pupil, facing +z on the map. */
export function eyeTexture(iris: string, slit: boolean): THREE.CanvasTexture {
  const key = `${iris}|${slit}`
  let t = eyeCache.get(key)
  if (t) return t
  const S = 128
  const c = document.createElement('canvas')
  c.width = c.height = S
  const ctx = c.getContext('2d')!
  // sclera is never really visible in animals — the whole ball is iris
  const g = ctx.createRadialGradient(S / 2, S / 2, 4, S / 2, S / 2, S / 2)
  g.addColorStop(0, '#3a230c')
  g.addColorStop(0.35, iris)
  g.addColorStop(1, '#120a04')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, S, S)
  for (let i = 0; i < 46; i++) {
    ctx.strokeStyle = `rgba(255,220,140,${0.05 + Math.random() * 0.1})`
    ctx.lineWidth = 1
    ctx.beginPath()
    const a = Math.random() * Math.PI * 2
    ctx.moveTo(S / 2, S / 2)
    ctx.lineTo(S / 2 + (Math.cos(a) * S) / 2, S / 2 + (Math.sin(a) * S) / 2)
    ctx.stroke()
  }
  ctx.fillStyle = '#0a0705'
  ctx.beginPath()
  if (slit) ctx.ellipse(S / 2, S / 2, S * 0.045, S * 0.24, 0, 0, Math.PI * 2)
  else ctx.arc(S / 2, S / 2, S * 0.11, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.85)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(S / 2, S / 2, S * 0.44, 0, Math.PI * 2)
  ctx.stroke()
  t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  eyeCache.set(key, t)
  return t
}
