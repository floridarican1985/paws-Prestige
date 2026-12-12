import * as THREE from 'three'
import { useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
  CameraControls,
  Environment,
  Lightformer,
  Sky,
} from '@react-three/drei'
import type { ZoneId } from '@/game/fixtures'
import { stageForLevel, useGame } from '@/game/store'
import { House } from './House'
import { Arena, Backyard, Ground } from './Outdoors'
import { PetActor } from './Pet'
import { ZONE_VIEWS } from './layout'

const SUN_OFFSET = new THREE.Vector3(-9, 13, 9)
const SUN_DIR = SUN_OFFSET.clone().normalize()

/** Warm low sun whose shadow frustum follows the active zone. */
function Sun({ zone }: { zone: ZoneId }) {
  const light = useRef<THREE.DirectionalLight>(null)
  const focus = useRef(new THREE.Vector3(...ZONE_VIEWS[zone].target))
  const { scene } = useThree()
  useEffect(() => {
    const l = light.current
    if (!l) return
    scene.add(l.target)
    return () => {
      scene.remove(l.target)
    }
  }, [scene])
  useFrame(() => {
    const l = light.current
    if (!l) return
    focus.current.lerp(new THREE.Vector3(...ZONE_VIEWS[zone].target), 0.05)
    l.position.copy(focus.current).add(SUN_OFFSET)
    l.target.position.copy(focus.current)
    l.target.updateMatrixWorld()
  })
  return (
    <directionalLight
      ref={light}
      castShadow
      color="#ffd6a0"
      intensity={3.1}
      shadow-mapSize={[2048, 2048]}
      shadow-bias={-0.0004}
      shadow-normalBias={0.03}
      shadow-radius={6}
      shadow-camera-left={-13}
      shadow-camera-right={13}
      shadow-camera-top={13}
      shadow-camera-bottom={-13}
      shadow-camera-near={1}
      shadow-camera-far={50}
    />
  )
}

/** Smoothly glides the camera to each zone and keeps it above ground. */
function CameraRig({ zone }: { zone: ZoneId }) {
  const ref = useRef<CameraControls>(null)
  const first = useRef(true)
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const v = ZONE_VIEWS[zone]
    void c.setLookAt(...v.pos, ...v.target, !first.current)
    first.current = false
  }, [zone])
  return (
    <CameraControls
      ref={ref}
      makeDefault
      minDistance={2.5}
      maxDistance={32}
      maxPolarAngle={Math.PI / 2.15}
      smoothTime={0.6}
      draggingSmoothTime={0.15}
    />
  )
}

/** Every mesh receives shadows; all but flagged effects cast them. */
function ShadowFlags() {
  const { scene } = useThree()
  const frame = useRef(0)
  useFrame(() => {
    if (frame.current++ % 45 !== 0) return
    scene.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh) return
      m.receiveShadow = true
      m.castShadow = !m.userData.noShadow
    })
  })
  return null
}

function World() {
  const zone = useGame((s) => s.zone)
  const pets = useGame((s) => s.pets)
  const selectedPetId = useGame((s) => s.selectedPetId)
  const lounge = useGame((s) => s.lounge)
  const backyard = useGame((s) => s.backyard)
  const arena = useGame((s) => s.arena)
  const level = useGame((s) => s.level)
  const lastAction = useGame((s) => s.lastAction)
  const selectPet = useGame((s) => s.selectPet)
  const stage = stageForLevel(level)

  return (
    <>
      <color attach="background" args={['#cfe0ee']} />
      <fog attach="fog" args={['#e8dcc8', 45, 130]} />
      <Sky
        distance={4500}
        sunPosition={[SUN_DIR.x * 100, SUN_DIR.y * 40, SUN_DIR.z * 100]}
        turbidity={7}
        rayleigh={1.4}
        mieCoefficient={0.006}
        mieDirectionalG={0.85}
      />
      <hemisphereLight args={['#d6e6ff', '#7a6440', 0.75]} />
      <ambientLight intensity={0.12} color="#fff1dc" />
      <Sun zone={zone} />
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#ffe2b8"
          position={[-6, 6, 8]}
          scale={[10, 4, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#cfe3ff"
          position={[0, 10, -6]}
          scale={[16, 6, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="circle"
          intensity={3}
          color="#fff3d6"
          position={[-10, 8, 6]}
          scale={3}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.6}
          color="#9cc78a"
          position={[0, -3, 0]}
          rotation-x={Math.PI / 2}
          scale={[30, 30, 1]}
        />
      </Environment>

      <Ground />
      <House pets={pets} lounge={lounge} stage={stage} />
      <Backyard yard={backyard} stage={stage} />
      <Arena arena={arena} stage={stage} />

      {pets.map((p, i) => (
        <PetActor
          key={p.id}
          pet={p}
          index={i}
          zone={zone}
          selected={p.id === selectedPetId}
          lastAction={lastAction}
          onSelect={selectPet}
        />
      ))}

      <CameraRig zone={zone} />
      <ShadowFlags />
    </>
  )
}

export default function EstateScene() {
  return (
    <Canvas
      shadows="soft"
      dpr={[1, 1.75]}
      camera={{ fov: 42, near: 0.1, far: 400, position: ZONE_VIEWS.nooks.pos }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <World />
    </Canvas>
  )
}
