import * as THREE from 'three'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import {
  EXOTIC_COATS,
  TOYS,
  catalogById,
  speciesById,
  type BodyPlan,
  type Coat,
  type ZoneId,
} from '@/game/fixtures'
import type { Pet, PetAction } from '@/game/store'
import { PET_SPOTS, obstaclePoint } from './layout'
import { metal, phys, std } from './materials'

/* ------------------------------------------------------------ body plans */

interface Plan {
  bodyR: number
  bodyLen: number
  legLen: number
  legR: number
  headR: number
  snoutLen: number
  snoutR: number
  ear: 'floppy' | 'pointed' | 'tufted' | 'lop' | 'round'
  earSize: number
  tail: 'plume' | 'bushy' | 'cotton' | 'thin' | 'brush'
  tailLen: number
  ruff?: boolean
  neck: number
}

const PLANS: Record<Exclude<BodyPlan, 'bird'>, Plan> = {
  dog: {
    bodyR: 0.2,
    bodyLen: 0.5,
    legLen: 0.34,
    legR: 0.055,
    headR: 0.15,
    snoutLen: 0.16,
    snoutR: 0.065,
    ear: 'floppy',
    earSize: 0.11,
    tail: 'plume',
    tailLen: 0.38,
    neck: 0.12,
  },
  cat: {
    bodyR: 0.15,
    bodyLen: 0.42,
    legLen: 0.24,
    legR: 0.04,
    headR: 0.12,
    snoutLen: 0.05,
    snoutR: 0.055,
    ear: 'tufted',
    earSize: 0.075,
    tail: 'bushy',
    tailLen: 0.46,
    ruff: true,
    neck: 0.06,
  },
  rabbit: {
    bodyR: 0.17,
    bodyLen: 0.16,
    legLen: 0.08,
    legR: 0.045,
    headR: 0.115,
    snoutLen: 0.03,
    snoutR: 0.06,
    ear: 'lop',
    earSize: 0.15,
    tail: 'cotton',
    tailLen: 0.06,
    neck: 0.02,
  },
  ferret: {
    bodyR: 0.075,
    bodyLen: 0.48,
    legLen: 0.09,
    legR: 0.03,
    headR: 0.075,
    snoutLen: 0.06,
    snoutR: 0.04,
    ear: 'round',
    earSize: 0.03,
    tail: 'thin',
    tailLen: 0.24,
    neck: 0.05,
  },
  fox: {
    bodyR: 0.14,
    bodyLen: 0.44,
    legLen: 0.32,
    legR: 0.035,
    headR: 0.115,
    snoutLen: 0.15,
    snoutR: 0.045,
    ear: 'pointed',
    earSize: 0.11,
    tail: 'brush',
    tailLen: 0.46,
    neck: 0.1,
  },
}

/** Overall height of the pet's head, used for labels and effects. */
const headHeight = (plan: BodyPlan) => {
  if (plan === 'bird') return 0.85
  const p = PLANS[plan]
  return p.legLen + p.bodyR * 2 + p.headR * 2 + p.neck
}

export function coatFor(pet: Pet): Coat {
  const sp = speciesById(pet.species)
  return (
    [...sp.coats, ...EXOTIC_COATS].find((c) => c.id === pet.coat) ?? sp.coats[0]
  )
}

/* ------------------------------------------------------------ materials */

function useFur(coat: Coat, gloss: number) {
  return useMemo(() => {
    const mk = (color: string) =>
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.78 - gloss * 0.25,
        sheen: 1,
        sheenColor: new THREE.Color(coat.sheen),
        sheenRoughness: 0.5,
        clearcoat: gloss * 0.35 + (coat.exotic ? 0.3 : 0),
        clearcoatRoughness: 0.5,
        metalness: coat.exotic && coat.id === 'gilded' ? 0.35 : 0,
      })
    return {
      primary: mk(coat.primary),
      secondary: mk(coat.secondary),
      accent: mk(coat.accent),
    }
  }, [coat, gloss])
}

const eyeMat = () => phys('#120c08', { rough: 0.05, clearcoat: 1 })
const glintMat = () =>
  std('#ffffff', { emissive: '#ffffff', emissiveIntensity: 2 })
const noseMat = () => phys('#1c1412', { rough: 0.25, clearcoat: 0.8 })

/* -------------------------------------------------------------- anatomy */

interface Rig {
  root: THREE.Group
  body: THREE.Group
  head: THREE.Group
  tail: THREE.Group
  legs: THREE.Group[]
  ears: THREE.Group[]
  eyes: THREE.Group
  wings: THREE.Group[]
}

type Part = 'head' | 'tail' | 'eyes' | 'legs' | 'ears' | 'wings'
type Register = (part: Part, obj: THREE.Group | null, index?: number) => void

function Eyes({
  r,
  spread,
  z,
  y,
  eyesRef,
}: {
  r: number
  spread: number
  z: number
  y: number
  eyesRef: React.Ref<THREE.Group>
}) {
  return (
    <group ref={eyesRef} position={[0, y, z]}>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * spread, 0, 0]}>
          <mesh material={eyeMat()}>
            <sphereGeometry args={[r, 16, 12]} />
          </mesh>
          <mesh
            material={glintMat()}
            position={[r * 0.35, r * 0.35, r * 0.75]}
            userData={{ noShadow: true }}
          >
            <sphereGeometry args={[r * 0.25, 8, 6]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Collar({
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
        rotation={[Math.PI / 2, 0, 0]}
        material={
          gem
            ? std(trim, { emissive: trim, emissiveIntensity: 1.6 })
            : metal(trim, 0.2)
        }
      >
        <cylinderGeometry args={[tube * 2.2, tube * 2.2, tube * 0.8, 16]} />
      </mesh>
    </group>
  )
}

function Quadruped({
  plan,
  fur,
  pet,
  reg,
}: {
  plan: Plan
  fur: ReturnType<typeof useFur>
  pet: Pet
  reg: Register
}) {
  const { bodyR, bodyLen, legLen, legR, headR, snoutLen, snoutR } = plan
  const torsoY = legLen + bodyR * 0.85
  const halfL = bodyLen / 2
  const headZ = halfL + bodyR * 0.55 + plan.neck * 0.6
  const headY = torsoY + bodyR * 0.55 + plan.neck
  const isRabbit = plan.ear === 'lop'
  const legSlots: [number, number][] = [
    [-1, 1],
    [1, 1],
    [-1, -1],
    [1, -1],
  ]
  return (
    <group>
      {/* torso */}
      <mesh
        position={[0, torsoY, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        material={fur.primary}
        scale={isRabbit ? [1, 1.25, 0.95] : 1}
      >
        <capsuleGeometry args={[bodyR, bodyLen, 10, 20]} />
      </mesh>
      {/* belly / chest */}
      <mesh
        position={[0, torsoY - bodyR * 0.28, halfL * 0.35]}
        rotation={[Math.PI / 2, 0, 0]}
        material={fur.secondary}
        scale={[0.8, 1, 0.75]}
      >
        <capsuleGeometry args={[bodyR * 0.85, bodyLen * 0.5, 8, 16]} />
      </mesh>
      {plan.ruff && (
        <mesh
          position={[0, torsoY + bodyR * 0.25, halfL + bodyR * 0.2]}
          material={fur.secondary}
          scale={[1.15, 1.05, 0.9]}
        >
          <sphereGeometry args={[bodyR * 1.05, 20, 16]} />
        </mesh>
      )}
      {/* neck */}
      {plan.neck > 0.03 && (
        <mesh
          position={[
            0,
            torsoY + bodyR * 0.45 + plan.neck * 0.4,
            halfL + bodyR * 0.25,
          ]}
          rotation={[0.6, 0, 0]}
          material={fur.primary}
        >
          <capsuleGeometry args={[bodyR * 0.62, plan.neck, 8, 14]} />
        </mesh>
      )}
      <group
        position={[
          0,
          torsoY + bodyR * 0.55 + plan.neck * 0.25,
          halfL + bodyR * 0.45,
        ]}
      >
        <Collar
          itemId={pet.collar}
          radius={bodyR * (plan.ruff ? 0.95 : 0.68)}
          tube={Math.max(0.012, bodyR * 0.08)}
        />
      </group>

      {/* legs pivot at the hip / shoulder */}
      {legSlots.map(([sx, sz], i) => (
        <group
          key={i}
          ref={(g) => reg('legs', g, i)}
          position={[
            sx * bodyR * 0.55,
            torsoY - bodyR * 0.25,
            sz * halfL * (isRabbit ? 1.2 : 0.9),
          ]}
        >
          <mesh
            position={[0, -legLen / 2, 0]}
            material={i < 2 ? fur.primary : fur.primary}
          >
            <capsuleGeometry
              args={[legR, Math.max(0.01, legLen - legR), 6, 10]}
            />
          </mesh>
          <mesh
            position={[0, -legLen + legR * 0.2, legR * 0.5]}
            material={plan.ear === 'pointed' ? fur.accent : fur.secondary}
            scale={[1, 0.6, 1.4]}
          >
            <sphereGeometry args={[legR * 1.15, 10, 8]} />
          </mesh>
        </group>
      ))}

      {/* head */}
      <group ref={(g) => reg('head', g)} position={[0, headY, headZ]}>
        <mesh material={fur.primary} scale={[1, 0.95, 1.05]}>
          <sphereGeometry args={[headR, 24, 18]} />
        </mesh>
        {/* cheeks / muzzle */}
        <mesh
          position={[0, -headR * 0.3, headR * 0.6 + snoutLen * 0.4]}
          rotation={[Math.PI / 2 - 0.15, 0, 0]}
          material={fur.secondary}
        >
          <capsuleGeometry args={[snoutR, snoutLen, 8, 12]} />
        </mesh>
        <mesh
          position={[0, -headR * 0.18, headR * 0.62 + snoutLen + snoutR * 0.6]}
          material={noseMat()}
        >
          <sphereGeometry args={[snoutR * 0.45, 12, 10]} />
        </mesh>
        <Eyes
          r={headR * 0.13}
          spread={headR * 0.42}
          y={headR * 0.18}
          z={headR * 0.82}
          eyesRef={(g: THREE.Group | null) => reg('eyes', g)}
        />
        {/* ears */}
        {[-1, 1].map((s, i) => (
          <group
            key={s}
            ref={(g) => reg('ears', g, i)}
            position={[
              s * headR * (plan.ear === 'lop' ? 0.75 : 0.55),
              headR * (plan.ear === 'lop' ? 0.55 : 0.75),
              -headR * 0.1,
            ]}
            rotation={[
              0,
              0,
              s *
                (plan.ear === 'floppy'
                  ? 0.35
                  : plan.ear === 'lop'
                    ? 0.15
                    : -0.25),
            ]}
          >
            {plan.ear === 'floppy' && (
              <mesh
                position={[s * 0.02, -plan.earSize * 0.7, 0.02]}
                rotation={[0, 0, s * 0.1]}
                material={fur.primary}
                scale={[0.45, 1, 0.9]}
              >
                <capsuleGeometry
                  args={[plan.earSize * 0.5, plan.earSize * 0.9, 6, 12]}
                />
              </mesh>
            )}
            {plan.ear === 'lop' && (
              <mesh
                position={[s * 0.03, -plan.earSize * 0.75, 0.02]}
                material={fur.primary}
                scale={[0.55, 1, 0.8]}
              >
                <capsuleGeometry
                  args={[plan.earSize * 0.38, plan.earSize * 1.1, 6, 12]}
                />
              </mesh>
            )}
            {(plan.ear === 'pointed' || plan.ear === 'tufted') && (
              <>
                <mesh
                  position={[0, plan.earSize * 0.5, 0]}
                  material={fur.primary}
                  scale={[1, 1, 0.45]}
                >
                  <coneGeometry
                    args={[plan.earSize * 0.55, plan.earSize, 4, 1]}
                  />
                </mesh>
                <mesh
                  position={[0, plan.earSize * 1.02, 0]}
                  material={fur.accent}
                >
                  <coneGeometry
                    args={[
                      plan.earSize * 0.16,
                      plan.earSize * (plan.ear === 'tufted' ? 0.55 : 0.3),
                      6,
                      1,
                    ]}
                  />
                </mesh>
              </>
            )}
            {plan.ear === 'round' && (
              <mesh material={fur.secondary} scale={[1, 1, 0.5]}>
                <sphereGeometry args={[plan.earSize, 12, 10]} />
              </mesh>
            )}
          </group>
        ))}
      </group>

      {/* tail pivots at the rump */}
      <group
        ref={(g) => reg('tail', g)}
        position={[0, torsoY + bodyR * 0.3, -halfL - bodyR * 0.8]}
      >
        {plan.tail === 'cotton' ? (
          <mesh material={fur.secondary}>
            <sphereGeometry args={[bodyR * 0.38, 14, 12]} />
          </mesh>
        ) : (
          <group
            rotation={[
              plan.tail === 'thin' ? -2.6 : plan.tail === 'plume' ? -2.2 : -2.0,
              0,
              0,
            ]}
          >
            <mesh
              position={[0, plan.tailLen / 2, 0]}
              material={fur.primary}
              scale={plan.tail === 'thin' ? 0.55 : 1}
            >
              <capsuleGeometry
                args={[
                  plan.tail === 'brush'
                    ? 0.07
                    : plan.tail === 'bushy'
                      ? 0.055
                      : plan.tail === 'plume'
                        ? 0.05
                        : 0.035,
                  plan.tailLen,
                  8,
                  12,
                ]}
              />
            </mesh>
            {plan.tail === 'brush' && (
              <mesh
                position={[0, plan.tailLen + 0.04, 0]}
                material={fur.secondary}
              >
                <sphereGeometry args={[0.07, 12, 10]} />
              </mesh>
            )}
            {plan.tail === 'plume' && (
              <mesh
                position={[0, plan.tailLen * 0.55, -0.03]}
                material={fur.secondary}
                scale={[0.6, 1, 0.4]}
              >
                <capsuleGeometry args={[0.05, plan.tailLen * 0.7, 6, 10]} />
              </mesh>
            )}
          </group>
        )}
      </group>
    </group>
  )
}

function Bird({
  fur,
  pet,
  reg,
}: {
  fur: ReturnType<typeof useFur>
  pet: Pet
  reg: Register
}) {
  const beak = useMemo(
    () => phys('#2a2523', { rough: 0.3, clearcoat: 0.6 }),
    [],
  )
  const face = useMemo(() => phys('#f4f1ea', { rough: 0.7 }), [])
  return (
    <group>
      {/* feet */}
      {[-1, 1].map((s, i) => (
        <group
          key={s}
          ref={(g) => reg('legs', g, i)}
          position={[s * 0.06, 0.12, 0]}
        >
          <mesh
            position={[0, -0.06, 0]}
            material={std('#3b3a3a', { rough: 0.6 })}
          >
            <cylinderGeometry args={[0.012, 0.012, 0.12, 6]} />
          </mesh>
          <mesh
            position={[0, -0.115, 0.03]}
            rotation={[Math.PI / 2, 0, 0]}
            material={std('#3b3a3a', { rough: 0.6 })}
          >
            <capsuleGeometry args={[0.012, 0.06, 4, 6]} />
          </mesh>
        </group>
      ))}
      {/* upright body */}
      <mesh
        position={[0, 0.34, 0]}
        rotation={[0.25, 0, 0]}
        material={fur.primary}
      >
        <capsuleGeometry args={[0.12, 0.2, 10, 18]} />
      </mesh>
      <mesh
        position={[0, 0.3, 0.055]}
        rotation={[0.25, 0, 0]}
        material={fur.secondary}
        scale={[0.85, 1, 0.75]}
      >
        <capsuleGeometry args={[0.11, 0.16, 10, 16]} />
      </mesh>
      <group position={[0, 0.5, 0.03]}>
        <Collar itemId={pet.collar} radius={0.08} tube={0.012} />
      </group>
      {/* wings */}
      {[-1, 1].map((s, i) => (
        <group
          key={s}
          ref={(g) => reg('wings', g, i)}
          position={[s * 0.115, 0.44, -0.02]}
        >
          <mesh
            position={[s * 0.01, -0.12, -0.03]}
            rotation={[0.3, 0, s * 0.08]}
            material={fur.primary}
            scale={[0.3, 1, 0.7]}
          >
            <capsuleGeometry args={[0.08, 0.18, 6, 12]} />
          </mesh>
          <mesh
            position={[s * 0.015, -0.24, -0.07]}
            rotation={[0.35, 0, 0]}
            material={fur.accent}
            scale={[0.25, 1, 0.6]}
          >
            <capsuleGeometry args={[0.05, 0.1, 6, 10]} />
          </mesh>
        </group>
      ))}
      {/* long tail */}
      <group ref={(g) => reg('tail', g)} position={[0, 0.2, -0.1]}>
        <mesh
          position={[0, -0.12, -0.12]}
          rotation={[-0.75, 0, 0]}
          material={fur.primary}
          scale={[0.5, 1, 0.18]}
        >
          <capsuleGeometry args={[0.06, 0.38, 6, 10]} />
        </mesh>
      </group>
      {/* head */}
      <group ref={(g) => reg('head', g)} position={[0, 0.62, 0.05]}>
        <mesh material={fur.primary}>
          <sphereGeometry args={[0.095, 20, 16]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh
            key={s}
            position={[s * 0.06, -0.005, 0.045]}
            material={face}
            scale={[0.4, 0.8, 0.7]}
          >
            <sphereGeometry args={[0.06, 12, 10]} />
          </mesh>
        ))}
        <mesh position={[0, -0.02, 0.1]} rotation={[0.9, 0, 0]} material={beak}>
          <coneGeometry args={[0.04, 0.11, 12, 1]} />
        </mesh>
        <mesh
          position={[0, -0.045, 0.085]}
          material={beak}
          scale={[0.8, 0.6, 0.8]}
        >
          <sphereGeometry args={[0.03, 10, 8]} />
        </mesh>
        <Eyes
          r={0.014}
          spread={0.072}
          y={0.02}
          z={0.045}
          eyesRef={(g: THREE.Group | null) => reg('eyes', g)}
        />
      </group>
    </group>
  )
}

/* ------------------------------------------------------------ the pet */

interface ActiveAction extends PetAction {
  start: number
  done?: boolean
}

const ACTION_SECONDS = 2.8
const AGILITY_SECONDS = 4.2

export function PetActor({
  pet,
  index,
  zone,
  selected,
  lastAction,
  onSelect,
}: {
  pet: Pet
  index: number
  zone: ZoneId
  selected: boolean
  lastAction: PetAction | null
  onSelect: (id: string) => void
}) {
  const species = speciesById(pet.species)
  const coat = coatFor(pet)
  const fur = useFur(coat, pet.stats.hygiene / 100)
  const rig = useRef<Partial<Rig>>({})
  const register = useCallback<Register>((part, obj, index) => {
    if (!obj) return
    const r = rig.current
    if (part === 'legs' || part === 'ears' || part === 'wings') {
      const list = (r[part] ??= [])
      list[index ?? 0] = obj
    } else r[part] = obj
  }, [])
  const root = useRef<THREE.Group>(null)
  const body = useRef<THREE.Group>(null)
  const ring = useRef<THREE.Mesh>(null)
  const toy = useRef<THREE.Mesh>(null)
  const sparkles = useRef<THREE.Group>(null)
  const action = useRef<ActiveAction | null>(null)
  const pos = useRef(new THREE.Vector3(...PET_SPOTS[zone][index].pos))
  const pop = useRef({ phase: 'none' as 'none' | 'out' | 'in', t: 0 })
  const seed = useMemo(() => index * 1.7 + 0.3, [index])
  const scale =
    species.plan === 'dog'
      ? 1.15
      : species.plan === 'fox'
        ? 1.1
        : species.plan === 'cat'
          ? 1.1
          : 1.25
  const hh = headHeight(species.plan) * scale

  useEffect(() => {
    if (!lastAction || lastAction.petId !== pet.id) return
    action.current = { ...lastAction, start: -1 }
  }, [lastAction, pet.id])

  const toyColor =
    lastAction?.petId === pet.id && lastAction.kind === 'play'
      ? TOYS.find((t) => t.id === lastAction.itemId)?.color
      : undefined

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const g = root.current
    const b = body.current
    if (!g || !b) return
    const r = rig.current
    const spot = PET_SPOTS[zone][index]
    const target = new THREE.Vector3(...spot.pos)
    let a = action.current
    if (a && a.start < 0) a.start = t
    const dur = a?.kind === 'agility' ? AGILITY_SECONDS : ACTION_SECONDS
    const u = a ? Math.min(1, (t - a.start) / dur) : 0
    if (a && u >= 1) {
      action.current = null
      a = null
    }

    // ---- locomotion ----
    let moving = false
    let agilityPos: { x: number; y: number; z: number } | null = null
    if (a?.kind === 'agility' && zone === 'arena' && a.anim) {
      agilityPos = obstaclePoint(a.anim, u)
    }
    if (
      pop.current.phase === 'none' &&
      !agilityPos &&
      pos.current.distanceTo(target) > 6
    ) {
      pop.current = { phase: 'out', t: 0 }
    }
    let popScale = 1
    if (pop.current.phase !== 'none') {
      pop.current.t += dt / 0.28
      if (pop.current.phase === 'out') {
        popScale = Math.max(0, 1 - pop.current.t)
        if (pop.current.t >= 1) {
          pos.current.copy(target)
          pop.current = { phase: 'in', t: 0 }
        }
      } else {
        popScale = Math.min(1, pop.current.t * (1.25 - 0.25 * pop.current.t))
        if (pop.current.t >= 1) pop.current = { phase: 'none', t: 0 }
      }
    }

    let yOffset = 0
    if (agilityPos) {
      const prev = pos.current.clone()
      pos.current.set(agilityPos.x, 0, agilityPos.z)
      yOffset = agilityPos.y
      const dir = pos.current.clone().sub(prev)
      if (dir.lengthSq() > 1e-6)
        g.rotation.y = THREE.MathUtils.lerp(
          g.rotation.y,
          Math.atan2(dir.x, dir.z),
          0.3,
        )
      moving = true
    } else {
      const delta = target.clone().sub(pos.current)
      const dist = delta.length()
      if (dist > 0.04) {
        const step = Math.min(dist, dt * 2.4)
        pos.current.addScaledVector(delta.normalize(), step)
        const want = Math.atan2(delta.x, delta.z)
        g.rotation.y = lerpAngle(g.rotation.y, want, 0.15)
        moving = true
      } else {
        g.rotation.y = lerpAngle(g.rotation.y, spot.face, 0.06)
      }
    }
    g.position.set(pos.current.x, 0, pos.current.z)
    g.scale.setScalar(scale * popScale)

    // ---- idle life ----
    const happy = pet.stats.happiness / 100
    const breathe = 1 + Math.sin(t * 2.2 + seed) * 0.018
    b.scale.set(1, breathe, 1)
    b.position.set(0, yOffset, 0)
    b.rotation.set(0, 0, 0)
    if (r.tail) {
      r.tail.rotation.y =
        Math.sin(t * (4 + happy * 8) + seed) * (0.25 + happy * 0.45)
      r.tail.rotation.x = Math.sin(t * 1.3 + seed) * 0.08
    }
    if (r.head) {
      r.head.rotation.y =
        Math.sin(t * 0.45 + seed) * 0.35 + Math.sin(t * 1.7 + seed) * 0.05
      r.head.rotation.x = Math.sin(t * 0.6 + seed * 2) * 0.08
      r.head.rotation.z = 0
    }
    if (r.eyes) {
      const blink = (t + seed * 3) % 3.6 < 0.12
      r.eyes.scale.y = blink ? 0.12 : 1
    }
    r.ears?.forEach((e, i) => {
      const twitch = (t + seed + i) % 4.2 < 0.18 ? Math.sin(t * 40) * 0.25 : 0
      e.rotation.x = twitch
    })
    const gait = moving ? Math.sin(t * 11) * 0.65 : 0
    r.legs?.forEach((l, i) => {
      l.rotation.x = (i % 2 === 0 ? 1 : -1) * (i < 2 ? 1 : -1) * gait
      l.rotation.z = 0
    })
    r.wings?.forEach((w, i) => {
      w.rotation.z =
        (i === 0 ? -1 : 1) * (moving ? 0.6 + Math.sin(t * 22) * 0.5 : 0)
      w.rotation.x = 0
    })
    if (moving && !agilityPos) b.position.y = Math.abs(Math.sin(t * 11)) * 0.025

    // ---- actions ----
    const ease = Math.sin(Math.PI * u)
    if (sparkles.current)
      sparkles.current.visible =
        !!a && (a.kind === 'groom' || a.kind === 'contest')
    if (toy.current) toy.current.visible = !!a && a.kind === 'play'
    if (a) {
      const anim =
        a.kind === 'feed'
          ? 'feed'
          : a.kind === 'groom'
            ? 'groom'
            : a.kind === 'agility' && !agilityPos
              ? 'jump'
              : a.anim
      switch (anim) {
        case 'feed':
          if (r.head)
            r.head.rotation.x =
              0.55 * ease + Math.max(0, Math.sin(t * 9)) * 0.18 * ease
          b.rotation.x = 0.12 * ease
          break
        case 'groom':
          b.rotation.z = Math.sin(t * 38) * 0.14 * Math.max(0, 1 - u * 1.3)
          break
        case 'sit':
          b.rotation.x = -0.38 * ease
          b.position.y -= 0.04 * ease
          r.legs?.slice(0, 2).forEach((l) => (l.rotation.x = 0.38 * ease))
          r.legs?.slice(2).forEach((l) => (l.rotation.x = -0.9 * ease))
          break
        case 'spin':
          b.rotation.y = smoothstep(u) * Math.PI * 4
          break
        case 'jump':
          b.position.y += Math.abs(Math.sin(u * Math.PI * 2)) * 0.6
          r.legs?.forEach(
            (l, i) => (l.rotation.x = (i < 2 ? -0.7 : 0.7) * ease),
          )
          r.wings?.forEach(
            (w, i) =>
              (w.rotation.z =
                (i === 0 ? -1 : 1) * (0.8 + Math.sin(t * 26) * 0.6)),
          )
          break
        case 'rollover':
          b.rotation.z = smoothstep(u) * Math.PI * 2
          b.position.y += ease * 0.12
          break
        case 'beg':
          b.rotation.x = -1.0 * ease
          r.legs?.slice(0, 2).forEach((l) => (l.rotation.x = -1.1 * ease))
          r.wings?.forEach(
            (w, i) => (w.rotation.z = (i === 0 ? -1 : 1) * 1.2 * ease),
          )
          break
        case 'wave':
          b.rotation.x = -0.3 * ease
          if (r.legs?.[1])
            r.legs[1].rotation.x = (-1.4 + Math.sin(t * 14) * 0.35) * ease
          if (r.wings?.[1])
            r.wings[1].rotation.z = (1.4 + Math.sin(t * 14) * 0.4) * ease
          break
        case 'bow':
          b.rotation.x = 0.4 * ease
          r.legs?.slice(0, 2).forEach((l) => (l.rotation.x = -1.0 * ease))
          if (r.head) r.head.rotation.x = 0.3 * ease
          break
        default:
          if (agilityPos) {
            const gait2 = Math.sin(t * 16) * 0.8
            r.legs?.forEach(
              (l, i) =>
                (l.rotation.x =
                  (i % 2 === 0 ? 1 : -1) * (i < 2 ? 1 : -1) * gait2),
            )
            if (a.anim === 'tunnel') b.scale.y = 0.85
          }
      }
      if (toy.current && a.kind === 'play') {
        const tx = Math.sin(u * Math.PI * 3) * 0.5
        toy.current.position.set(
          0.55 + tx * 0.2,
          0.07 + Math.abs(Math.sin(u * Math.PI * 5)) * 0.5,
          0.45,
        )
      }
      if (sparkles.current && sparkles.current.visible) {
        sparkles.current.children.forEach((c, i) => {
          const k = (u * 1.6 + i / sparkles.current!.children.length) % 1
          const ang = i * 2.39 + t
          c.position.set(
            Math.cos(ang) * 0.35,
            0.15 + k * hh * 0.9,
            Math.sin(ang) * 0.35,
          )
          c.scale.setScalar(0.6 + Math.sin(k * Math.PI) * 0.8)
          c.rotation.y = t * 3
        })
      }
    }

    if (ring.current) {
      ring.current.visible = selected
      const m = ring.current.material as THREE.MeshBasicMaterial
      m.opacity = 0.45 + Math.sin(t * 3) * 0.2
    }
  })

  return (
    <group
      ref={root}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(pet.id)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        document.body.style.cursor = ''
      }}
    >
      <group ref={body}>
        {species.plan === 'bird' ? (
          <Bird fur={fur} pet={pet} reg={register} />
        ) : (
          <Quadruped
            plan={PLANS[species.plan]}
            fur={fur}
            pet={pet}
            reg={register}
          />
        )}
      </group>

      <mesh
        ref={ring}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.012, 0]}
        userData={{ noShadow: true }}
      >
        <ringGeometry args={[0.42, 0.52, 48]} />
        <meshBasicMaterial
          color="#f1cf6b"
          transparent
          opacity={0.5}
          depthWrite={false}
        />
      </mesh>

      <mesh ref={toy} visible={false} userData={{ noShadow: true }}>
        <sphereGeometry args={[0.065, 16, 12]} />
        <meshStandardMaterial color={toyColor ?? '#d7e83a'} roughness={0.8} />
      </mesh>

      <group ref={sparkles} visible={false}>
        {Array.from({ length: 10 }).map((_, i) => (
          <mesh key={i} userData={{ noShadow: true }}>
            <octahedronGeometry args={[0.025, 0]} />
            <meshStandardMaterial
              color="#fff2c0"
              emissive="#ffd770"
              emissiveIntensity={2.5}
            />
          </mesh>
        ))}
      </group>

      <Html
        position={[0, hh / scale + 0.18, 0]}
        center
        distanceFactor={9}
        zIndexRange={[8, 0]}
        style={{ pointerEvents: 'none' }}
      >
        <div
          style={{
            whiteSpace: 'nowrap',
            padding: '3px 10px',
            borderRadius: 999,
            fontFamily: 'Manrope, system-ui, sans-serif',
            fontWeight: 800,
            fontSize: 13,
            letterSpacing: 0.2,
            background: selected ? '#1f4d3d' : 'rgba(255,250,240,0.9)',
            color: selected ? '#f6e3a6' : '#23362e',
            boxShadow: '0 4px 14px rgba(20,30,20,0.25)',
            border: selected
              ? '1px solid #e0b84f'
              : '1px solid rgba(0,0,0,0.06)',
          }}
        >
          {pet.name}
        </div>
      </Html>
    </group>
  )
}

const smoothstep = (x: number) => x * x * (3 - 2 * x)

function lerpAngle(a: number, b: number, k: number) {
  let d = b - a
  while (d > Math.PI) d -= Math.PI * 2
  while (d < -Math.PI) d += Math.PI * 2
  return a + d * k
}
