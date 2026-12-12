import * as THREE from 'three'
import type { ZoneId } from '@/game/fixtures'

/** Camera framing for each estate zone. */
export const ZONE_VIEWS: Record<
  ZoneId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  nooks: { pos: [-14.6, 5.2, 9.5], target: [-14.6, 0.9, -3] },
  lounge: { pos: [-3.9, 5.2, 9], target: [-3.9, 0.8, -1] },
  backyard: { pos: [14, 7.5, 16], target: [14, 0.5, 0] },
  arena: { pos: [36.5, 10, 17], target: [36.5, 0, 0] },
}

/** Alcove centre X positions in the Pet Nooks room. */
export const NOOK_X = [-19, -15.5, -12] as const
export const NOOK_HALF = 1.75

export interface Spot {
  pos: [number, number, number]
  /** facing angle around Y (0 = facing +z, toward the camera) */
  face: number
}

/** Where each of the three pets rests in each zone. */
export const PET_SPOTS: Record<ZoneId, Spot[]> = {
  nooks: NOOK_X.map((x) => ({
    pos: [x, 0, -2.5] as [number, number, number],
    face: 0,
  })),
  lounge: [
    { pos: [-6.7, 0, 0.6], face: 0.35 },
    { pos: [-5, 0, 1.5], face: 0 },
    { pos: [-3.3, 0, 0.6], face: -0.35 },
  ],
  backyard: [
    { pos: [9.4, 0, 2.2], face: 0.4 },
    { pos: [12, 0, 3.2], face: 0 },
    { pos: [14.6, 0, 2.2], face: -0.4 },
  ],
  arena: [
    { pos: [28.2, 0, -2], face: Math.PI / 2 },
    { pos: [28.2, 0, 0], face: Math.PI / 2 },
    { pos: [28.2, 0, 2], face: Math.PI / 2 },
  ],
}

/* ------------------------------------------------------- agility course */

export const COURSE = {
  hurdles: { z: -3.6, xs: [31, 33.6], barHeight: 0.55, from: 29.6, to: 35 },
  weave: { z: 0, x0: 31, spacing: 0.75, count: 6, from: 30.2, to: 35.6 },
  tunnel: {
    points: [
      new THREE.Vector3(31, 0, 3.6),
      new THREE.Vector3(32.8, 0, 4.6),
      new THREE.Vector3(34.6, 0, 3.6),
    ],
    radius: 0.5,
  },
  beam: { z: -0.2, x0: 37.2, x1: 40.4, height: 0.55, ramp: 1.1 },
} as const

export const tunnelCurve = new THREE.CatmullRomCurve3(
  COURSE.tunnel.points.map((p) => p.clone()),
  false,
  'catmullrom',
  0.5,
)

const smooth = (t: number) => t * t * (3 - 2 * t)

/**
 * Position along an obstacle for u ∈ [0, 1]. Returns world x/z and the
 * vertical offset the pet should have.
 */
export function obstaclePoint(
  kind: string,
  u: number,
): { x: number; y: number; z: number } {
  switch (kind) {
    case 'hurdle': {
      const { from, to, xs, barHeight, z } = COURSE.hurdles
      const x = from + (to - from) * u
      let y = 0
      for (const hx of xs) {
        const d = Math.abs(x - hx)
        if (d < 0.8)
          y = Math.max(
            y,
            Math.cos((d / 0.8) * (Math.PI / 2)) * (barHeight + 0.35),
          )
      }
      return { x, y, z }
    }
    case 'weave': {
      const { from, to, x0, spacing, z } = COURSE.weave
      const x = from + (to - from) * u
      const zz = z + 0.38 * Math.cos((Math.PI * (x - x0)) / spacing)
      return { x, y: 0, z: zz }
    }
    case 'tunnel': {
      const p = tunnelCurve.getPointAt(Math.min(1, Math.max(0, u)))
      return { x: p.x, y: 0, z: p.z }
    }
    case 'beam': {
      const { x0, x1, height, ramp, z } = COURSE.beam
      const start = x0 - ramp
      const end = x1 + ramp
      const x = start + (end - start) * u
      let y = height
      if (x < x0) y = height * smooth((x - start) / ramp)
      else if (x > x1) y = height * smooth(1 - (x - x1) / ramp)
      return { x, y: y + 0.04, z }
    }
    default:
      return { x: 0, y: 0, z: 0 }
  }
}
