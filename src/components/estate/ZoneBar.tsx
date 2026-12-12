import { Dumbbell, Home, Sofa, Trees } from 'lucide-react'
import type { ZoneId } from '@/game/fixtures'
import { useGame } from '@/game/store'
import { cn } from '@/lib/utils'

export const ZONES: {
  id: ZoneId
  label: string
  icon: typeof Home
  hint: string
}[] = [
  { id: 'nooks', label: 'Pet Nooks', icon: Home, hint: 'Personal alcoves' },
  { id: 'lounge', label: 'Lounge', icon: Sofa, hint: 'Shared living room' },
  { id: 'backyard', label: 'Backyard', icon: Trees, hint: 'Lawn & fountain' },
  {
    id: 'arena',
    label: 'Agility Arena',
    icon: Dumbbell,
    hint: 'Training course',
  },
]

export function ZoneBar() {
  const zone = useGame((s) => s.zone)
  const setZone = useGame((s) => s.setZone)
  return (
    <div
      className="glass flex gap-1 rounded-2xl p-1"
      role="tablist"
      aria-label="Estate zones"
    >
      {ZONES.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          role="tab"
          aria-selected={zone === id}
          onClick={() => setZone(id)}
          className={cn(
            'flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors motion-reduce:transition-none',
            zone === id
              ? 'bg-forest text-primary-foreground shadow'
              : 'text-foreground/75 hover:bg-foreground/5 hover:text-foreground',
          )}
        >
          <Icon className="size-4" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  )
}
