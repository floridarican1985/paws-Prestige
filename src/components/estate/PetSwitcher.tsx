import { speciesById } from '@/game/fixtures'
import { useGame } from '@/game/store'
import { cdn } from '@/lib/img'
import { cn } from '@/lib/utils'

/** Compact avatars for picking which pet the care panel acts on. */
export function PetSwitcher() {
  const pets = useGame((s) => s.pets)
  const selected = useGame((s) => s.selectedPetId)
  const selectPet = useGame((s) => s.selectPet)
  return (
    <div className="flex gap-2">
      {pets.map((p) => {
        const sp = speciesById(p.species)
        const low = Math.min(
          p.stats.hunger,
          p.stats.hygiene,
          p.stats.energy,
          p.stats.happiness,
        )
        return (
          <button
            key={p.id}
            onClick={() => selectPet(p.id)}
            className={cn(
              'glass relative flex items-center gap-2 rounded-2xl p-1.5 pr-3 text-left transition',
              selected === p.id
                ? 'ring-2 ring-gold'
                : 'opacity-85 hover:opacity-100',
            )}
            aria-pressed={selected === p.id}
            aria-label={`Select ${p.name}`}
          >
            <img
              src={cdn(sp.image, 96, 96)}
              alt=""
              className="size-10 rounded-xl object-cover"
            />
            <span className="leading-tight">
              <span className="block text-sm font-bold">{p.name}</span>
              <span className="block text-[0.7rem] text-muted-foreground">
                {sp.name.split(' ').slice(-1)[0]}
              </span>
            </span>
            {low < 30 && (
              <span
                className="absolute -right-1 -top-1 size-3 rounded-full bg-rose-500 ring-2 ring-card"
                title="Needs attention"
              />
            )}
          </button>
        )
      })}
    </div>
  )
}
