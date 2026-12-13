import * as THREE from 'three'
import { useEffect, useMemo } from 'react'
import type { Coat, SpeciesId } from '@/game/fixtures'
import { recipeFor } from '../anatomy'
import { type Marking, eyeTexture, furMapFor, furMaterial } from '../fur'
import { phys, std } from '../materials'

/** Species face features painted onto the head fur map. */
const FACE_MARKS: Partial<Record<SpeciesId, Marking[]>> = {
  cheetah: [{ kind: 'tearMarks', color: '#1f1812' }],
  ragdoll: [{ kind: 'mask', color: '#4a3226' }],
  'German Shepherd': [{ kind: 'mask', color: '#2c2115' }],
}

const hashCoat = (id: string) =>
  id.split('').reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 7)

export interface FurSet {
  body: THREE.MeshPhysicalMaterial
  head: THREE.MeshPhysicalMaterial
  soft: THREE.MeshPhysicalMaterial
  accent: THREE.MeshPhysicalMaterial
  nose: THREE.MeshPhysicalMaterial
  claw: THREE.MeshStandardMaterial
  inner: THREE.MeshPhysicalMaterial
}

/** Full skin set for a pet: fur-shaded body, head and detail materials. */
export function useFurSet(
  species: SpeciesId,
  coat: Coat,
  gloss: number,
): FurSet {
  const set = useMemo(() => {
    const r = recipeFor(species)
    const key = `${species}|${coat.id}`
    const body = furMapFor(
      key,
      { coat, markings: r.markings, seed: hashCoat(coat.id) },
      'body',
    )
    const head = furMapFor(
      key + '|head',
      { coat, markings: FACE_MARKS[species] ?? [], seed: hashCoat(coat.id) },
      'head',
    )
    const bumpScale = 0.3 + r.strandScale * 0.25
    return {
      body: furMaterial(body, coat, {
        gloss,
        exotic: coat.exotic,
        bumpScale,
      }),
      head: furMaterial(head, coat, {
        gloss,
        exotic: coat.exotic,
        bumpScale,
      }),
      soft: furMaterial(body, coat, { gloss, bumpScale: 0.4 }),
      accent: furMaterial(body, coat, { gloss, bumpScale: 0.35 }),
      nose: phys('#1c1412', { rough: 0.22, clearcoat: 0.9 }),
      claw: std('#2a2018', { rough: 0.35 }),
      inner: phys('#c98a76', { rough: 0.7 }),
    }
  }, [species, coat, gloss])

  useEffect(
    () => () => {
      set.body.dispose()
      set.head.dispose()
      set.soft.dispose()
      set.accent.dispose()
      set.nose.dispose()
      set.claw.dispose()
      set.inner.dispose()
    },
    [set],
  )
  return set
}

export { eyeTexture }
