import * as THREE from 'three'
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { TOYS, speciesById, type ZoneId } from '@/game/fixtures'
import type { Pet, PetAction } from '@/game/store'
import { PET_SPOTS, obstaclePoint } from '../layout'
import { creatureHeight, recipeFor } from '../anatomy'
import { useCreatureGltf, applyFurToGltf } from '../creatureModel'
import { useFurSet } from './fur'
import { makeRegister, type Rig } from './rig'
import { coatFor, Quadruped, Bird } from '../Pet'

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
  const fur = useFurSet(pet.species, coat, pet.stats.hygiene / 100)
  const rig = useRef<Rig>({})
  const register = makeRegister(rig)
  const root = useRef<THREE.Group>(null)
  const body = useRef<THREE.Group>(null)
  const ring = useRef<THREE.Mesh>(null)
  const toy = useRef<THREE.Mesh>(null)
  const sparkles = useRef<THREE.Group>(null)
  const action = useRef<ActiveAction | null>(null)
  const pos = useRef(new THREE.Vector3(...PET_SPOTS[zone][index].pos))
  const pop = useRef({ phase: 'none' as 'none' | 'out' | 'in', t: 0 })
  const seed = useMemo(() => index * 1.7 + 0.3, [index])
  const recipe = useMemo(() => recipeFor(pet.species), [pet.species])
  const external = useCreatureGltf(pet.species)
  const scale =
    species.plan === 'dog'
      ? 1.15
      : species.plan === 'fox'
        ? 1.1
        : species.plan === 'cat'
          ? 1.1
          : 1.25
  const hh = creatureHeight(pet.species) * scale

  useEffect(() => {
    if (!lastAction || lastAction.petId !== pet.id) return
    action.current = { ...lastAction, start: -1 }
  }, [lastAction, pet.id])

  // keep a curated GLB in the same coat as the rest of the estate
  useEffect(() => {
    if (external) applyFurToGltf(external.scene, fur.body)
  }, [external, fur.body])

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

    // ---- living idle & gait ----
    const happy = pet.stats.happiness / 100
    const freq = recipe.gaitFreq * (moving ? 1 : 0.35)
    const gaitAmp = moving ? 1 : 0
    const breathe = 1 + Math.sin(t * 2.2 + seed) * 0.018
    b.scale.set(1, breathe, 1)
    b.position.set(0, yOffset, 0)
    b.rotation.set(0, 0, 0)
    b.rotation.x = Math.sin(t * freq + seed) * 0.02 * gaitAmp
    b.position.y += Math.abs(Math.sin(t * freq)) * 0.022 * gaitAmp
    r.hips?.forEach((hip, i) => {
      const ph = i === 0 || i === 3 ? 0 : Math.PI
      hip.rotation.x =
        Math.sin(t * freq + ph + seed) * (i < 2 ? 0.5 : 0.42) * gaitAmp
      hip.rotation.z = 0
      const knee = r.knees?.[i]
      if (knee)
        knee.rotation.x =
          Math.max(0, Math.sin(t * freq + ph + Math.PI / 2)) *
          (i < 2 ? 0.85 : -1.05) * gaitAmp
      const ankle = r.ankles?.[i]
      if (ankle)
        ankle.rotation.x =
          -Math.max(0, Math.sin(t * freq + ph + Math.PI * 0.9)) *
          (i < 2 ? 0.4 : 0.55) * gaitAmp
    })

    if (r.tail) {
      const amp = 0.25 + happy * 0.5
      r.tail.forEach((seg, i) => {
        seg.rotation.y =
          Math.sin(t * (4 + happy * 8) - i * 0.55 + seed) * amp * (0.5 + i * 0.3)
        seg.rotation.x = Math.sin(t * 1.3 + seed - i * 0.4) * 0.06
      })
    }
    if (r.head) {
      r.head.rotation.y =
        Math.sin(t * 0.45 + seed) * 0.35 + Math.sin(t * 1.7 + seed) * 0.05
      r.head.rotation.x =
        Math.sin(t * 0.6 + seed * 2) * 0.08 -
        Math.sin(t * freq + seed) * 0.04 * gaitAmp
      r.head.rotation.z = 0
    }
    if (r.jaw) r.jaw.rotation.x = 0.04 + Math.sin(t * 0.9 + seed) * 0.03
    if (r.eyes) {
      const blink = (t + seed * 3) % 3.6 < 0.12
      r.eyes.scale.y = blink ? 0.12 : 1
    }
    r.ears?.forEach((e, i) => {
      const twitch = (t + seed + i) % 4.2 < 0.18 ? Math.sin(t * 40) * 0.25 : 0
      e.rotation.x = twitch + Math.sin(t * 0.8 + i * 2 + seed) * 0.03
    })
    r.wings?.forEach((w, i) => {
      w.rotation.z = (i === 0 ? -1 : 1) * (moving ? 0.6 + Math.sin(t * 22) * 0.5 : 0)
      w.rotation.x = 0
    })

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
          if (r.jaw)
            r.jaw.rotation.x = 0.12 + Math.max(0, Math.sin(t * 9)) * 0.2
          break
        case 'groom':
          b.rotation.z = Math.sin(t * 38) * 0.14 * Math.max(0, 1 - u * 1.3)
          break
        case 'sit':
          b.rotation.x = -0.38 * ease
          b.position.y -= 0.04 * ease
          ;[2, 3].forEach((i) => {
            const h = r.hips?.[i]
            if (h) h.rotation.x = -0.35 * ease
            const k = r.knees?.[i]
            if (k) k.rotation.x = 1.5 * ease
            const an = r.ankles?.[i]
            if (an) an.rotation.x = -0.9 * ease
          })
          ;[0, 1].forEach((i) => {
            const h = r.hips?.[i]
            if (h) h.rotation.x = 0.38 * ease
          })
          break
        case 'spin':
          b.rotation.y = smoothstep(u) * Math.PI * 4
          break
        case 'jump':
          b.position.y += Math.abs(Math.sin(u * Math.PI * 2)) * 0.6
          ;[0, 1].forEach((i) => {
            const h = r.hips?.[i]
            if (h) h.rotation.x = -0.7 * ease
            const k = r.knees?.[i]
            if (k) k.rotation.x = -0.3 * ease
          })
          ;[2, 3].forEach((i) => {
            const h = r.hips?.[i]
            if (h) h.rotation.x = 0.7 * ease
            const k = r.knees?.[i]
            if (k) k.rotation.x = 0.5 * ease
          })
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
          ;[0, 1].forEach((i) => {
            const h = r.hips?.[i]
            if (h) h.rotation.x = -1.1 * ease
            const k = r.knees?.[i]
            if (k) k.rotation.x = -0.4 * ease
          })
          r.wings?.forEach((w, i) => {
            w.rotation.z = (i === 0 ? -1 : 1) * 1.2 * ease
          })
          break
        case 'wave':
          b.rotation.x = -0.3 * ease
          {
            const h = r.hips?.[1]
            if (h) h.rotation.x = (-1.4 + Math.sin(t * 14) * 0.35) * ease
            const k = r.knees?.[1]
            if (k) k.rotation.x = -0.35 * ease
            const w = r.wings?.[1]
            if (w) w.rotation.z = (1.4 + Math.sin(t * 14) * 0.4) * ease
          }
          break
        case 'bow':
          b.rotation.x = 0.4 * ease
          ;[0, 1].forEach((i) => {
            const h = r.hips?.[i]
            if (h) h.rotation.x = 0.9 * ease
            const k = r.knees?.[i]
            if (k) k.rotation.x = 0.55 * ease
          })
          if (r.head) r.head.rotation.x = 0.3 * ease
          break
        default:
          if (agilityPos) {
            r.hips?.forEach((h, i) => {
              const ph = i === 0 || i === 3 ? 0 : Math.PI
              h.rotation.x = Math.sin(t * 16 + ph) * 0.7
            })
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

  const renderCreature = () => {
    if (external) {
      return (
        <group ref={body}>
          <primitive object={external.scene} />
        </group>
      )
    }
    return (
      <group ref={body}>
        {species.plan === 'bird' ? (
          <Bird fur={fur} reg={register} pet={pet} />
        ) : (
          <Quadruped species={pet.species} fur={fur} reg={register} pet={pet} />
        )}
      </group>
    )
  }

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
      {renderCreature()}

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
