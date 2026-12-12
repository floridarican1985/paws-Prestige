import * as THREE from 'three'

/**
 * Shared PBR material cache. Furniture and props reuse materials by colour
 * and finish so the scene stays light on GPU state changes.
 */
const cache = new Map<string, THREE.Material>()

export interface Finish {
  rough?: number
  metal?: number
  clearcoat?: number
  emissive?: string
  emissiveIntensity?: number
  opacity?: number
  side?: THREE.Side
}

export function std(color: string, f: Finish = {}): THREE.MeshStandardMaterial {
  const key = `s|${color}|${JSON.stringify(f)}`
  let m = cache.get(key) as THREE.MeshStandardMaterial | undefined
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness: f.rough ?? 0.7,
      metalness: f.metal ?? 0,
      emissive: f.emissive ? new THREE.Color(f.emissive) : undefined,
      emissiveIntensity: f.emissiveIntensity ?? 1,
      transparent: f.opacity !== undefined,
      opacity: f.opacity ?? 1,
      side: f.side ?? THREE.FrontSide,
    })
    cache.set(key, m)
  }
  return m
}

export function phys(
  color: string,
  f: Finish & { sheen?: string; transmission?: number; ior?: number } = {},
) {
  const key = `p|${color}|${JSON.stringify(f)}`
  let m = cache.get(key) as THREE.MeshPhysicalMaterial | undefined
  if (!m) {
    m = new THREE.MeshPhysicalMaterial({
      color,
      roughness: f.rough ?? 0.4,
      metalness: f.metal ?? 0,
      clearcoat: f.clearcoat ?? 0,
      clearcoatRoughness: 0.2,
      sheen: f.sheen ? 1 : 0,
      sheenColor: f.sheen ? new THREE.Color(f.sheen) : undefined,
      sheenRoughness: 0.45,
      transparent: f.opacity !== undefined,
      opacity: f.opacity ?? 1,
      emissive: f.emissive ? new THREE.Color(f.emissive) : undefined,
      emissiveIntensity: f.emissiveIntensity ?? 1,
      side: f.side ?? THREE.FrontSide,
    })
    cache.set(key, m)
  }
  return m
}

/** Polished metal: gold, brass, steel. */
export const metal = (color: string, rough = 0.28) =>
  std(color, { rough, metal: 1 })

export const glass = () =>
  phys('#dfeef2', { rough: 0.05, opacity: 0.28, clearcoat: 1 })
export const water = () =>
  phys('#5fa9c9', { rough: 0.04, opacity: 0.82, clearcoat: 1 })
