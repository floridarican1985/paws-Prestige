import { Component, Suspense, lazy, useEffect, useState } from 'react'
import { ClientOnly, createFileRoute } from '@tanstack/react-router'
import { ChevronDown, ChevronUp, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { GameNav, LevelBadge } from '@/components/game/GameNav'
import { RequireAdoption } from '@/components/game/RequireAdoption'
import { CarePanel } from '@/components/estate/CarePanel'
import { CustomizeSheet } from '@/components/estate/CustomizeSheet'
import { PetSwitcher } from '@/components/estate/PetSwitcher'
import { ZONES, ZoneBar } from '@/components/estate/ZoneBar'
import { ESTATE_STAGES } from '@/game/fixtures'
import { stageForLevel, useGame } from '@/game/store'
import { cn } from '@/lib/utils'

const EstateScene = lazy(() => import('@/three/EstateScene'))

export const Route = createFileRoute('/estate')({
  head: () => ({ meta: [{ title: 'Your estate · Paws & Prestige 3D' }] }),
  component: EstatePage,
})

function SceneFallback({ message }: { message?: string }) {
  return (
    <div className="absolute inset-0 grid place-items-center bg-gradient-to-b from-[#cfe0ee] to-[#e8dcc8]">
      <div className="flex items-center gap-2 text-sm font-semibold text-forest">
        {message ? (
          message
        ) : (
          <>
            <Loader2 className="size-4 animate-spin" /> Building your estate…
          </>
        )}
      </div>
    </div>
  )
}

class SceneBoundary extends Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed)
      return (
        <SceneFallback message="3D view couldn’t start on this device — you can still care for your pets with the panel." />
      )
    return this.props.children
  }
}

function useLevelUpToasts() {
  const flash = useGame((s) => s.levelUpFlash)
  const dismiss = useGame((s) => s.dismissLevelUp)
  useEffect(() => {
    if (!flash) return
    const stage = stageForLevel(flash)
    const newStage = (flash - 1) % 20 === 0 && flash > 1
    toast.success(`Level ${flash}!`, {
      description: newStage
        ? `Your estate grew into a ${ESTATE_STAGES[stage].name}.`
        : 'Keep caring, training and competing.',
    })
    dismiss()
  }, [flash, dismiss])
}

function EstatePage() {
  return (
    <RequireAdoption>
      <EstateHud />
    </RequireAdoption>
  )
}

function EstateHud() {
  useLevelUpToasts()
  const zone = useGame((s) => s.zone)
  const level = useGame((s) => s.level)
  const [panelOpen, setPanelOpen] = useState(false)
  const z = ZONES.find((x) => x.id === zone)!

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#cfe0ee]">
      <ClientOnly fallback={<SceneFallback />}>
        <SceneBoundary>
          <Suspense fallback={<SceneFallback />}>
            <EstateScene />
          </Suspense>
        </SceneBoundary>
      </ClientOnly>

      <GameNav overlay />

      {/* zone title */}
      <div className="pointer-events-none absolute left-4 top-24 hidden md:block">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-forest/80">
          {ESTATE_STAGES[stageForLevel(level)].name}
        </p>
        <h1 className="text-4xl font-semibold text-forest drop-shadow-[0_1px_8px_rgba(255,250,235,0.8)]">
          {z.label}
        </h1>
        <p className="text-sm font-medium text-forest/80">{z.hint}</p>
      </div>

      {/* bottom-left controls */}
      <div className="absolute bottom-4 left-4 right-4 z-30 flex flex-col items-start gap-2 md:right-auto">
        <div className="glass rounded-full">
          <LevelBadge />
        </div>
        <PetSwitcher />
        <div className="flex flex-wrap items-center gap-2">
          <ZoneBar />
          <CustomizeSheet />
        </div>
      </div>

      {/* care panel */}
      <div
        className={cn(
          'absolute right-4 top-20 z-30 flex w-[min(360px,calc(100vw-2rem))] flex-col md:bottom-4',
          panelOpen && 'max-md:max-h-[52vh]',
        )}
      >
        <button
          onClick={() => setPanelOpen((o) => !o)}
          className="glass mb-2 flex items-center justify-between rounded-xl px-3 py-1.5 text-xs font-bold uppercase tracking-wider md:hidden"
          aria-expanded={panelOpen}
        >
          Care for your pet{' '}
          {panelOpen ? (
            <ChevronUp className="size-4" />
          ) : (
            <ChevronDown className="size-4" />
          )}
        </button>
        <div
          className={cn(
            'min-h-0 flex-1 flex-col',
            panelOpen ? 'flex' : 'hidden md:flex',
          )}
        >
          <CarePanel />
        </div>
      </div>
    </div>
  )
}
