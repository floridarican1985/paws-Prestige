import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { catalogById } from '@/game/fixtures'
import { COURSE, tunnelCurve } from './layout'
import { metal, phys, std, water } from './materials'
import { useSafeTexture } from './textures'

const colorsOf = (id: string) => catalogById(id)?.colors ?? { main: '#cccccc' }

/* ---------------------------------------------------------------- ground */

export function Ground() {
  const grass = useSafeTexture('grass.jpg', [70, 70])
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: grass,
        roughness: 0.95,
        color: '#d8e8c0',
      }),
    [grass],
  )
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[10, -0.02, 0]}
      material={mat}
    >
      <planeGeometry args={[220, 220]} />
    </mesh>
  )
}

/* ------------------------------------------------------------- backyard */

function Tree({
  position,
  leaf,
  trunk,
  scale = 1,
  seed = 0,
}: {
  position: [number, number, number]
  leaf: string
  trunk: string
  scale?: number
  seed?: number
}) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (ref.current)
      ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.6 + seed) * 0.012
  })
  const shades = useMemo(() => {
    const c = new THREE.Color(leaf)
    return [0.85, 1, 1.12].map((k) =>
      std(`#${c.clone().multiplyScalar(k).getHexString()}`, { rough: 0.85 }),
    )
  }, [leaf])
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.2, 0]} material={std(trunk, { rough: 0.95 })}>
        <cylinderGeometry args={[0.16, 0.26, 2.4, 10]} />
      </mesh>
      <mesh
        position={[0.35, 1.9, 0]}
        rotation={[0, 0, -0.7]}
        material={std(trunk, { rough: 0.95 })}
      >
        <cylinderGeometry args={[0.06, 0.1, 1, 8]} />
      </mesh>
      <group ref={ref} position={[0, 2.6, 0]}>
        {Array.from({ length: 7 }).map((_, i) => {
          const a = i * 2.1 + seed
          const r = i === 0 ? 0 : 0.75
          return (
            <mesh
              key={i}
              position={[
                Math.cos(a) * r,
                (i % 3) * 0.35 + (i === 0 ? 0.5 : 0),
                Math.sin(a) * r,
              ]}
              material={shades[i % 3]}
            >
              <icosahedronGeometry args={[i === 0 ? 1.15 : 0.85, 1]} />
            </mesh>
          )
        })}
      </group>
    </group>
  )
}

function Hedge({
  position,
  size,
}: {
  position: [number, number, number]
  size: [number, number, number]
}) {
  return (
    <mesh
      position={[position[0], size[1] / 2, position[2]]}
      material={std('#3d6a34', { rough: 0.95 })}
    >
      <boxGeometry args={size} />
    </mesh>
  )
}

function FlowerBed({
  position,
  colors,
}: {
  position: [number, number, number]
  colors: string[]
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]} material={std('#5a3e2a', { rough: 1 })}>
        <boxGeometry args={[2.2, 0.16, 0.8]} />
      </mesh>
      {Array.from({ length: 18 }).map((_, i) => (
        <group
          key={i}
          position={[-0.95 + (i % 9) * 0.24, 0.16, i < 9 ? -0.18 : 0.18]}
        >
          <mesh
            position={[0, 0.12, 0]}
            material={std('#4a7a34', { rough: 0.9 })}
          >
            <cylinderGeometry args={[0.012, 0.012, 0.24, 4]} />
          </mesh>
          <mesh
            position={[0, 0.26, 0]}
            material={std(colors[i % colors.length], { rough: 0.6 })}
          >
            <icosahedronGeometry args={[0.07, 0]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Lantern({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.6, 0]} material={metal('#2b2a28', 0.5)}>
        <cylinderGeometry args={[0.03, 0.04, 1.2, 8]} />
      </mesh>
      <mesh
        position={[0, 1.28, 0]}
        material={std('#fff0c8', { emissive: '#ffcf70', emissiveIntensity: 2 })}
        userData={{ noShadow: true }}
      >
        <boxGeometry args={[0.16, 0.2, 0.16]} />
      </mesh>
      <mesh position={[0, 1.42, 0]} material={metal('#2b2a28', 0.5)}>
        <coneGeometry args={[0.15, 0.1, 4]} />
      </mesh>
    </group>
  )
}

function Topiary({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.25, 0]} material={phys('#a7a097', { rough: 0.7 })}>
        <cylinderGeometry args={[0.28, 0.22, 0.5, 16]} />
      </mesh>
      <mesh position={[0, 0.8, 0]} material={std('#2f5e2c', { rough: 0.9 })}>
        <sphereGeometry args={[0.38, 16, 12]} />
      </mesh>
      <mesh position={[0, 1.35, 0]} material={std('#2f5e2c', { rough: 0.9 })}>
        <sphereGeometry args={[0.26, 16, 12]} />
      </mesh>
    </group>
  )
}

function Fountain({ itemId, stage }: { itemId: string; stage: number }) {
  const c = colorsOf(itemId)
  const tiered = catalogById(itemId)?.variant === 'tiered'
  const stone = phys(c.main, {
    rough: tiered ? 0.25 : 0.85,
    clearcoat: tiered ? 0.6 : 0,
  })
  const accent =
    stage >= 4 || tiered
      ? metal('#d4a53c', 0.25)
      : std(c.trim ?? c.main, { rough: 0.8 })
  const ripples = useRef<THREE.Group>(null)
  const drops = useRef<THREE.Group>(null)
  const tiers = tiered ? [1.1, 0.7, 0.4] : [0.75]
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    ripples.current?.children.forEach((m, i) => {
      const k = (t * 0.45 + i / 3) % 1
      m.scale.setScalar(0.3 + k * 1.6)
      ;((m as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity =
        0.35 * (1 - k)
    })
    drops.current?.children.forEach((m, i) => {
      const k = (t * 0.9 + i / 16) % 1
      const a = (i / 16) * Math.PI * 2
      const r = 0.12 + k * 0.6
      m.position.set(
        Math.cos(a) * r,
        1.9 + (tiered ? 0.8 : 0) + Math.sin(k * Math.PI) * 0.3 - k * 1.0,
        Math.sin(a) * r,
      )
    })
  })
  return (
    <group>
      <mesh position={[0, 0.3, 0]} material={stone}>
        <cylinderGeometry args={[2.1, 2.25, 0.6, 40, 1, true]} />
      </mesh>
      <mesh
        position={[0, 0.6, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        material={stone}
      >
        <torusGeometry args={[2.15, 0.14, 10, 48]} />
      </mesh>
      <mesh
        position={[0, 0.48, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={water()}
        userData={{ noShadow: true }}
      >
        <circleGeometry args={[2.05, 48]} />
      </mesh>
      <group ref={ripples} position={[0, 0.49, 0]}>
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            rotation={[-Math.PI / 2, 0, 0]}
            userData={{ noShadow: true }}
          >
            <ringGeometry args={[0.55, 0.6, 40]} />
            <meshBasicMaterial
              color="#ffffff"
              transparent
              opacity={0.3}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 0.9 + (tiered ? 0.4 : 0), 0]} material={stone}>
        <cylinderGeometry args={[0.16, 0.3, 1.2 + (tiered ? 0.8 : 0), 16]} />
      </mesh>
      {tiers.map((r, i) => {
        const y = 1.5 + i * 0.7
        return (
          <group key={i} position={[0, y, 0]}>
            <mesh material={stone}>
              <cylinderGeometry args={[r, r * 0.4, 0.22, 32]} />
            </mesh>
            <mesh
              position={[0, 0.1, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              material={accent}
            >
              <torusGeometry args={[r, 0.035, 8, 36]} />
            </mesh>
            <mesh
              position={[0, 0.105, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              material={water()}
              userData={{ noShadow: true }}
            >
              <circleGeometry args={[r * 0.95, 32]} />
            </mesh>
          </group>
        )
      })}
      <mesh position={[0, 1.9 + (tiered ? 1.45 : 0), 0]} material={accent}>
        <sphereGeometry args={[0.12, 16, 12]} />
      </mesh>
      <group ref={drops}>
        {Array.from({ length: 16 }).map((_, i) => (
          <mesh
            key={i}
            material={phys('#bfe6f5', { rough: 0.05, opacity: 0.7 })}
            userData={{ noShadow: true }}
          >
            <sphereGeometry args={[0.03, 6, 5]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function YardProp({ itemId }: { itemId: string }) {
  const c = colorsOf(itemId)
  const v = catalogById(itemId)?.variant
  if (v === 'pool')
    return (
      <group>
        <mesh
          position={[0, 0.2, 0]}
          material={phys(c.main, { rough: 0.3, clearcoat: 0.8 })}
        >
          <cylinderGeometry args={[1.2, 1.2, 0.4, 36, 1, true]} />
        </mesh>
        <mesh
          position={[0, 0.4, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          material={phys('#ffffff', { rough: 0.3, clearcoat: 0.8 })}
        >
          <torusGeometry args={[1.2, 0.08, 10, 40]} />
        </mesh>
        <mesh
          position={[0, 0.3, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={water()}
          userData={{ noShadow: true }}
        >
          <circleGeometry args={[1.15, 36]} />
        </mesh>
        <mesh
          position={[0.4, 0.36, 0.2]}
          rotation={[Math.PI / 2, 0, 0]}
          material={std('#e8553d', { rough: 0.5 })}
        >
          <torusGeometry args={[0.2, 0.07, 10, 20]} />
        </mesh>
      </group>
    )
  if (v === 'gazebo')
    return (
      <group>
        <mesh
          position={[0, 0.08, 0]}
          material={phys('#e9e4da', { rough: 0.6 })}
        >
          <cylinderGeometry args={[1.8, 1.9, 0.16, 8]} />
        </mesh>
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh
            key={i}
            position={[
              Math.cos((i / 8) * Math.PI * 2) * 1.6,
              1.3,
              Math.sin((i / 8) * Math.PI * 2) * 1.6,
            ]}
            material={std(c.main, { rough: 0.5 })}
          >
            <cylinderGeometry args={[0.06, 0.07, 2.4, 10]} />
          </mesh>
        ))}
        <mesh
          position={[0, 2.85, 0]}
          material={std(c.trim ?? '#3f6b4f', { rough: 0.6 })}
        >
          <coneGeometry args={[2.2, 1.1, 8]} />
        </mesh>
        <mesh position={[0, 3.5, 0]} material={metal('#c9a24a')}>
          <sphereGeometry args={[0.1, 12, 10]} />
        </mesh>
      </group>
    )
  return (
    <group>
      <mesh position={[0, 0.22, 0]} material={std(c.main, { rough: 0.9 })}>
        <cylinderGeometry args={[0.45, 0.35, 0.44, 20, 1, true]} />
      </mesh>
      <mesh position={[0, 0.02, 0]} material={std(c.main, { rough: 0.9 })}>
        <cylinderGeometry args={[0.35, 0.35, 0.04, 20]} />
      </mesh>
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh
          key={i}
          position={[
            Math.cos(i * 2.1) * 0.22 * (i % 2 ? 1 : 0.4),
            0.4 + Math.floor(i / 4) * 0.08,
            Math.sin(i * 2.1) * 0.22 * (i % 2 ? 1 : 0.4),
          ]}
          material={std(c.extra ?? '#d7e83a', { rough: 0.85 })}
        >
          <sphereGeometry args={[0.08, 14, 10]} />
        </mesh>
      ))}
    </group>
  )
}

function Bench({
  position,
  rotation = 0,
}: {
  position: [number, number, number]
  rotation?: number
}) {
  const wood = std('#8a6142', { rough: 0.7 })
  const iron = metal('#2b2a28', 0.55)
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.46, -0.15 + i * 0.15]} material={wood}>
          <boxGeometry args={[1.8, 0.05, 0.12]} />
        </mesh>
      ))}
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[0, 0.75 + i * 0.16, -0.28]}
          rotation={[-0.15, 0, 0]}
          material={wood}
        >
          <boxGeometry args={[1.8, 0.1, 0.04]} />
        </mesh>
      ))}
      {[-0.8, 0.8].map((x) => (
        <mesh key={x} position={[x, 0.45, -0.05]} material={iron}>
          <boxGeometry args={[0.06, 0.9, 0.5]} />
        </mesh>
      ))}
    </group>
  )
}

export function Backyard({
  yard,
  stage,
}: {
  yard: { fountain: string; prop: string; trees: string }
  stage: number
}) {
  const trees = colorsOf(yard.trees)
  const pathMat = phys('#cfc6b4', { rough: 0.85 })
  const stones = useMemo(() => {
    const out: [number, number, number, number][] = []
    for (let x = 0.8; x < 25.5; x += 0.85) {
      if (x > 9.5 && x < 14.5) continue
      out.push([x, 0, Math.sin(x * 2.3) * 0.12, (x * 13) % 1])
    }
    return out
  }, [])
  return (
    <group>
      {/* stepping-stone path from garden doors past the fountain to the arena */}
      {stones.map(([x, , z, r]) => (
        <mesh
          key={x}
          position={[
            x,
            0.01,
            z + 2.6 * Math.max(0, Math.min(1, 1 - Math.abs(x - 12) / 4)),
          ]}
          rotation={[-Math.PI / 2, 0, r * 3]}
          material={pathMat}
        >
          <circleGeometry args={[0.34 + r * 0.08, 7]} />
        </mesh>
      ))}
      {/* patio */}
      <mesh
        position={[2, 0.015, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={phys('#d9cdb6', { rough: 0.8 })}
      >
        <planeGeometry args={[3.6, 5]} />
      </mesh>
      <group position={[12, 0, -1.4]}>
        <Fountain itemId={yard.fountain} stage={stage} />
      </group>
      {[
        [4.5, -6.5, 1.1],
        [8.5, -9, 1.3],
        [16.5, -8.5, 1.2],
        [21, -4.5, 1.0],
        [21.5, 4, 0.9],
        [3.5, 6.5, 0.85],
      ].map(([x, z, s], i) => (
        <Tree
          key={i}
          position={[x, 0, z]}
          leaf={trees.main}
          trunk={trees.trim ?? '#5a4030'}
          scale={s}
          seed={i}
        />
      ))}
      <Hedge position={[12, 0, -11]} size={[22, 1.1, 0.8]} />
      <Hedge position={[2.6, 0, -8.5]} size={[0.8, 0.9, 5]} />
      <group position={[6.5, 0, -4.2]}>
        <Bench position={[0, 0, 0]} rotation={0.2} />
      </group>
      <group position={[17.8, 0, 3.4]}>
        <YardProp itemId={yard.prop} />
      </group>
      <FlowerBed
        position={[12, 0, -5.2]}
        colors={['#f2b7c6', '#ffffff', '#e05a6a']}
      />
      {stage >= 1 && (
        <>
          <FlowerBed
            position={[16.5, 0, -5]}
            colors={['#f5c227', '#ff8a3d', '#ffffff']}
          />
          <FlowerBed
            position={[7.5, 0, -6.5]}
            colors={['#9a7ae0', '#ffffff', '#f2b7c6']}
          />
          {[5, 9, 15, 19, 23].map((x) => (
            <Lantern key={x} position={[x, 0, 1.2]} />
          ))}
        </>
      )}
      {stage >= 2 &&
        [
          [9, -2.8],
          [15, -2.8],
          [9.2, 3.8],
          [14.8, 3.8],
        ].map(([x, z]) => <Topiary key={`${x}${z}`} position={[x, 0, z]} />)}
      {stage >= 4 && (
        <group position={[12, 0, -8.4]}>
          {[-1, 1].map((s) => (
            <mesh
              key={s}
              position={[s * 1.6, 1.4, 0]}
              material={phys('#f1eee8', { rough: 0.3, clearcoat: 0.6 })}
            >
              <cylinderGeometry args={[0.18, 0.22, 2.8, 16]} />
            </mesh>
          ))}
          <mesh position={[0, 2.95, 0]} material={metal('#d4a53c', 0.25)}>
            <boxGeometry args={[3.8, 0.3, 0.45]} />
          </mesh>
        </group>
      )}
    </group>
  )
}

/* ---------------------------------------------------------------- arena */

export function Arena({
  arena,
  stage,
}: {
  arena: { theme: string; jumps: string }
  stage: number
}) {
  const theme = colorsOf(arena.theme)
  const jumps = colorsOf(arena.jumps)
  const pro = catalogById(arena.jumps)?.variant === 'pro'
  const primary = phys(theme.main, { rough: 0.35, clearcoat: 0.6 })
  const trim = phys(theme.trim ?? '#ffffff', { rough: 0.35, clearcoat: 0.6 })
  const barMat = pro
    ? phys(jumps.main, { rough: 0.25, clearcoat: 1, metal: 0.3 })
    : null
  const glow = pro
    ? std(jumps.trim ?? '#59e0c5', {
        emissive: jumps.trim ?? '#59e0c5',
        emissiveIntensity: 1.8,
      })
    : null
  const tunnelGeo = useMemo(
    () =>
      new THREE.TubeGeometry(tunnelCurve, 48, COURSE.tunnel.radius, 20, false),
    [],
  )
  const tunnelRibs = useMemo(
    () => Array.from({ length: 9 }, (_, i) => tunnelCurve.getPointAt(i / 8)),
    [],
  )
  const fence = std('#f4f1ea', { rough: 0.5 })

  return (
    <group>
      {/* arena floor */}
      <mesh
        position={[34, 0.006, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={std('#c9ab82', { rough: 1 })}
      >
        <planeGeometry args={[17, 12.5]} />
      </mesh>
      <mesh
        position={[34, 0.008, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={std('#b89870', { rough: 1 })}
      >
        <ringGeometry args={[5.4, 5.5, 64]} />
      </mesh>
      {/* fence */}
      {[
        [34, -6.25, 17, 0],
        [34, 6.25, 17, 0],
        [25.5, -3.6, 5.3, Math.PI / 2],
        [25.5, 3.6, 5.3, Math.PI / 2],
        [42.5, 0, 12.5, Math.PI / 2],
      ].map(([x, z, len, rot], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, rot, 0]}>
          {[0.35, 0.75].map((y) => (
            <mesh key={y} position={[0, y, 0]} material={fence}>
              <boxGeometry args={[len, 0.07, 0.05]} />
            </mesh>
          ))}
          {Array.from({ length: Math.round(len / 1.4) + 1 }).map((_, k) => (
            <mesh
              key={k}
              position={[-len / 2 + k * (len / Math.round(len / 1.4)), 0.45, 0]}
              material={fence}
            >
              <boxGeometry args={[0.08, 0.9, 0.08]} />
            </mesh>
          ))}
        </group>
      ))}
      {/* bleachers */}
      <group position={[34, 0, -8.2]}>
        {[0, 1, 2, 3].map((i) => (
          <group key={i}>
            <mesh
              position={[0, 0.25 + i * 0.4, 1 - i * 0.55]}
              material={std('#8a8f96', { rough: 0.6, metal: 0.4 })}
            >
              <boxGeometry args={[12, 0.1, 0.5]} />
            </mesh>
            <mesh
              position={[0, i * 0.2 + 0.1, 1 - i * 0.55]}
              material={std('#5a5f66', { rough: 0.6 })}
            >
              <boxGeometry args={[12, 0.2 + i * 0.4, 0.06]} />
            </mesh>
          </group>
        ))}
        {/* banners */}
        {[-4.5, -1.5, 1.5, 4.5].map((x, i) => (
          <group key={x} position={[x, 0, -1.4]}>
            <mesh position={[0, 1.6, 0]} material={metal('#c0c4c9', 0.35)}>
              <cylinderGeometry args={[0.03, 0.03, 3.2, 8]} />
            </mesh>
            <mesh position={[0.4, 2.6, 0]} material={i % 2 ? trim : primary}>
              <boxGeometry args={[0.8, 1.1, 0.02]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* start / finish arch */}
      <group position={[29.3, 0, 0]}>
        {[-3.2, 3.2].map((z) => (
          <mesh key={z} position={[0, 1.4, z]} material={primary}>
            <boxGeometry args={[0.2, 2.8, 0.2]} />
          </mesh>
        ))}
        <mesh
          position={[0, 2.85, 0]}
          material={stage >= 3 ? metal('#d4a53c', 0.3) : trim}
        >
          <boxGeometry args={[0.3, 0.4, 6.6]} />
        </mesh>
        <mesh
          position={[0.02, 0.01, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={std('#ffffff', { rough: 0.8 })}
        >
          <planeGeometry args={[0.12, 6.4]} />
        </mesh>
      </group>

      {/* hurdles */}
      {COURSE.hurdles.xs.map((x) => (
        <group
          key={x}
          position={[x, 0, COURSE.hurdles.z]}
          rotation={[0, Math.PI / 2, 0]}
        >
          {[-0.65, 0.65].map((s) => (
            <group key={s} position={[s, 0, 0]}>
              <mesh position={[0, 0.5, 0]} material={barMat ?? primary}>
                <boxGeometry args={[0.08, 1, 0.08]} />
              </mesh>
              <mesh position={[0, 0.02, 0]} material={barMat ?? trim}>
                <boxGeometry args={[0.1, 0.04, 0.5]} />
              </mesh>
            </group>
          ))}
          <mesh
            position={[0, COURSE.hurdles.barHeight, 0]}
            rotation={[0, 0, Math.PI / 2]}
            material={glow ?? trim}
          >
            <cylinderGeometry args={[0.025, 0.025, 1.3, 10]} />
          </mesh>
          {!pro && (
            <mesh
              position={[0, COURSE.hurdles.barHeight, 0]}
              rotation={[0, 0, Math.PI / 2]}
              material={primary}
              scale={[1.02, 0.33, 1.02]}
            >
              <cylinderGeometry args={[0.025, 0.025, 1.3, 10]} />
            </mesh>
          )}
        </group>
      ))}

      {/* weave poles */}
      {Array.from({ length: COURSE.weave.count }).map((_, i) => (
        <group
          key={i}
          position={[
            COURSE.weave.x0 + i * COURSE.weave.spacing,
            0,
            COURSE.weave.z,
          ]}
        >
          <mesh position={[0, 0.5, 0]} material={i % 2 ? trim : primary}>
            <cylinderGeometry args={[0.025, 0.025, 1, 10]} />
          </mesh>
          <mesh position={[0, 0.015, 0]} material={metal('#8a8f96', 0.4)}>
            <cylinderGeometry args={[0.08, 0.08, 0.03, 12]} />
          </mesh>
        </group>
      ))}
      <mesh
        position={[COURSE.weave.x0 + 1.9, 0.02, COURSE.weave.z]}
        material={metal('#8a8f96', 0.4)}
      >
        <boxGeometry args={[4, 0.02, 0.08]} />
      </mesh>

      {/* tunnel */}
      <group position={[0, 0.12, 0]}>
        <mesh
          geometry={tunnelGeo}
          material={phys(theme.main, { rough: 0.55, side: THREE.DoubleSide })}
        />
        {tunnelRibs.map((p, i) => {
          const tangent = tunnelCurve.getTangentAt(i / 8)
          return (
            <mesh
              key={i}
              position={p}
              quaternion={new THREE.Quaternion().setFromUnitVectors(
                new THREE.Vector3(0, 0, 1),
                tangent,
              )}
              material={trim}
            >
              <torusGeometry
                args={[COURSE.tunnel.radius + 0.01, 0.02, 6, 24]}
              />
            </mesh>
          )
        })}
      </group>

      {/* balance beam */}
      <group position={[0, 0, COURSE.beam.z]}>
        <mesh
          position={[
            (COURSE.beam.x0 + COURSE.beam.x1) / 2,
            COURSE.beam.height,
            0,
          ]}
          material={barMat ?? std('#d6b48a', { rough: 0.6 })}
        >
          <boxGeometry args={[COURSE.beam.x1 - COURSE.beam.x0, 0.08, 0.3]} />
        </mesh>
        {[-1, 1].map((s) => {
          const x =
            s < 0
              ? COURSE.beam.x0 - COURSE.beam.ramp / 2
              : COURSE.beam.x1 + COURSE.beam.ramp / 2
          const ang = Math.atan2(COURSE.beam.height, COURSE.beam.ramp)
          return (
            <mesh
              key={s}
              position={[x, COURSE.beam.height / 2, 0]}
              rotation={[0, 0, s < 0 ? ang : -ang]}
              material={primary}
            >
              <boxGeometry
                args={[
                  Math.hypot(COURSE.beam.ramp, COURSE.beam.height),
                  0.06,
                  0.3,
                ]}
              />
            </mesh>
          )
        })}
        {[
          COURSE.beam.x0 + 0.2,
          (COURSE.beam.x0 + COURSE.beam.x1) / 2,
          COURSE.beam.x1 - 0.2,
        ].map((x) => (
          <mesh
            key={x}
            position={[x, COURSE.beam.height / 2, 0]}
            material={trim}
          >
            <boxGeometry args={[0.12, COURSE.beam.height, 0.5]} />
          </mesh>
        ))}
        {glow && (
          <mesh
            position={[
              (COURSE.beam.x0 + COURSE.beam.x1) / 2,
              COURSE.beam.height + 0.045,
              0.14,
            ]}
            material={glow}
          >
            <boxGeometry args={[COURSE.beam.x1 - COURSE.beam.x0, 0.01, 0.02]} />
          </mesh>
        )}
      </group>

      {/* gold podium at stage 3+ */}
      {stage >= 3 && (
        <group position={[39.5, 0, 4]}>
          {[
            [0, 0.5],
            [-0.8, 0.35],
            [0.8, 0.25],
          ].map(([x, h], i) => (
            <mesh
              key={i}
              position={[x, h / 2, 0]}
              material={
                i === 0
                  ? metal('#d4a53c', 0.25)
                  : i === 1
                    ? metal('#c0c4c9', 0.25)
                    : metal('#b07a4a', 0.3)
              }
            >
              <boxGeometry args={[0.8, h, 0.8]} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  )
}
