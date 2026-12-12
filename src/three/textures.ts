import * as THREE from 'three'
import { useEffect, useMemo } from 'react'

export type TextureFile = 'wood-floor.jpg' | 'grass.jpg' | 'fabric.jpg'

const imageCache = new Map<TextureFile, Promise<HTMLImageElement | null>>()

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`failed ${src}`))
    img.src = src
  })
}

/** Prefer the optimised Image CDN variant, then the original, else null. */
function fetchTexture(file: TextureFile) {
  let p = imageCache.get(file)
  if (!p) {
    p = loadImage(`/.netlify/images?url=/img/${file}&w=1024&fm=webp`)
      .catch(() => loadImage(`/img/${file}`))
      .catch(() => null)
    imageCache.set(file, p)
  }
  return p
}

/* -------------------------------------------- procedural fallback art */

function noiseCanvas(
  draw: (ctx: CanvasRenderingContext2D, size: number) => void,
) {
  const size = 256
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')
  if (ctx) draw(ctx, size)
  return c
}

const fallbacks: Record<TextureFile, () => HTMLCanvasElement> = {
  'wood-floor.jpg': () =>
    noiseCanvas((ctx, s) => {
      const plank = s / 6
      for (let i = 0; i < 6; i++) {
        const l = 48 + Math.random() * 10
        ctx.fillStyle = `hsl(32, 52%, ${l}%)`
        ctx.fillRect(i * plank, 0, plank, s)
        for (let g = 0; g < 18; g++) {
          ctx.strokeStyle = `hsla(28, 45%, ${l - 12}%, 0.25)`
          ctx.beginPath()
          const x = i * plank + Math.random() * plank
          ctx.moveTo(x, 0)
          ctx.bezierCurveTo(x + 4, s * 0.3, x - 4, s * 0.6, x + 2, s)
          ctx.stroke()
        }
        ctx.fillStyle = 'rgba(60,35,15,0.35)'
        ctx.fillRect(i * plank, 0, 1.5, s)
        ctx.fillRect(i * plank, Math.random() * s, plank, 1.5)
      }
    }),
  'grass.jpg': () =>
    noiseCanvas((ctx, s) => {
      ctx.fillStyle = '#4f7a2e'
      ctx.fillRect(0, 0, s, s)
      for (let i = 0; i < 5000; i++) {
        ctx.fillStyle = `hsla(${85 + Math.random() * 25}, 50%, ${25 + Math.random() * 25}%, 0.6)`
        ctx.fillRect(
          Math.random() * s,
          Math.random() * s,
          1,
          2 + Math.random() * 3,
        )
      }
    }),
  'fabric.jpg': () =>
    noiseCanvas((ctx, s) => {
      ctx.fillStyle = '#efe7da'
      ctx.fillRect(0, 0, s, s)
      for (let y = 0; y < s; y += 4)
        for (let x = 0; x < s; x += 4) {
          ctx.fillStyle = `rgba(120,100,80,${0.05 + Math.random() * 0.12})`
          ctx.fillRect(x + ((y / 4) % 2) * 2, y, 2, 2)
        }
    }),
}

/**
 * A texture that renders immediately with procedural art and swaps in the
 * generated image when it arrives. Never suspends or throws.
 */
export function useSafeTexture(
  file: TextureFile,
  repeat: [number, number],
  rotation = 0,
) {
  const tex = useMemo(() => {
    const t = new THREE.CanvasTexture(fallbacks[file]())
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    t.repeat.set(repeat[0], repeat[1])
    t.center.set(0.5, 0.5)
    t.rotation = rotation
    return t
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file, repeat[0], repeat[1], rotation])

  useEffect(() => {
    let alive = true
    fetchTexture(file).then((img) => {
      if (!alive || !img) return
      ;(tex as THREE.Texture).image = img
      tex.needsUpdate = true
    })
    return () => {
      alive = false
    }
  }, [file, tex])

  useEffect(() => () => tex.dispose(), [tex])
  return tex
}
