/**
 * Real rigged GLB creature loading.
 *
 * Species can declare verified, CORS-enabled rigged `.glb` sources (public
 * CDNs such as the Khronos glTF sample assets or three.js example models).
 * `useCreatureGltf` streams them with THREE.GLTFLoader and returns the
 * loaded scene plus its animation clips; if a URL is missing, unreachable
 * or malformed, it resolves `null` and the caller renders the sculpted
 * fallback anatomy instead.
 */
import * as THREE from 'three'
import { useEffect, useState } from 'react'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { SpeciesId } from '@/game/fixtures'

export interface CreatureSource {
  url: string
  /** glb units → world units */
  scale: number
  rotationY?: number
}

/**
 * Verified CORS-enabled rigged quadrupeds. New species get added here as
 * high-poly sources are curated (Sketchfab exports, Khronos samples...);
 * everything absent renders the sculpted anatomy fallback.
 */
export const CREATURE_SOURCES: Partial<Record<SpeciesId, CreatureSource[]>> = {
  // Khronos glTF sample assets (CORS: *) — rigged fox with Survey/Walk/Run clips
  fox: [
    {
      url: 'https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Models@master/2.0/Fox/glTF-Binary/Fox.glb',
      scale: 0.02,
    },
    {
      url: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Fox/glTF-Binary/Fox.glb',
      scale: 0.02,
    },
  ],
}

export interface CreatureGltf {
  scene: THREE.Group
  clips: THREE.AnimationClip[]
  source: CreatureSource
}

const loader = new GLTFLoader()
const failed = new Set<string>()

export function useCreatureGltf(species: SpeciesId): CreatureGltf | null {
  const sources = CREATURE_SOURCES[species]
  const [gltf, setGltf] = useState<CreatureGltf | null>(null)

  useEffect(() => {
    if (!sources) return
    let alive = true
    for (const source of sources) {
      if (failed.has(source.url)) continue
      loader.load(
        source.url,
        (data) => {
          if (!alive) return
          const scene = data.scene
          scene.scale.setScalar(source.scale)
          if (source.rotationY) scene.rotation.y = source.rotationY
          setGltf({ scene, clips: data.animations, source })
        },
        undefined,
        () => {
          failed.add(source.url)
        },
      )
      break
    }
    return () => {
      alive = false
    }
  }, [species, sources])

  return gltf
}

/**
 * Replace every mesh material with a fur material so a curated GLB keeps
 * the same coat look as the rest of the estate.
 */
export function applyFurToGltf(
  root: THREE.Object3D,
  material: THREE.Material,
) {
  root.traverse((o) => {
    const m = o as THREE.Mesh
    if (m.isMesh) m.material = material
  })
}
