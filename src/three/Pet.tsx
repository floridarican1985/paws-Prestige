import { useMemo } from 'react'
import {
  EXOTIC_COATS,
  speciesById,
  type Coat,
  type SpeciesId,
} from '@/game/fixtures'
import type { Pet } from '@/game/store'
import {
  earGroup,
  jawGeometry,
  joint,
  limbGeometry,
  muzzleGeometry,
  noseGroup,
  pawGroup,
  recipeFor,
  skullGeometry,
  torsoGeometry,
  type CreatureRecipe,
} from './anatomy'
import { type FurSet } from './creature/fur'
import { Collar, Eyes, TailChain, featherGeo, BirdLegs } from './creature/parts'
import { makeRegister } from './creature/rig'
import { phys, std } from './materials'

export { PetActor } from './creature/actor'

export function coatFor(pet: Pet): Coat {
  const sp = speciesById(pet.species)
  return (
    [...sp.coats, ...EXOTIC_COATS].find((c) => c.id === pet.coat) ??
    sp.coats[0]
  )
}

/* ------------------------------------------------------- limb profiles */

const frontUpper = (r: number): [number, number][] => [
  [0, r * 1.6],
  [0.3, r * 1.1],
  [0.75, r * 0.8],
  [1, r * 0.68],
]
const frontLower = (r: number): [number, number][] => [
  [0, r * 0.72],
  [0.3, r * 0.72],
  [0.8, r * 0.48],
  [1, r * 0.4],
]
const hindThigh = (r: number): [number, number][] => [
  [0, r * 1.8],
  [0.35, r * 1.5],
  [0.8, r * 0.85],
  [1, r * 0.72],
]
const hindShin = (r: number): [number, number][] => [
  [0, r * 0.72],
  [0.3, r * 0.62],
  [0.85, r * 0.32],
  [1, r * 0.28],
]

/* -------------------------------------------------------- quadruped */

export function Quadruped({
  species,
  fur,
  reg,
  pet,
}: {
  species: SpeciesId
  fur: FurSet
  reg: ReturnType<typeof makeRegister>
  pet: Pet
}) {
  const r: CreatureRecipe = useMemo(() => recipeFor(species), [species])
  const ry = r.torso.ry
  const torsoCy = r.shoulder - ry
  const half = r.torso.length / 2
  const pawH = r.legR * 1.1
  const hipYF = torsoCy + ry * 0.1
  const hipYB = torsoCy - ry * 0.05
  const segF = (hipYF - pawH) / 2
  const segB = (hipYB - pawH) / 2
  const headY =
    torsoCy + ry * 0.35 + Math.cos(0.5) * r.neckLen + r.head.r * 0.45
  const headZ = half * 0.85 + Math.sin(0.5) * r.neckLen + r.head.r * 0.35
  const lr = r.legR
  const legSlots: { front: boolean; side: -1 | 1 }[] = [
    { front: true, side: -1 },
    { front: true, side: 1 },
    { front: false, side: -1 },
    { front: false, side: 1 },
  ]
  const renderLeg = (i: number) => {
    const { front, side } = legSlots[i]
    const upper = front ? frontUpper(lr) : hindThigh(lr)
    const lower = front ? frontLower(lr) : hindShin(lr)
    const bendUp: [number, number] = front ? [0.35, 0.45] : [0.3, r.hindBulge * 0.2]
    const bendLo: [number, number] = front ? [0.6, 0.2] : [0.6, -0.8]
    const seg = front ? segF : segB
    const x = side * r.legX
    const y = front ? hipYF : hipYB
    const z = front ? r.frontZ : r.rearZ
    return (
      <group key={i} ref={(g) => reg('hips', g, i)} position={[x, y, z]}>
        <mesh
          geometry={limbGeometry({
            length: seg * 1.25,
            radii: upper,
            bend: bendUp,
          })}
          material={fur.body}
        />
        <mesh
          geometry={joint(lr * (front ? 0.75 : 0.9))}
          position={[0, -seg, 0]}
          material={fur.body}
        />
        <group ref={(g) => reg('knees', g, i)} position={[0, -seg, 0]}>
          <mesh
            geometry={limbGeometry({
              length: seg * 1.2,
              radii: lower,
              bend: bendLo,
            })}
            material={fur.body}
          />
          <mesh
            geometry={joint(lr * 0.55)}
            position={[0, -seg, 0]}
            material={fur.body}
          />
          <group ref={(g) => reg('ankles', g, i)} position={[0, -seg, 0]}>
            <primitive
              object={pawGroup(lr * 1.35, {
                sole: fur.soft,
                toe: fur.soft,
                claw: fur.claw,
              })}
            />
          </group>
        </group>
      </group>
    )
  }

  return (
    <group>
      {/* sculpted ribcage, spine arch, haunches and chest keel */}
      <mesh geometry={torsoGeometry(r.torso)} material={fur.body} position={[0, torsoCy, 0]} />

      {/* neck */}
      <group
        position={[0, torsoCy + ry * 0.35, half * 0.85]}
        rotation={[Math.PI + 0.5, 0, 0]}
      >
        <mesh
          geometry={limbGeometry({
            length: r.neckLen * 1.15,
            radii: [
              [0, r.neckR * 1.35],
              [1, r.neckR * 0.9],
            ],
          })}
          material={fur.body}
        />
      </group>

      {/* collar */}
      <group position={[0, headY - r.head.r * 0.95, headZ - r.head.r * 0.55]}>
        <Collar
          itemId={pet.collar}
          radius={r.neckR * 1.25}
          tube={Math.max(0.012, r.neckR * 0.14)}
        />
      </group>

      {legSlots.map((_, i) => renderLeg(i))}

      {/* head */}
      <group ref={(g) => reg('head', g)} position={[0, headY, headZ]}>
        <mesh geometry={skullGeometry(r.head)} material={fur.head} />
        <mesh
          geometry={muzzleGeometry(r.head)}
          material={fur.soft}
          position={[0, -r.head.r * 0.16, r.head.r * 0.6]}
        />
        <group
          ref={(g) => reg('jaw', g)}
          position={[0, -r.head.r * 0.3, r.head.r * 0.25]}
        >
          <mesh geometry={jawGeometry(r.head)} material={fur.soft} />
        </group>
        <group
          position={[
            0,
            -r.head.r * 0.28,
            r.head.r * 0.6 + r.head.muzzleLen + r.head.muzzleR * 0.2,
          ]}
        >
          <primitive object={noseGroup(r.head.muzzleR * 0.5, fur.nose)} />
        </group>
        <Eyes head={r.head} reg={reg} />
        {([-1, 1] as const).map((s, i) => (
          <group
            key={s}
            ref={(g) => reg('ears', g, i)}
            position={[
              s * r.head.r * (r.head.ear === 'floppy' ? 0.72 : 0.55),
              r.head.r * (r.head.ear === 'floppy' ? 0.5 : 0.7),
              -r.head.r * 0.08,
            ]}
            rotation={[
              r.head.ear === 'floppy' ? 0.35 : -0.08,
              0,
              s * (r.head.ear === 'pointed' || r.head.ear === 'tufted' ? -0.22 : -0.05),
            ]}
          >
            <primitive
              object={earGroup(r.head.ear, r.head.earSize, {
                outer: fur.body,
                inner: fur.inner,
              })}
            />
          </group>
        ))}
      </group>

      {/* tail chain — sway propagates segment to segment */}
      <group
        position={[0, torsoCy + ry * 0.3, -half - ry * 0.15]}
        rotation={[r.tailCarry, 0, 0]}
      >
        <TailChain r={r} fur={fur} tailR0={r.tailR} reg={reg} />
      </group>
    </group>
  )
}

/* ------------------------------------------------------------------ bird */

export function Bird({ fur, reg, pet }: { fur: FurSet; reg: ReturnType<typeof makeRegister>; pet: Pet }) {
  const bodyGeo = useMemo(() => {
    const g = torsoGeometry({
      length: 0.44,
      rx: 0.115,
      ry: 0.105,
      haunch: 0.1,
      chest: 0.25,
      waist: 0.2,
      arch: 0.1,
      fullness: 1.8,
    })
    g.rotateX(-Math.PI / 2)
    return g
  }, [])
  const wingFeathers = useMemo(
    () => [0, 1, 2, 3].map((i) => featherGeo(0.26 + i * 0.045, 0.075)),
    [],
  )
  const tailFeathers = useMemo(
    () => [0, 1, 2].map((i) => featherGeo(0.34, 0.085 - i * 0.012)),
    [],
  )
  const face = phys('#f4f1ea', { rough: 0.7 })
  const beak = phys('#2a2523', { rough: 0.3, clearcoat: 0.6 })
  const toeMat = std('#3b3a3a', { rough: 0.6 })
  return (
    <group>
      <mesh geometry={bodyGeo} material={fur.body} position={[0, 0.36, 0]} />
      <group position={[0, 0.5, 0.03]}>
        <Collar itemId={pet.collar} radius={0.085} tube={0.012} />
      </group>
      {([-1, 1] as const).map((s, w) => (
        <group
          key={s}
          ref={(g) => reg('wings', g, w)}
          position={[s * 0.105, 0.46, -0.02]}
        >
          {wingFeathers.map((geo, i) => (
            <mesh
              key={i}
              geometry={geo}
              material={i % 2 ? fur.accent : fur.body}
              position={[s * 0.015, -0.02, -i * 0.022]}
              rotation={[Math.PI / 2, s * (0.35 + i * 0.12), s * (0.12 + i * 0.06)]}
            />
          ))}
        </group>
      ))}

      {/* tail fan */}
      <group ref={(g) => reg('tail', g)} position={[0, 0.22, -0.08]}>
        {tailFeathers.map((geo, i) => (
          <mesh
            key={i}
            geometry={geo}
            material={i === 1 ? fur.accent : fur.body}
            rotation={[-2.2 + (i - 1) * 0.22, (i - 1) * 0.18, 0]}
          />
        ))}
      </group>

      <BirdLegs reg={reg} toeMat={toeMat} />

      {/* head with hooked beak and bare face patches */}
      <group ref={(g) => reg('head', g)} position={[0, 0.63, 0.05]}>
        <mesh material={fur.head}>
          <sphereGeometry args={[0.095, 24, 18]} />
        </mesh>
        {([-1, 1] as const).map((s) => (
          <mesh
            key={s}
            material={face}
            position={[s * 0.062, -0.005, 0.045]}
            scale={[0.4, 0.8, 0.7]}
          >
            <sphereGeometry args={[0.06, 14, 10]} />
          </mesh>
        ))}
        <mesh position={[0, -0.015, 0.105]} rotation={[0.85, 0, 0]} material={beak}>
          <coneGeometry args={[0.038, 0.115, 12, 1]} />
        </mesh>
        <mesh position={[0, -0.05, 0.085]} rotation={[0.5, 0, 0]} material={beak}>
          <coneGeometry args={[0.026, 0.06, 10, 1]} />
        </mesh>
        <group ref={(g) => reg('eyes', g)} position={[0, 0.015, 0.05]}>
          {([-1, 1] as const).map((s) => (
            <group key={s} position={[s * 0.035, 0, 0.028]}>
              <mesh material={phys('#1a1208', { rough: 0.06, clearcoat: 1 })}>
                <sphereGeometry args={[0.014, 12, 8]} />
              </mesh>
              <mesh
                position={[0.004, 0.004, 0.011]}
                material={std('#ffffff', {
                  emissive: '#ffffff',
                  emissiveIntensity: 1.4,
                })}
                userData={{ noShadow: true }}
              >
                <sphereGeometry args={[0.004, 6, 5]} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  )
}

/* ------------------------------------------------------------ the pet */

