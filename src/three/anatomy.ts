/**
 * High-detail sculpted creature anatomy.
 *
 * Bodies are organic BufferGeometry (superellipse ribcage rings with spine
 * arch, chest keel and waist tuck), limbs are sheared lathe pieces with
 * anatomical bulges and articulated hip/knee/ankle pivots, and heads are
 * displaced-sphere skulls with sculpted brows, cheeks and muzzles. No part
 * of the builder falls back to plain capsules or cylinders.
 */
import * as THREE from 'three'
import type { SpeciesId } from '@/game/fixtures'
import { type Marking } from './fur'

/* ------------------------------------------------------- smooth profiles */

type Key = [number, number]

/** Cosine-smoothed 1D profile through control keys. */
export function smoothProfile(keys: Key[], t: number): number {
  if (t <= keys[0][0]) return keys[0][1]
  if (t >= keys[keys.length - 1][0]) return keys[keys.length - 1][1]
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i]
    const [t1, v1] = keys[i + 1]
    if (t >= t0 && t <= t1) {
      const k = 0.5 - 0.5 * Math.cos(((t - t0) / (t1 - t0)) * Math.PI)
      return v0 + (v1 - v0) * k
    }
  }
  return keys[keys.length - 1][1]
}

/* ---------------------------------------------------------------- torso */

export interface TorsoSpec {
  length: number
  rx: number
  ry: number
  /** rear bulge (haunches) multiplier */
  haunch: number
  /** chest keel multiplier */
  chest: number
  /** how much the belly tucks at the waist (0 flat, 1 greyhound) */
  waist: number
  /** dorsal arch in v units */
  arch: number
  /** superellipse exponent — bigger = boxier muscle, smaller = rounder */
  fullness: number
  rings?: number
  around?: number
}

/**
 * Organic ribcage: rings of superellipse cross-sections swept along the
 * spine with per-station width/height/offset, plus a keel line along the
 * sternum so the chest reads as a bone structure, not a balloon.
 */
export function torsoGeometry(s: TorsoSpec): THREE.BufferGeometry {
  const rings = s.rings ?? 36
  const around = s.around ?? 24
  const half = s.length / 2
  const pos: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  const e = 2 / s.fullness

  for (let i = 0; i <= rings; i++) {
    const t = i / rings // 0 = rump, 1 = shoulders
    const z = -half + t * s.length
    const bulge =
      1 +
      s.haunch * Math.exp(-Math.pow((t - 0.14) / 0.3, 2)) +
      s.chest * Math.exp(-Math.pow((t - 0.82) / 0.26, 2))
    const tuck = 1 - s.waist * 0.35 * Math.exp(-Math.pow((t - 0.5) / 0.2, 2))
    const rx = s.rx * bulge * tuck
    const ry = s.ry * (1 + (s.haunch * 0.6) * Math.exp(-Math.pow((t - 0.14) / 0.3, 2)))
    const y =
      s.ry * s.arch * (Math.sin(t * Math.PI) * 0.4 - (1 - t) * 0.18) +
      s.ry * 0.12 * Math.exp(-Math.pow((t - 0.8) / 0.2, 2))

    for (let j = 0; j <= around; j++) {
      const th = (j / around) * Math.PI * 2
      const c = Math.cos(th)
      const si = Math.sin(th)
      const x = rx * Math.sign(c) * Math.pow(Math.abs(c), e)
      const yy = ry * Math.sign(si) * Math.pow(Math.abs(si), e)
      // sternum keel: pull the ventral line down at the chest
      const keel =
        -Math.max(0, si) * s.ry * 0.3 * s.chest * Math.exp(-Math.pow((t - 0.82) / 0.22, 2))
      pos.push(x, y + yy + keel, z)
      uv.push(j / around, t)
    }
  }
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < around; j++) {
      const a = i * (around + 1) + j
      const b = a + around + 1
      idx.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

/* ----------------------------------------------------------------- limbs */

export interface LimbSpec {
  length: number
  /** radius profile keys: [t, r] from pivot (0) to joint (1) */
  radii: Key[]
  /** lateral shear along the limb — sculpted bend baked into the lathe */
  bend?: [number, number] // [t peak, z offset at peak] in limb-radius units
  around?: number
}

/** A tapered, bowed lathe limb hanging down -Y from its pivot group. */
export function limbGeometry(spec: LimbSpec): THREE.BufferGeometry {
  const steps = 20
  const around = spec.around ?? 16
  const pos: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  const bendT = spec.bend?.[0] ?? 0.5
  const bendAmp = (spec.bend?.[1] ?? 0) * smoothProfile(spec.radii, bendT)

  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const r = smoothProfile(spec.radii, t)
    const bump = t < bendT ? t / bendT : (1 - t) / (1 - bendT)
    const z = bendAmp * bump
    for (let j = 0; j <= around; j++) {
      const th = (j / around) * Math.PI * 2
      pos.push(
        r * Math.cos(th) * (1 + 0.12 * Math.abs(Math.sin(th))),
        -t * spec.length,
        z + r * Math.sin(th),
      )
      uv.push(j / around, t)
    }
  }
  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < around; j++) {
      const a = i * (around + 1) + j
      const b = a + around + 1
      idx.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

/** Sphere joint that visually caps and blends two limb segments. */
export function joint(r: number): THREE.BufferGeometry {
  return new THREE.SphereGeometry(r, 14, 12)
}

/* ------------------------------------------------------------------ paws */

/** Sculpted paw: flattened sole pad, four toe knuckles and claws. */
export function pawGroup(
  r: number,
  mats: { sole: THREE.Material; toe: THREE.Material; claw: THREE.Material },
): THREE.Group {
  const g = new THREE.Group()
  const sole = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mats.sole)
  sole.scale.set(1.05, 0.5, 1.25)
  sole.position.y = r * 0.42
  g.add(sole)
  for (let i = 0; i < 4; i++) {
    const toe = new THREE.Mesh(new THREE.SphereGeometry(r * 0.34, 10, 8), mats.toe)
    toe.scale.set(0.85, 0.6, 1.05)
    toe.position.set(-r * 0.62 + i * r * 0.42, r * 0.5, r * 0.72)
    g.add(toe)
    const claw = new THREE.Mesh(new THREE.ConeGeometry(r * 0.12, r * 0.3, 6), mats.claw)
    claw.rotation.x = Math.PI / 2 + 0.5
    claw.position.set(toe.position.x, r * 0.4, r * 1.02)
    g.add(claw)
  }
  return g
}

/* ------------------------------------------------------------------ head */

export interface HeadSpec {
  r: number
  skull: 'apple' | 'feline' | 'canine' | 'round'
  muzzleLen: number
  muzzleR: number
  eyeSize: number
  eyeSpread: number
  slitPupil: boolean
  iris: string
  ear: 'pointed' | 'floppy' | 'round' | 'tufted'
  earSize: number
  jaw: 'canid' | 'feline' | 'small'
}

/** Radial gaussian bump on a sphere's surface — sculpts brows and cheeks. */
function bumpSurface(
  geo: THREE.BufferGeometry,
  center: THREE.Vector3,
  radius: number,
  amp: number,
) {
  const p = geo.getAttribute('position') as THREE.BufferAttribute
  const v = new THREE.Vector3()
  const d = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    d.copy(v).sub(center)
    const k = Math.exp(-Math.pow(d.length() / radius, 2))
    if (k > 0.001) {
      v.addScaledVector(d.normalize(), amp * k)
      p.setXYZ(i, v.x, v.y, v.z)
    }
  }
}

/**
 * Skull dome: a sphere whose vertices are sculpted per species — apple
 * domes, feline cheekbones, brow ridges and occipital tapers.
 */
export function skullGeometry(spec: HeadSpec): THREE.BufferGeometry {
  const r = spec.r
  const geo = new THREE.SphereGeometry(r, 40, 28)
  const c = new THREE.Vector3()
  switch (spec.skull) {
    case 'apple': {
      bumpSurface(geo, new THREE.Vector3(0, r * 0.55, r * 0.3), r * 0.9, r * 0.32)
      bumpSurface(geo, new THREE.Vector3(0, r * 0.1, r * 0.75), r * 0.5, r * 0.12)
      bumpSurface(geo, new THREE.Vector3(0, -r * 0.9, 0), r * 0.7, -r * 0.14)
      break
    }
    case 'feline': {
      bumpSurface(geo, new THREE.Vector3(-r * 0.75, -r * 0.25, r * 0.2), r * 0.6, r * 0.22)
      bumpSurface(geo, new THREE.Vector3(r * 0.75, -r * 0.25, r * 0.2), r * 0.6, r * 0.22)
      bumpSurface(geo, new THREE.Vector3(-r * 0.4, r * 0.4, r * 0.5), r * 0.35, r * 0.1)
      bumpSurface(geo, new THREE.Vector3(r * 0.4, r * 0.4, r * 0.5), r * 0.35, r * 0.1)
      bumpSurface(geo, new THREE.Vector3(0, r * 0.3, -r * 0.8), r * 0.6, -r * 0.1)
      break
    }
    case 'canine': {
      bumpSurface(geo, new THREE.Vector3(-r * 0.45, r * 0.42, r * 0.55), r * 0.4, r * 0.12)
      bumpSurface(geo, new THREE.Vector3(r * 0.45, r * 0.42, r * 0.55), r * 0.4, r * 0.12)
      bumpSurface(geo, new THREE.Vector3(0, -r * 0.7, -r * 0.4), r * 0.8, -r * 0.1)
      break
    }
    case 'round':
      break
  }
  geo.computeVertexNormals()

  // remap UVs so the face is deterministic: face centre lands at u = 0.5
  const p = geo.getAttribute('position') as THREE.BufferAttribute
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) {
    c.set(p.getX(i), p.getY(i), p.getZ(i))
    uv.setXY(i, Math.atan2(c.x, c.z) / (Math.PI * 2) + 0.5, uv.getY(i))
  }
  return geo
}

/** Tapered muzzle bridge with a rounded tip, pointing +Z. */
export function muzzleGeometry(spec: HeadSpec): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(spec.muzzleR * 0.75, 0),
    new THREE.Vector2(spec.muzzleR * 0.95, -spec.muzzleLen * 0.18),
    new THREE.Vector2(spec.muzzleR * 0.78, -spec.muzzleLen * 0.66),
    new THREE.Vector2(spec.muzzleR * 0.4, -spec.muzzleLen * 0.95),
    new THREE.Vector2(0.01, -spec.muzzleLen),
  ]
  const g = new THREE.LatheGeometry(pts, 20)
  g.rotateX(-Math.PI / 2)
  g.computeVertexNormals()
  return g
}

/** Lower jaw: half-round mandible cradled under the muzzle. */
export function jawGeometry(spec: HeadSpec): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(spec.muzzleR * 0.7, 0),
    new THREE.Vector2(spec.muzzleR * 0.62, -spec.muzzleLen * 0.45),
    new THREE.Vector2(spec.muzzleR * 0.3, -spec.muzzleLen * 0.8),
    new THREE.Vector2(0.01, -spec.muzzleLen * 0.85),
  ]
  const g = new THREE.LatheGeometry(pts, 14, Math.PI, Math.PI)
  g.rotateX(-Math.PI / 2)
  g.computeVertexNormals()
  return g
}

/** 2D ear outline extruded with a soft bevel and an inner-ear flap. */
export function earGroup(
  kind: HeadSpec['ear'],
  size: number,
  mats: { outer: THREE.Material; inner: THREE.Material },
): THREE.Group {
  const g = new THREE.Group()
  const s = new THREE.Shape()
  if (kind === 'pointed' || kind === 'tufted') {
    s.moveTo(-size * 0.5, 0)
    s.quadraticCurveTo(-size * 0.42, size * 0.4, -size * 0.12, size * 0.92)
    s.quadraticCurveTo(0, size * 1.06, size * 0.12, size * 0.92)
    s.quadraticCurveTo(size * 0.42, size * 0.4, size * 0.5, 0)
    s.quadraticCurveTo(0, size * 0.18, -size * 0.5, 0)
  } else if (kind === 'floppy') {
    s.moveTo(-size * 0.34, 0)
    s.quadraticCurveTo(-size * 0.42, -size * 0.7, -size * 0.1, -size * 1.0)
    s.quadraticCurveTo(size * 0.34, -size * 0.9, size * 0.3, -size * 0.2)
    s.quadraticCurveTo(size * 0.28, 0, -size * 0.34, 0)
  } else {
    s.absarc(0, 0, size * 0.5, 0, Math.PI * 2, false)
  }
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: size * 0.16,
    bevelEnabled: true,
    bevelSize: size * 0.1,
    bevelThickness: size * 0.08,
    bevelSegments: 3,
    curveSegments: 12,
  })
  geo.translate(0, 0, -size * 0.08)
  const outer = new THREE.Mesh(geo, mats.outer)
  g.add(outer)

  const innerShape = new THREE.Shape()
  if (kind === 'pointed' || kind === 'tufted') {
    innerShape.moveTo(-size * 0.28, size * 0.1)
    innerShape.quadraticCurveTo(0, size * 0.45, size * 0.28, size * 0.1)
    innerShape.quadraticCurveTo(0, size * 0.18, -size * 0.28, size * 0.1)
  } else if (kind === 'floppy') {
    innerShape.absarc(0, -size * 0.35, size * 0.22, 0, Math.PI * 2, false)
  } else {
    innerShape.absarc(0, 0, size * 0.3, 0, Math.PI * 2, false)
  }
  const innerGeo = new THREE.ExtrudeGeometry(innerShape, {
    depth: size * 0.06,
    bevelEnabled: false,
    curveSegments: 10,
  })
  const inner = new THREE.Mesh(innerGeo, mats.inner)
  inner.position.z = size * 0.1
  g.add(inner)

  if (kind === 'tufted') {
    for (let i = -1; i <= 1; i++) {
      const tuft = new THREE.Mesh(
        new THREE.ConeGeometry(size * 0.06, size * 0.3, 5),
        mats.outer,
      )
      tuft.position.set(i * size * 0.1, size * 1.02, 0)
      tuft.rotation.z = i * 0.3
      g.add(tuft)
    }
  }
  return g
}

/* -------------------------------------------------------------- nostrils */

/** Small dark nose pad with two nostril dents, at the muzzle tip. */
export function noseGroup(r: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group()
  const pad = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat)
  pad.scale.set(1.25, 0.7, 0.65)
  g.add(pad)
  return g
}

/* ---------------------------------------------------------------- recipes */

export interface CreatureRecipe {
  shoulder: number
  torso: TorsoSpec
  neckLen: number
  neckR: number
  head: HeadSpec
  legR: number
  legX: number
  frontZ: number
  rearZ: number
  hindBulge: number
  tailLen: number
  tailR: number
  tailSegs: number
  tailCarry: number
  tailTuft: number
  markings: Marking[]
  strandScale: number
  gaitFreq: number
  labelH: number
}

const felineIris = '#c98a2e'
const canidIris = '#7a4a1e'

function baseRecipe(o: Partial<CreatureRecipe> & { shoulder: number; torso: TorsoSpec; head: HeadSpec }): CreatureRecipe {
  const r: CreatureRecipe = {
    shoulder: o.shoulder,
    torso: o.torso,
    head: o.head,
    neckLen: o.torso.rx * 0.9,
    neckR: o.torso.rx * 0.62,
    legR: o.torso.rx * 0.28,
    legX: o.torso.rx * 0.6,
    frontZ: o.torso.length * 0.32,
    rearZ: -o.torso.length * 0.32,
    hindBulge: 1,
    tailLen: o.torso.length * 0.7,
    tailR: o.torso.rx * 0.2,
    tailSegs: 5,
    tailCarry: 1.9,
    tailTuft: 0,
    markings: [],
    strandScale: 1,
    gaitFreq: 10,
    labelH: o.shoulder + o.head.r * 2.2,
  }
  for (const [k, v] of Object.entries(o)) {
    if (v !== undefined) (r as unknown as Record<string, unknown>)[k] = v
  }
  return r
}

/** Species-specific anatomical recipes. Unknown ids fall back by plan. */
const RECIPES: Partial<Record<SpeciesId, CreatureRecipe>> = {
  golden: baseRecipe({
    shoulder: 0.56,
    torso: { length: 0.6, rx: 0.17, ry: 0.15, haunch: 0.12, chest: 0.3, waist: 0.35, arch: 0.16, fullness: 2.2 },
    head: { r: 0.145, skull: 'canine', muzzleLen: 0.14, muzzleR: 0.062, eyeSize: 0.018, eyeSpread: 0.06, slitPupil: false, iris: canidIris, ear: 'floppy', earSize: 0.1, jaw: 'canid' },
    tailLen: 0.36,
    tailR: 0.036,
    tailCarry: 2.3,
  }),
  'German Shepherd': baseRecipe({
    shoulder: 0.68,
    torso: { length: 0.7, rx: 0.17, ry: 0.15, haunch: 0.2, chest: 0.4, waist: 0.6, arch: 0.2, fullness: 2.3 },
    neckLen: 0.16,
    head: { r: 0.14, skull: 'canine', muzzleLen: 0.17, muzzleR: 0.056, eyeSize: 0.016, eyeSpread: 0.058, slitPupil: false, iris: canidIris, ear: 'pointed', earSize: 0.115, jaw: 'canid' },
    legR: 0.042,
    tailLen: 0.44,
    tailR: 0.036,
    tailCarry: 2.6,
    gaitFreq: 11,
    markings: [{ kind: 'saddle', color: '#3d2d1c' }],
  }),
  poodle: baseRecipe({
    shoulder: 0.6,
    torso: { length: 0.58, rx: 0.16, ry: 0.15, haunch: 0.15, chest: 0.32, waist: 0.4, arch: 0.16, fullness: 2.0 },
    head: { r: 0.135, skull: 'round', muzzleLen: 0.14, muzzleR: 0.05, eyeSize: 0.017, eyeSpread: 0.055, slitPupil: false, iris: canidIris, ear: 'floppy', earSize: 0.13, jaw: 'canid' },
    tailLen: 0.32,
    tailR: 0.03,
    tailTuft: 1.6,
    strandScale: 1.7,
  }),
  Chihuahua: baseRecipe({
    shoulder: 0.3,
    torso: { length: 0.26, rx: 0.1, ry: 0.09, haunch: 0.14, chest: 0.24, waist: 0.3, arch: 0.14, fullness: 2.0 },
    neckLen: 0.07,
    head: { r: 0.118, skull: 'apple', muzzleLen: 0.055, muzzleR: 0.042, eyeSize: 0.024, eyeSpread: 0.05, slitPupil: false, iris: canidIris, ear: 'pointed', earSize: 0.125, jaw: 'small' },
    legR: 0.026,
    frontZ: 0.09,
    rearZ: -0.09,
    tailLen: 0.2,
    tailR: 0.018,
    tailCarry: 1.1,
    gaitFreq: 13,
    labelH: 0.52,
  }),
  mainecoon: baseRecipe({
    shoulder: 0.42,
    torso: { length: 0.52, rx: 0.135, ry: 0.125, haunch: 0.14, chest: 0.26, waist: 0.3, arch: 0.14, fullness: 2.0 },
    head: { r: 0.115, skull: 'feline', muzzleLen: 0.06, muzzleR: 0.052, eyeSize: 0.02, eyeSpread: 0.046, slitPupil: true, iris: '#b8860b', ear: 'tufted', earSize: 0.1, jaw: 'feline' },
    tailLen: 0.5,
    tailR: 0.042,
    tailCarry: 2.1,
    strandScale: 1.35,
    markings: [{ kind: 'stripes', color: '#2a1c10', count: 22 }],
  }),
  ragdoll: baseRecipe({
    shoulder: 0.45,
    torso: { length: 0.54, rx: 0.14, ry: 0.13, haunch: 0.16, chest: 0.28, waist: 0.2, arch: 0.13, fullness: 1.9 },
    head: { r: 0.115, skull: 'feline', muzzleLen: 0.055, muzzleR: 0.05, eyeSize: 0.021, eyeSpread: 0.046, slitPupil: true, iris: '#7aa7c9', ear: 'pointed', earSize: 0.085, jaw: 'feline' },
    tailLen: 0.48,
    tailR: 0.038,
    tailCarry: 2.0,
    strandScale: 1.4,
    markings: [
      { kind: 'mask', color: '#4a3226' },
      { kind: 'saddle', color: '#4a322655' },
    ],
  }),
  bengal: baseRecipe({
    shoulder: 0.44,
    torso: { length: 0.52, rx: 0.125, ry: 0.115, haunch: 0.16, chest: 0.3, waist: 0.55, arch: 0.14, fullness: 2.1 },
    head: { r: 0.1, skull: 'feline', muzzleLen: 0.055, muzzleR: 0.045, eyeSize: 0.02, eyeSpread: 0.042, slitPupil: true, iris: '#b8860b', ear: 'pointed', earSize: 0.09, jaw: 'feline' },
    tailLen: 0.46,
    tailR: 0.032,
    tailCarry: 2.2,
    markings: [{ kind: 'rosettes', color: '#241708', count: 60 }],
  }),
  lion: baseRecipe({
    shoulder: 0.52,
    torso: { length: 0.64, rx: 0.17, ry: 0.16, haunch: 0.18, chest: 0.42, waist: 0.35, arch: 0.18, fullness: 2.35 },
    neckLen: 0.13,
    head: { r: 0.132, skull: 'feline', muzzleLen: 0.1, muzzleR: 0.062, eyeSize: 0.019, eyeSpread: 0.052, slitPupil: true, iris: felineIris, ear: 'round', earSize: 0.055, jaw: 'feline' },
    legR: 0.046,
    tailLen: 0.54,
    tailR: 0.026,
    tailCarry: 2.4,
    tailTuft: 1.4,
    gaitFreq: 9,
    labelH: 0.86,
  }),
  cheetah: baseRecipe({
    shoulder: 0.5,
    torso: { length: 0.7, rx: 0.12, ry: 0.13, haunch: 0.22, chest: 0.45, waist: 0.9, arch: 0.16, fullness: 2.0 },
    neckLen: 0.15,
    head: { r: 0.095, skull: 'feline', muzzleLen: 0.075, muzzleR: 0.042, eyeSize: 0.02, eyeSpread: 0.04, slitPupil: true, iris: felineIris, ear: 'round', earSize: 0.042, jaw: 'feline' },
    legR: 0.03,
    frontZ: 0.26,
    rearZ: -0.26,
    tailLen: 0.6,
    tailR: 0.022,
    tailCarry: 2.5,
    gaitFreq: 12,
    markings: [{ kind: 'spots', color: '#1f1812', count: 160, radius: [2.5, 5] }],
    labelH: 0.84,
  }),
  fox: baseRecipe({
    shoulder: 0.4,
    torso: { length: 0.5, rx: 0.13, ry: 0.12, haunch: 0.16, chest: 0.3, waist: 0.5, arch: 0.15, fullness: 2.0 },
    head: { r: 0.112, skull: 'canine', muzzleLen: 0.15, muzzleR: 0.042, eyeSize: 0.016, eyeSpread: 0.044, slitPupil: true, iris: '#a4712c', ear: 'pointed', earSize: 0.105, jaw: 'canid' },
    legR: 0.032,
    tailLen: 0.46,
    tailR: 0.052,
    tailCarry: 2.0,
    tailTuft: 1.2,
    markings: [{ kind: 'spots', color: '#f1e6d8', count: 0, radius: [0, 0] }],
  }),
  ferret: baseRecipe({
    shoulder: 0.12,
    torso: { length: 0.44, rx: 0.055, ry: 0.058, haunch: 0.16, chest: 0.22, waist: 0.55, arch: 0.1, fullness: 1.9 },
    neckLen: 0.05,
    head: { r: 0.06, skull: 'round', muzzleLen: 0.045, muzzleR: 0.032, eyeSize: 0.012, eyeSpread: 0.026, slitPupil: true, iris: '#6b4a26', ear: 'round', earSize: 0.026, jaw: 'small' },
    legR: 0.016,
    frontZ: 0.14,
    rearZ: -0.14,
    tailLen: 0.2,
    tailR: 0.012,
    tailCarry: 2.5,
    gaitFreq: 14,
    labelH: 0.24,
  }),
  gerbil: baseRecipe({
    shoulder: 0.1,
    torso: { length: 0.14, rx: 0.05, ry: 0.052, haunch: 0.2, chest: 0.16, waist: 0.3, arch: 0.1, fullness: 1.8 },
    neckLen: 0.03,
    head: { r: 0.052, skull: 'round', muzzleLen: 0.03, muzzleR: 0.026, eyeSize: 0.011, eyeSpread: 0.023, slitPupil: false, iris: '#3a2008', ear: 'round', earSize: 0.028, jaw: 'small' },
    legR: 0.013,
    frontZ: 0.05,
    rearZ: -0.05,
    tailLen: 0.1,
    tailR: 0.008,
    tailCarry: 2.8,
    gaitFreq: 15,
    labelH: 0.2,
  }),
  hamster: baseRecipe({
    shoulder: 0.09,
    torso: { length: 0.13, rx: 0.058, ry: 0.056, haunch: 0.22, chest: 0.2, waist: 0.15, arch: 0.08, fullness: 1.7 },
    neckLen: 0.02,
    head: { r: 0.05, skull: 'round', muzzleLen: 0.025, muzzleR: 0.024, eyeSize: 0.011, eyeSpread: 0.021, slitPupil: false, iris: '#2a1606', ear: 'round', earSize: 0.022, jaw: 'small' },
    legR: 0.012,
    frontZ: 0.045,
    rearZ: -0.045,
    tailLen: 0.03,
    tailR: 0.006,
    tailCarry: 2.9,
    gaitFreq: 15,
    labelH: 0.18,
  }),
}

const PLAN_FALLBACK: Record<string, SpeciesId> = {
  dog: 'golden',
  cat: 'mainecoon',
  ferret: 'ferret',
  fox: 'fox',
  rabbit: 'gerbil',
  bird: 'golden',
}

export function recipeFor(species: SpeciesId): CreatureRecipe {
  return (
    RECIPES[species] ??
    RECIPES[PLAN_FALLBACK[species] ?? 'golden'] ??
    RECIPES.golden!
  )
}

/** Height of the head top, used for labels and effect placement. */
export function creatureHeight(species: SpeciesId): number {
  return recipeFor(species).labelH
}
