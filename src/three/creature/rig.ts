import * as THREE from 'three'

/** Joint refs the animation loop drives every frame. */
export interface Rig {
  head?: THREE.Group
  jaw?: THREE.Group
  eyes?: THREE.Group
  ears?: THREE.Group[]
  hips?: THREE.Group[]
  knees?: THREE.Group[]
  ankles?: THREE.Group[]
  tail?: THREE.Group[]
  wings?: THREE.Group[]
}

export type Part =
  | 'head'
  | 'jaw'
  | 'eyes'
  | 'ears'
  | 'hips'
  | 'knees'
  | 'ankles'
  | 'tail'
  | 'wings'

export type Register = (
  part: Part,
  obj: THREE.Group | null,
  index?: number,
) => void

export function makeRegister(rig: { current: Rig }): Register {
  return (part, obj, index) => {
    if (!obj) return
    if (
      part === 'ears' ||
      part === 'hips' ||
      part === 'knees' ||
      part === 'ankles' ||
      part === 'tail' ||
      part === 'wings'
    ) {
      const list = (rig.current[part] ??= [])
      list[index ?? 0] = obj
    } else rig.current[part] = obj
  }
}
