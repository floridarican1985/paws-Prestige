import * as THREE from 'three'
import { useMemo } from 'react'
import { Html, RoundedBox } from '@react-three/drei'
import { catalogById } from '@/game/fixtures'
import type { Pet } from '@/game/store'
import { NOOK_X } from './layout'
import { glass, metal, phys, std, water } from './materials'
import { useSafeTexture } from './textures'

const WALL = '#efe6d6'
const WALL_H = 3.2
const colorsOf = (id: string) => catalogById(id)?.colors ?? { main: '#cccccc' }

/* ---------------------------------------------------------------- shell */

function Wall({
  from,
  to,
  z,
  x,
  h = WALL_H,
  stage,
}: {
  from: number
  to: number
  z?: number
  x?: number
  h?: number
  stage: number
}) {
  const len = to - from
  const along = z !== undefined
  const mid = (from + to) / 2
  const pos: [number, number, number] = along
    ? [mid, h / 2, z!]
    : [x!, h / 2, mid]
  const size: [number, number, number] = along ? [len, h, 0.2] : [0.2, h, len]
  const trimSize: [number, number, number] = along
    ? [len, 0.06, 0.24]
    : [0.24, 0.06, len]
  const trim =
    stage >= 3 ? metal('#d4a53c', 0.3) : std('#ffffff', { rough: 0.5 })
  return (
    <group>
      <mesh position={pos} material={std(WALL, { rough: 0.92 })}>
        <boxGeometry args={size} />
      </mesh>
      {/* wainscot */}
      <mesh
        position={[pos[0], 0.5, pos[2]]}
        material={std(stage >= 2 ? '#2f5a4a' : '#d9ccb4', { rough: 0.7 })}
      >
        <boxGeometry
          args={[size[0] + (along ? 0 : 0.02), 1, size[2] + (along ? 0.02 : 0)]}
        />
      </mesh>
      <mesh position={[pos[0], 1.02, pos[2]]} material={trim}>
        <boxGeometry args={trimSize} />
      </mesh>
      <mesh position={[pos[0], h - 0.05, pos[2]]} material={trim}>
        <boxGeometry args={[trimSize[0], 0.1, trimSize[2]]} />
      </mesh>
      <mesh
        position={[pos[0], 0.06, pos[2]]}
        material={std('#ffffff', { rough: 0.5 })}
      >
        <boxGeometry args={[trimSize[0], 0.12, trimSize[2]]} />
      </mesh>
    </group>
  )
}

function Window({ x, width = 1.8 }: { x: number; width?: number }) {
  const frame = std('#fbfaf6', { rough: 0.45 })
  return (
    <group position={[x, 1.85, -5.88]}>
      <mesh
        material={std('#ffe9c2', {
          emissive: '#ffd9a0',
          emissiveIntensity: 1.4,
        })}
        userData={{ noShadow: true }}
      >
        <planeGeometry args={[width, 1.5]} />
      </mesh>
      {[
        [0, 0.78, width + 0.16, 0.08],
        [0, -0.78, width + 0.2, 0.1],
        [0, 0, width, 0.05],
      ].map(([px, py, w, h], i) => (
        <mesh key={i} position={[px, py, 0.04]} material={frame}>
          <boxGeometry args={[w, h, 0.08]} />
        </mesh>
      ))}
      {[-width / 2, 0, width / 2].map((px, i) => (
        <mesh key={i} position={[px, 0, 0.04]} material={frame}>
          <boxGeometry args={[0.07, 1.6, 0.08]} />
        </mesh>
      ))}
    </group>
  )
}

/* ---------------------------------------------------------------- nooks */

function Bowls({ itemId }: { itemId: string }) {
  const c = colorsOf(itemId)
  const isMetal = catalogById(itemId)?.variant === 'metal'
  const bowl = isMetal
    ? metal(c.main, itemId === 'bowl-gold' ? 0.22 : 0.3)
    : phys(c.main, { rough: 0.35, clearcoat: 0.8 })
  const rim = isMetal
    ? metal(c.trim ?? c.main, 0.25)
    : phys(c.trim ?? c.main, { rough: 0.3, clearcoat: 0.8 })
  return (
    <group>
      {[-0.28, 0.28].map((x, i) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.06, 0]} material={bowl}>
            <cylinderGeometry args={[0.17, 0.13, 0.12, 28, 1, true]} />
          </mesh>
          <mesh position={[0, 0.005, 0]} material={bowl}>
            <cylinderGeometry args={[0.13, 0.13, 0.01, 28]} />
          </mesh>
          <mesh
            position={[0, 0.12, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            material={rim}
          >
            <torusGeometry args={[0.17, 0.012, 8, 32]} />
          </mesh>
          {i === 0 ? (
            <group position={[0, 0.085, 0]}>
              {Array.from({ length: 14 }).map((_, k) => (
                <mesh
                  key={k}
                  position={[
                    Math.cos(k * 2.4) * 0.09 * ((k % 3) / 3 + 0.3),
                    (k % 2) * 0.015,
                    Math.sin(k * 2.4) * 0.09 * ((k % 3) / 3 + 0.3),
                  ]}
                  material={std('#8a5a2e', { rough: 0.9 })}
                >
                  <sphereGeometry args={[0.025, 6, 5]} />
                </mesh>
              ))}
            </group>
          ) : (
            <mesh
              position={[0, 0.095, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              material={water()}
              userData={{ noShadow: true }}
            >
              <circleGeometry args={[0.155, 28]} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  )
}

function TreatJar() {
  return (
    <group>
      <mesh position={[0, 0.17, 0]} material={glass()}>
        <cylinderGeometry args={[0.11, 0.11, 0.32, 24]} />
      </mesh>
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh
          key={i}
          position={[
            Math.cos(i * 1.9) * 0.05,
            0.04 + Math.floor(i / 3) * 0.04,
            Math.sin(i * 1.9) * 0.05,
          ]}
          rotation={[i, i * 0.6, 0]}
          material={std(i % 2 ? '#b8743a' : '#d9a35e', { rough: 0.8 })}
        >
          <capsuleGeometry args={[0.018, 0.04, 4, 6]} />
        </mesh>
      ))}
      <mesh position={[0, 0.35, 0]} material={metal('#c9a24a', 0.3)}>
        <cylinderGeometry args={[0.12, 0.12, 0.04, 24]} />
      </mesh>
      <mesh position={[0, 0.39, 0]} material={metal('#c9a24a', 0.3)}>
        <sphereGeometry args={[0.03, 12, 10]} />
      </mesh>
    </group>
  )
}

function Bed({ itemId, fabric }: { itemId: string; fabric: THREE.Texture }) {
  const c = colorsOf(itemId)
  const canopy = catalogById(itemId)?.variant === 'canopy'
  const velvet = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: c.main,
        map: fabric,
        roughness: 0.85,
        sheen: 1,
        sheenColor: new THREE.Color(c.trim ?? '#ffffff'),
        sheenRoughness: 0.4,
      }),
    [c.main, c.trim, fabric],
  )
  return (
    <group>
      <mesh
        position={[0, 0.16, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        material={velvet}
      >
        <torusGeometry args={[0.55, 0.16, 18, 40]} />
      </mesh>
      <mesh position={[0, 0.1, 0]} material={velvet}>
        <cylinderGeometry args={[0.56, 0.58, 0.16, 40]} />
      </mesh>
      <mesh
        position={[0, 0.19, 0]}
        material={phys(c.trim ?? c.main, { rough: 0.8, sheen: '#ffffff' })}
        scale={[1, 0.25, 1]}
      >
        <sphereGeometry args={[0.45, 28, 14]} />
      </mesh>
      {canopy && (
        <group>
          {[
            [-0.6, -0.6],
            [0.6, -0.6],
            [-0.6, 0.6],
            [0.6, 0.6],
          ].map(([x, z], i) => (
            <mesh
              key={i}
              position={[x, 0.8, z]}
              material={metal('#e0b84f', 0.3)}
            >
              <cylinderGeometry args={[0.025, 0.025, 1.6, 10]} />
            </mesh>
          ))}
          <mesh
            position={[0, 1.75, 0]}
            material={phys(c.main, {
              rough: 0.6,
              sheen: '#ffd9e0',
              side: THREE.DoubleSide,
            })}
          >
            <coneGeometry args={[0.95, 0.45, 4, 1, true]} />
          </mesh>
          <mesh position={[0, 2.02, 0]} material={metal('#e0b84f', 0.25)}>
            <sphereGeometry args={[0.06, 12, 10]} />
          </mesh>
        </group>
      )}
    </group>
  )
}

function ToyBox() {
  return (
    <group>
      <RoundedBox
        args={[0.6, 0.38, 0.42]}
        radius={0.03}
        position={[0, 0.19, 0]}
        material={std('#a0714a', { rough: 0.65 })}
      />
      <mesh
        position={[0, 0.39, -0.24]}
        rotation={[-1.1, 0, 0]}
        material={std('#8a5f3c', { rough: 0.65 })}
      >
        <boxGeometry args={[0.62, 0.03, 0.44]} />
      </mesh>
      <mesh
        position={[-0.12, 0.42, 0.02]}
        material={std('#d7e83a', { rough: 0.85 })}
      >
        <sphereGeometry args={[0.07, 16, 12]} />
      </mesh>
      <mesh
        position={[0.12, 0.42, 0.04]}
        rotation={[0.4, 0.5, 0.2]}
        material={std('#c2402f', { rough: 0.9 })}
      >
        <torusGeometry args={[0.07, 0.025, 8, 18]} />
      </mesh>
    </group>
  )
}

function Decor({ itemId }: { itemId: string }) {
  const c = colorsOf(itemId)
  const v = catalogById(itemId)?.variant
  if (v === 'lamp')
    return (
      <group>
        <mesh position={[0, 0.03, 0]} material={metal(c.main)}>
          <cylinderGeometry args={[0.16, 0.18, 0.05, 24]} />
        </mesh>
        <mesh position={[0, 0.7, 0]} material={metal(c.main)}>
          <cylinderGeometry args={[0.015, 0.015, 1.4, 8]} />
        </mesh>
        <mesh
          position={[0, 1.42, 0]}
          material={phys('#f7ead0', {
            rough: 0.7,
            emissive: '#ffcf80',
            emissiveIntensity: 0.9,
            side: THREE.DoubleSide,
          })}
        >
          <cylinderGeometry args={[0.14, 0.24, 0.28, 24, 1, true]} />
        </mesh>
        <pointLight
          position={[0, 1.35, 0.1]}
          color="#ffc778"
          intensity={2.2}
          distance={3.2}
          decay={2}
        />
      </group>
    )
  if (v === 'shelf')
    return (
      <group>
        <mesh position={[0, 0.7, 0]} material={std(c.main, { rough: 0.55 })}>
          <boxGeometry args={[0.7, 1.4, 0.3]} />
        </mesh>
        {[0.45, 0.95].map((y) => (
          <group key={y}>
            <mesh
              position={[0, y, 0.02]}
              material={std('#3f2a1a', { rough: 0.6 })}
            >
              <boxGeometry args={[0.62, 0.36, 0.28]} />
            </mesh>
            {[-0.18, 0, 0.18].map((x, i) => (
              <group key={x} position={[x, y - 0.15, 0.06]}>
                <mesh
                  position={[0, 0.03, 0]}
                  material={std('#222', { rough: 0.5 })}
                >
                  <boxGeometry args={[0.07, 0.05, 0.07]} />
                </mesh>
                <mesh
                  position={[0, 0.13, 0]}
                  material={metal(
                    i === 1 ? '#c0c4c9' : (c.trim ?? '#e2b64a'),
                    0.2,
                  )}
                >
                  <cylinderGeometry args={[0.05, 0.02, 0.14, 16]} />
                </mesh>
              </group>
            ))}
          </group>
        ))}
      </group>
    )
  return <Plant pot={c.trim ?? '#b5643a'} leaf={c.main} />
}

function Plant({
  pot,
  leaf,
  scale = 1,
}: {
  pot: string
  leaf: string
  scale?: number
}) {
  return (
    <group scale={scale}>
      <mesh
        position={[0, 0.2, 0]}
        material={phys(pot, { rough: 0.6, clearcoat: 0.3 })}
      >
        <cylinderGeometry args={[0.2, 0.15, 0.4, 20]} />
      </mesh>
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh
          key={i}
          position={[
            Math.cos(i * 0.7) * 0.1,
            0.62 + (i % 3) * 0.12,
            Math.sin(i * 0.7) * 0.1,
          ]}
          rotation={[Math.cos(i * 0.7) * 0.7, i * 0.7, Math.sin(i * 0.7) * 0.7]}
          material={std(leaf, { rough: 0.6, side: THREE.DoubleSide })}
          scale={[0.3, 1, 0.08]}
        >
          <sphereGeometry args={[0.28, 10, 8]} />
        </mesh>
      ))}
    </group>
  )
}

function Nook({
  pet,
  x,
  fabric,
  stage,
}: {
  pet: Pet | undefined
  x: number
  fabric: THREE.Texture
  stage: number
}) {
  const accent =
    ['#2f5a4a', '#7a3b2e', '#2f4a6a'][
      NOOK_X.indexOf(x as (typeof NOOK_X)[number])
    ] ?? '#2f5a4a'
  return (
    <group position={[x, 0, 0]}>
      {/* back panel and arch */}
      <mesh position={[0, 1.3, -5.86]} material={std(accent, { rough: 0.85 })}>
        <boxGeometry args={[3.1, 2.6, 0.04]} />
      </mesh>
      <mesh
        position={[0, 2.62, -5.84]}
        rotation={[0, 0, 0]}
        material={
          stage >= 3 ? metal('#d4a53c') : std('#fbfaf6', { rough: 0.45 })
        }
      >
        <torusGeometry args={[1.55, 0.05, 8, 32, Math.PI]} />
      </mesh>
      {/* mat */}
      <mesh
        position={[0, 0.012, -3.6]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={phys('#efe7da', { rough: 0.95, sheen: '#ffffff' })}
      >
        <planeGeometry args={[3, 4.4]} />
      </mesh>
      <group position={[0.15, 0, -4.9]}>
        <Bed itemId={pet?.nook.bed ?? 'bed-plush'} fabric={fabric} />
      </group>
      <group position={[-0.65, 0, -3.1]}>
        <Bowls itemId={pet?.nook.bowl ?? 'bowl-ceramic'} />
      </group>
      <group position={[1.05, 0, -3.3]}>
        <TreatJar />
      </group>
      <group position={[-1.0, 0, -5.5]} rotation={[0, 0.2, 0]}>
        <ToyBox />
      </group>
      <group position={[1.15, 0, -5.55]}>
        <Decor itemId={pet?.nook.decor ?? 'decor-fern'} />
      </group>
      {/* nameplate */}
      <mesh
        position={[0, 2.25, -5.82]}
        material={phys('#e6c477', { rough: 0.35, metal: 0.25, clearcoat: 0.8 })}
      >
        <boxGeometry args={[1.1, 0.26, 0.03]} />
      </mesh>
      {pet && (
        <Html
          position={[0, 2.25, -5.78]}
          center
          transform
          distanceFactor={2.2}
          zIndexRange={[5, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div
            style={{
              fontFamily: 'Fraunces, Georgia, serif',
              fontWeight: 700,
              fontSize: 26,
              color: '#3b2710',
              letterSpacing: 1,
            }}
          >
            {pet.name}
          </div>
        </Html>
      )}
    </group>
  )
}

/* --------------------------------------------------------------- lounge */

function Sofa({ itemId, fabric }: { itemId: string; fabric: THREE.Texture }) {
  const c = colorsOf(itemId)
  const leather = catalogById(itemId)?.variant === 'leather'
  const upholstery = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: c.main,
        map: leather ? null : fabric,
        roughness: leather ? 0.42 : 0.88,
        clearcoat: leather ? 0.5 : 0,
        clearcoatRoughness: 0.35,
        sheen: leather ? 0 : 1,
        sheenColor: new THREE.Color('#ffffff'),
        sheenRoughness: 0.6,
      }),
    [c.main, leather, fabric],
  )
  const legs = std(c.trim ?? '#3b2618', { rough: 0.5 })
  return (
    <group>
      <RoundedBox
        args={[3.2, 0.42, 1.05]}
        radius={0.08}
        smoothness={4}
        position={[0, 0.36, 0]}
        material={upholstery}
      />
      <RoundedBox
        args={[3.2, 0.7, 0.28]}
        radius={0.1}
        smoothness={4}
        position={[0, 0.85, -0.42]}
        material={upholstery}
      />
      {[-1, 1].map((s) => (
        <RoundedBox
          key={s}
          args={[0.28, 0.58, 1.05]}
          radius={0.1}
          smoothness={4}
          position={[s * 1.6, 0.6, 0]}
          material={upholstery}
        />
      ))}
      {[-0.74, 0.74].map((x) => (
        <RoundedBox
          key={x}
          args={[1.42, 0.18, 0.82]}
          radius={0.07}
          smoothness={4}
          position={[x, 0.65, 0.08]}
          material={upholstery}
        />
      ))}
      {[-0.95, 0.95].map((x) => (
        <RoundedBox
          key={x}
          args={[0.5, 0.42, 0.14]}
          radius={0.06}
          position={[x, 0.95, -0.22]}
          rotation={[-0.2, 0, x > 0 ? -0.1 : 0.1]}
          material={phys('#c9a24a', { rough: 0.8, sheen: '#fff3d0' })}
        />
      ))}
      {[
        [-1.55, -0.42],
        [1.55, -0.42],
        [-1.55, 0.42],
        [1.55, 0.42],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.07, z]} material={legs}>
          <cylinderGeometry args={[0.04, 0.03, 0.14, 10]} />
        </mesh>
      ))}
    </group>
  )
}

function Rug({ itemId, fabric }: { itemId: string; fabric: THREE.Texture }) {
  const c = colorsOf(itemId)
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: c.main,
        map: fabric,
        roughness: 1,
      }),
    [c.main, fabric],
  )
  return (
    <group>
      <mesh
        position={[0, 0.015, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={mat}
      >
        <planeGeometry args={[5.4, 3.8]} />
      </mesh>
      {c.trim && (
        <mesh
          position={[0, 0.017, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={std(c.trim, { rough: 1 })}
        >
          <ringGeometry args={[1.45, 1.6, 4, 1, Math.PI / 4]} />
        </mesh>
      )}
      {itemId === 'rug-champion' && (
        <mesh
          position={[0, 0.018, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={std('#e0b84f', { rough: 0.6, metal: 0.4 })}
        >
          <circleGeometry args={[0.6, 6]} />
        </mesh>
      )}
    </group>
  )
}

function Feature({
  itemId,
  fabric,
}: {
  itemId: string
  fabric: THREE.Texture
}) {
  const c = colorsOf(itemId)
  const v = catalogById(itemId)?.variant
  const sisal = std('#c8a978', { rough: 1 })
  const plush = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: c.trim ?? '#e9dfcf',
        map: fabric,
        roughness: 1,
      }),
    [c.trim, fabric],
  )
  if (v === 'perch')
    return (
      <group>
        <mesh position={[0, 0.05, 0]} material={std('#6b4a2f', { rough: 0.7 })}>
          <cylinderGeometry args={[0.4, 0.45, 0.1, 24]} />
        </mesh>
        <mesh
          position={[0, 0.9, 0]}
          rotation={[0, 0, 0.08]}
          material={std(c.main, { rough: 0.85 })}
        >
          <cylinderGeometry args={[0.06, 0.09, 1.8, 10]} />
        </mesh>
        {[0.9, 1.4, 1.75].map((y, i) => (
          <mesh
            key={y}
            position={[0, y, 0]}
            rotation={[0, i * 1.3, Math.PI / 2 + (i - 1) * 0.12]}
            material={std(c.main, { rough: 0.85 })}
          >
            <cylinderGeometry args={[0.035, 0.045, 1.1 - i * 0.2, 8]} />
          </mesh>
        ))}
        <Plant pot="#6b4a2f" leaf={c.trim ?? '#3f7a3a'} scale={0.5} />
      </group>
    )
  if (v === 'tower')
    return (
      <group>
        {[0, 0.65, 1.3, 1.95].map((y, i) => (
          <group key={y}>
            <RoundedBox
              args={[0.9 - i * 0.1, 0.1, 0.9 - i * 0.1]}
              radius={0.03}
              position={[0, y + 0.05, 0]}
              material={plush}
            />
            {i < 3 && (
              <mesh
                position={[i % 2 ? 0.25 : -0.25, y + 0.38, i % 2 ? -0.2 : 0.2]}
                material={sisal}
              >
                <cylinderGeometry args={[0.08, 0.08, 0.56, 14]} />
              </mesh>
            )}
          </group>
        ))}
        <mesh position={[0, 2.18, 0]} material={plush} scale={[1, 0.35, 1]}>
          <sphereGeometry args={[0.34, 20, 12]} />
        </mesh>
      </group>
    )
  return (
    <group>
      <RoundedBox
        args={[0.7, 0.1, 0.7]}
        radius={0.03}
        position={[0, 0.05, 0]}
        material={plush}
      />
      <mesh position={[0, 0.65, 0]} material={sisal}>
        <cylinderGeometry args={[0.1, 0.1, 1.1, 16]} />
      </mesh>
      <RoundedBox
        args={[0.5, 0.08, 0.5]}
        radius={0.03}
        position={[0, 1.24, 0]}
        material={plush}
      />
    </group>
  )
}

function Lounge({
  lounge,
  fabric,
  stage,
}: {
  lounge: { sofa: string; rug: string; feature: string }
  fabric: THREE.Texture
  stage: number
}) {
  const wood = std('#5a3b24', { rough: 0.45 })
  return (
    <group>
      <group position={[-5, 0, -0.3]}>
        <Rug itemId={lounge.rug} fabric={fabric} />
      </group>
      <group position={[-5.2, 0, -4.7]}>
        <Sofa itemId={lounge.sofa} fabric={fabric} />
      </group>
      {/* coffee table */}
      <group position={[-5, 0, -2.4]}>
        <mesh
          position={[0, 0.42, 0]}
          material={phys('#5a3b24', { rough: 0.25, clearcoat: 0.9 })}
        >
          <cylinderGeometry args={[0.7, 0.7, 0.05, 40]} />
        </mesh>
        <mesh
          position={[0, 0.2, 0]}
          material={stage >= 3 ? metal('#d4a53c') : wood}
        >
          <cylinderGeometry args={[0.08, 0.2, 0.4, 16]} />
        </mesh>
        <mesh
          position={[0.25, 0.5, 0.1]}
          material={phys('#e9e4da', { rough: 0.2, clearcoat: 1 })}
        >
          <cylinderGeometry args={[0.07, 0.06, 0.1, 18]} />
        </mesh>
        <mesh
          position={[-0.2, 0.47, -0.05]}
          rotation={[0, 0.4, 0]}
          material={std('#2f5a4a', { rough: 0.7 })}
        >
          <boxGeometry args={[0.36, 0.04, 0.26]} />
        </mesh>
      </group>
      {/* feature: scratching post / perch / tower */}
      <group position={[-8.7, 0, -3.6]}>
        <Feature itemId={lounge.feature} fabric={fabric} />
      </group>
      {/* floor lamp */}
      <group position={[-2.6, 0, -5.2]}>
        <mesh position={[0, 0.03, 0]} material={metal('#c79a45')}>
          <cylinderGeometry args={[0.2, 0.22, 0.05, 24]} />
        </mesh>
        <mesh position={[0, 0.85, 0]} material={metal('#c79a45')}>
          <cylinderGeometry args={[0.015, 0.015, 1.7, 8]} />
        </mesh>
        <mesh
          position={[0, 1.72, 0]}
          material={phys('#f7ead0', {
            rough: 0.7,
            emissive: '#ffcf80',
            emissiveIntensity: 0.9,
            side: THREE.DoubleSide,
          })}
        >
          <cylinderGeometry args={[0.18, 0.3, 0.34, 24, 1, true]} />
        </mesh>
        <pointLight
          position={[0, 1.6, 0.2]}
          color="#ffc778"
          intensity={3}
          distance={5}
          decay={2}
        />
      </group>
      {/* fireplace */}
      <group position={[-1.4, 0, -5.75]}>
        <mesh position={[0, 0.65, 0]} material={std('#e9e2d4', { rough: 0.6 })}>
          <boxGeometry args={[1.6, 1.3, 0.35]} />
        </mesh>
        <mesh
          position={[0, 0.45, 0.13]}
          material={std('#1a1412', { rough: 0.9 })}
        >
          <boxGeometry args={[0.9, 0.7, 0.12]} />
        </mesh>
        <mesh
          position={[0, 0.32, 0.2]}
          material={std('#ff9a3c', {
            emissive: '#ff7a1a',
            emissiveIntensity: 2.2,
          })}
          userData={{ noShadow: true }}
        >
          <coneGeometry args={[0.18, 0.35, 8]} />
        </mesh>
        <pointLight
          position={[0, 0.45, 0.5]}
          color="#ff9a4a"
          intensity={2}
          distance={4}
          decay={2}
        />
        <mesh
          position={[0, 1.33, 0.02]}
          material={
            stage >= 3 ? metal('#d4a53c') : std('#fbfaf6', { rough: 0.5 })
          }
        >
          <boxGeometry args={[1.8, 0.08, 0.45]} />
        </mesh>
        <mesh position={[0, 2.1, -0.05]} material={metal('#c9a24a', 0.35)}>
          <torusGeometry args={[0.45, 0.04, 10, 36]} />
        </mesh>
        <mesh
          position={[0, 2.1, -0.07]}
          material={phys('#cfd9dc', { rough: 0.02, metal: 1 })}
        >
          <circleGeometry args={[0.44, 36]} />
        </mesh>
      </group>
      {/* bookshelf on the right wall */}
      <group position={[-0.35, 0, -3.2]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 1.1, 0]} material={wood}>
          <boxGeometry args={[1.6, 2.2, 0.35]} />
        </mesh>
        {[0.4, 0.9, 1.4, 1.9].map((y, row) => (
          <group key={y}>
            {Array.from({ length: 9 }).map((_, k) => (
              <mesh
                key={k}
                position={[-0.65 + k * 0.15, y + 0.12, 0.05]}
                rotation={[0, 0, (k + row) % 5 === 0 ? 0.15 : 0]}
                material={std(
                  ['#7a2e2a', '#2f5a4a', '#c9a24a', '#2f4a6a', '#e9dfcf'][
                    (k + row) % 5
                  ],
                  { rough: 0.7 },
                )}
              >
                <boxGeometry
                  args={[0.11, 0.3 - ((k * 7 + row) % 3) * 0.04, 0.24]}
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      <group position={[-9.3, 0, -5.4]}>
        <Plant pot="#e9e2d4" leaf="#3f7a3a" scale={1.4} />
      </group>
      <group position={[-0.6, 0, -5.4]}>
        <Plant pot="#2f5a4a" leaf="#4f8a3a" scale={0.9} />
      </group>
      {/* chandelier at stage 2+ */}
      {stage >= 2 && (
        <group position={[-5, 2.9, -2]}>
          <mesh material={metal('#d4a53c', 0.25)}>
            <torusGeometry args={[0.45, 0.025, 8, 32]} />
          </mesh>
          {Array.from({ length: 6 }).map((_, i) => (
            <mesh
              key={i}
              position={[
                Math.cos((i / 6) * Math.PI * 2) * 0.45,
                0.08,
                Math.sin((i / 6) * Math.PI * 2) * 0.45,
              ]}
              material={std('#fff3d0', {
                emissive: '#ffd27a',
                emissiveIntensity: 2.5,
              })}
              userData={{ noShadow: true }}
            >
              <sphereGeometry args={[0.05, 10, 8]} />
            </mesh>
          ))}
          <pointLight color="#ffd9a0" intensity={4} distance={7} decay={2} />
        </group>
      )}
    </group>
  )
}

/* ----------------------------------------------------------------- house */

export function House({
  pets,
  lounge,
  stage,
}: {
  pets: Pet[]
  lounge: { sofa: string; rug: string; feature: string }
  stage: number
}) {
  const floor = useSafeTexture('wood-floor.jpg', [5.5, 3])
  const fabric = useSafeTexture('fabric.jpg', [3, 3])
  const floorMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: floor,
        roughness: 0.42,
        clearcoat: 0.35,
        clearcoatRoughness: 0.3,
      }),
    [floor],
  )
  return (
    <group>
      {/* floor slab */}
      <mesh position={[-11, -0.1, 0]} material={std('#e3d8c4', { rough: 0.8 })}>
        <boxGeometry args={[22.4, 0.2, 12.4]} />
      </mesh>
      <mesh
        position={[-11, 0.002, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={floorMat}
      >
        <planeGeometry args={[22, 12]} />
      </mesh>
      {/* walls: back, left, partition with doorway, right with garden doors */}
      <Wall from={-22} to={0} z={-6} stage={stage} />
      <Wall from={-6} to={6} x={-22} stage={stage} />
      <Wall from={-6} to={-2.4} x={-10} stage={stage} />
      <Wall from={-0.6} to={2} x={-10} stage={stage} />
      <mesh position={[-10, 2.75, -1.5]} material={std(WALL, { rough: 0.92 })}>
        <boxGeometry args={[0.2, 0.9, 1.8]} />
      </mesh>
      <Wall from={-6} to={-1.4} x={0} stage={stage} />
      <Wall from={1.4} to={6} x={0} stage={stage} />
      <mesh position={[0, 2.85, 0]} material={std(WALL, { rough: 0.92 })}>
        <boxGeometry args={[0.2, 0.7, 2.8]} />
      </mesh>
      {[-1.4, 1.4].map((z) => (
        <mesh
          key={z}
          position={[0, 1.25, z]}
          material={std('#fbfaf6', { rough: 0.45 })}
        >
          <boxGeometry args={[0.26, 2.5, 0.1]} />
        </mesh>
      ))}
      <Window x={-7.5} />
      <Window x={-3.8} width={1.2} />
      {NOOK_X.map((x, i) => (
        <Nook key={x} x={x} pet={pets[i]} fabric={fabric} stage={stage} />
      ))}
      {/* alcove partitions */}
      {[-17.25, -13.75].map((x) => (
        <group key={x} position={[x, 0, -4.6]}>
          <mesh position={[0, 1.1, 0]} material={std(WALL, { rough: 0.9 })}>
            <boxGeometry args={[0.16, 2.2, 2.8]} />
          </mesh>
          <mesh
            position={[0, 2.22, 0]}
            material={
              stage >= 3 ? metal('#d4a53c') : std('#fbfaf6', { rough: 0.45 })
            }
          >
            <boxGeometry args={[0.22, 0.06, 2.86]} />
          </mesh>
        </group>
      ))}
      <Lounge lounge={lounge} fabric={fabric} stage={stage} />
    </group>
  )
}
