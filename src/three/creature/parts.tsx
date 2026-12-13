import * as THREE from 'three'
import { useEffect, useMemo } from 'react'
import { catalogById } from '@/game/fixtures'
import { metal, phys, std } from '../materials'
import {
  joint,
  limbGeometry,
  type CreatureRecipe,
} from '../anatomy'
import { eyeTexture } from '../fur'
import type { FurSet } from './fur'
import type { Register } from './rig'

/* ------------------------------------------------------------------ eyes */

export function Eyes({
  head,
  reg,
}: {
  head: CreatureRecipe['head']
  reg: Register
}) {
  const eyeMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: eyeTexture(head.iris, head.slitPupil),
        roughness: 0.08,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
      }),
    [head.iris, head.slitPupil],
  )
  useEffect(() => () => eyeMat.dispose(), [eyeMat])
  const glint = std('#ffffff', {
    emissive: '#ffffff',
    emissiveIntensity: 1.6,
  })
  return (
    <group ref={(g) => reg('eyes', g)} position={[0, head.r * 0.1, head.r * 0.72]}>
      {([-1, 1] as const).map((s) => (
        <group key={s} position={[s * head.eyeSpread, 0, 0]}>
          <mesh material={eyeMat}>
            <sphereGeometry args={[head.eyeSize, 16, 12]} />
          </mesh>
          <mesh
            position={[head.eyeSize * 0.3, head.eyeSize * 0.3, head.eyeSize * 0.8]}
            material={glint}
            userData={{ noShadow: true }}
          >
            <sphereGeometry args={[head.eyeSize * 0.22, 8, 6]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ---------------------------------------------------------------- collar */

export function Collar({
  itemId,
  radius,
  tube,
}: {
  itemId: string
  radius: number
  tube: number
}) {
  const item = catalogById(itemId)
  const main = item?.colors.main ?? '#8a5a32'
  const trim = item?.colors.trim ?? '#c9a24a'
  const gem = itemId === 'collar-aurora'
  return (
    <group>
      <mesh
        rotation={[Math.PI / 2, 0, 0]}
        material={phys(main, { rough: 0.45, clearcoat: 0.6 })}
      >
        <torusGeometry args={[radius, tube, 10, 28]} />
      </mesh>
      <mesh
        position={[0, -radius * 0.15, radius + tube * 0.9]}
        material={
          gem
            ? std(trim, { emissive: trim, emissiveIntensity: 1.6 })
            : metal(trim, 0.2)
        }
      >
        <sphereGeometry args={[tube * 2.2, 12, 10]} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------- tail chain */

/** Nested tail segments so each one sways with a phase delay down the chain. */
export function TailChain({
  r,
  fur,
  reg,
  tailR0,
}: {
  r: CreatureRecipe
  fur: FurSet
  reg: Register
  tailR0: number
}) {
  const n = r.tailSegs
  const segLen = r.tailLen / n
  const build = (i: number): React.ReactNode => {
    const r0 = tailR0 * (1 - (i / n) * 0.8)
    const r1 = tailR0 * (1 - ((i + 1) / n) * 0.8)
    return (
      <group ref={(g) => reg('tail', g, i)}>
        <mesh
          geometry={limbGeometry({
            length: segLen * 1.3,
            radii: [
              [0, r0],
              [1, r1],
            ],
            bend: [0.5, r.tailCarry > 2.2 ? 0.3 : 0.15],
          })}
          material={fur.body}
        />
        {i < n - 1 ? (
          <group position={[0, -segLen, 0]}>{build(i + 1)}</group>
        ) : (
          r.tailTuft > 0 && (
            <mesh
              position={[0, -segLen - tailR0 * 1.4, 0]}
              material={fur.accent}
              scale={[1, 1.8, 1]}
            >
              <sphereGeometry args={[tailR0 * 1.5 * r.tailTuft, 12, 10]} />
            </mesh>
          )
        )}
      </group>
    )
  }
  return <>{build(0)}</>
}

/* -------------------------------------------------------------- bird bits */

export function featherGeo(len: number, w: number): THREE.BufferGeometry {
  const s = new THREE.Shape()
  s.moveTo(-w / 2, 0)
  s.quadraticCurveTo(-w * 0.7, len * 0.4, -w * 0.22, len * 0.95)
  s.quadraticCurveTo(0, len * 1.05, w * 0.22, len * 0.95)
  s.quadraticCurveTo(w * 0.7, len * 0.4, w / 2, 0)
  s.quadraticCurveTo(0, -len * 0.12, -w / 2, 0)
  return new THREE.ExtrudeGeometry(s, {
    depth: w * 0.3,
    bevelEnabled: true,
    bevelSize: w * 0.06,
    bevelThickness: w * 0.05,
    bevelSegments: 2,
    curveSegments: 8,
  })
}

export function BirdLegs({
  reg,
  toeMat,
}: {
  reg: Register
  toeMat: THREE.Material
}) {
  const leg = useMemo(
    () =>
      limbGeometry({
        length: 0.11,
        radii: [
          [0, 0.016],
          [1, 0.011],
        ],
      }),
    [],
  )
  const jointGeo = useMemo(() => joint(0.013), [])
  return (
    <>
      {([-1, 1] as const).map((s, i) => (
        <group key={s} ref={(g) => reg('hips', g, i)} position={[s * 0.06, 0.14, 0]}>
          <mesh geometry={leg} material={toeMat} />
          <group ref={(g) => reg('ankles', g, i)} position={[0, -0.11, 0]}>
            <mesh geometry={jointGeo} material={toeMat} />
            {[0, 1, 2].map((t) => (
              <mesh
                key={t}
                material={toeMat}
                position={[t * 0.014 - 0.014, 0.004, 0.02]}
                rotation={[Math.PI / 2.2, 0, 0]}
              >
                <capsuleGeometry args={[0.007, 0.028, 4, 6]} />
              </mesh>
            ))}
          </group>
        </group>
      ))}
    </>
  )
}
