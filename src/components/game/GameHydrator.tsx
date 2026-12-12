import { useEffect } from 'react'
import { useGame } from '@/game/store'

/** Loads the local save once on the client and runs the gentle needs decay. */
export function GameHydrator() {
  const adopted = useGame((s) => s.adopted)
  useEffect(() => {
    void useGame.persist.rehydrate()
  }, [])
  useEffect(() => {
    if (!adopted) return
    const t = setInterval(() => useGame.getState().tick(), 6000)
    return () => clearInterval(t)
  }, [adopted])
  return null
}
