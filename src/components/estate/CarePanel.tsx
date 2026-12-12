import {
  Bath,
  Bone,
  Coins,
  Dumbbell,
  Heart,
  Sparkles,
  ToyBrick,
  Utensils,
  Zap,
} from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { StatBar } from '@/components/game/StatBar'
import {
  FOODS,
  GROOMING,
  MAX_TRICK_LEVEL,
  TOYS,
  TRICKS,
  speciesById,
} from '@/game/fixtures'
import { useGame, type ActionResult } from '@/game/store'
import { cn } from '@/lib/utils'

function notify(r: ActionResult) {
  if (r.ok) toast.success(r.message)
  else toast.error(r.message)
}

function Price({ value }: { value: number }) {
  if (!value)
    return <span className="text-xs font-semibold text-emerald-700">Free</span>
  return (
    <span className="inline-flex items-center gap-1 text-xs font-bold tabular-nums text-amber-800">
      <Coins className="size-3.5" />
      {value}
    </span>
  )
}

function Row({
  title,
  sub,
  right,
  onClick,
  disabled,
}: {
  title: string
  sub: string
  right: React.ReactNode
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex w-full items-center gap-3 rounded-xl border border-border/70 bg-card/70 px-3 py-2 text-left transition hover:border-gold hover:bg-card disabled:pointer-events-none disabled:opacity-50"
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{title}</span>
        <span className="block truncate text-xs text-muted-foreground">
          {sub}
        </span>
      </span>
      {right}
    </button>
  )
}

export function CarePanel() {
  const pet = useGame(
    (s) => s.pets.find((p) => p.id === s.selectedPetId) ?? s.pets[0],
  )
  const coins = useGame((s) => s.coins)
  const owned = useGame((s) => s.owned)
  const zone = useGame((s) => s.zone)
  const { feed, groom, train, play, setZone } = useGame.getState()
  if (!pet) return null
  const sp = speciesById(pet.species)
  const trained = TRICKS.reduce((s, t) => s + (pet.tricks[t.id] ?? 0), 0)

  return (
    <div className="glass flex max-h-full flex-col overflow-hidden rounded-2xl">
      <div className="border-b border-border/60 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="truncate text-2xl font-semibold">{pet.name}</h2>
          <Badge variant="secondary" className="shrink-0">
            {sp.name}
          </Badge>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
          <StatBar
            label="Hunger"
            value={pet.stats.hunger}
            icon={<Utensils className="size-3" />}
          />
          <StatBar
            label="Coat gloss"
            value={pet.stats.hygiene}
            icon={<Sparkles className="size-3" />}
          />
          <StatBar
            label="Energy"
            value={pet.stats.energy}
            icon={<Zap className="size-3" />}
          />
          <StatBar
            label="Happiness"
            value={pet.stats.happiness}
            icon={<Heart className="size-3" />}
          />
          <StatBar
            label="Agility"
            value={pet.stats.agility}
            icon={<Dumbbell className="size-3" />}
            color="bg-forest"
          />
          <StatBar
            label="Tricks"
            value={(trained / (TRICKS.length * MAX_TRICK_LEVEL)) * 100}
            icon={<Bone className="size-3" />}
            color="bg-gold"
          />
        </div>
      </div>

      <Tabs defaultValue="feed" className="flex min-h-0 flex-1 flex-col p-3">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="feed">
            <Utensils className="size-3.5" /> Feed
          </TabsTrigger>
          <TabsTrigger value="groom">
            <Bath className="size-3.5" /> Groom
          </TabsTrigger>
          <TabsTrigger value="train">
            <Dumbbell className="size-3.5" /> Train
          </TabsTrigger>
          <TabsTrigger value="play">
            <ToyBrick className="size-3.5" /> Play
          </TabsTrigger>
        </TabsList>

        <div className="mt-2 min-h-0 flex-1 overflow-y-auto pr-1">
          <TabsContent value="feed" className="space-y-1.5">
            {FOODS.map((f) => (
              <Row
                key={f.id}
                title={f.name}
                sub={`${f.tier} · ${f.description}`}
                right={<Price value={f.price} />}
                disabled={coins < f.price}
                onClick={() => notify(feed(pet.id, f.id))}
              />
            ))}
          </TabsContent>

          <TabsContent value="groom" className="space-y-1.5">
            {GROOMING.map((g) => (
              <Row
                key={g.id}
                title={g.name}
                sub={g.description}
                right={<Price value={g.price} />}
                disabled={coins < g.price}
                onClick={() => notify(groom(pet.id, g.id))}
              />
            ))}
          </TabsContent>

          <TabsContent value="train" className="space-y-3">
            {(['trick', 'agility'] as const).map((cat) => (
              <div key={cat} className="space-y-1.5">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[0.7rem] font-bold uppercase tracking-wider text-muted-foreground">
                    {cat === 'trick' ? 'Tricks' : 'Agility obstacles'}
                  </span>
                  {cat === 'agility' && zone !== 'arena' && (
                    <button
                      className="text-xs font-semibold text-primary underline-offset-2 hover:underline"
                      onClick={() => setZone('arena')}
                    >
                      Go to the arena
                    </button>
                  )}
                </div>
                {TRICKS.filter((t) => t.category === cat).map((t) => {
                  const lvl = pet.tricks[t.id] ?? 0
                  return (
                    <Row
                      key={t.id}
                      title={t.name}
                      sub={t.description}
                      disabled={lvl >= MAX_TRICK_LEVEL || pet.stats.energy < 12}
                      onClick={() => {
                        if (cat === 'agility' && zone !== 'arena')
                          setZone('arena')
                        notify(train(pet.id, t.id))
                      }}
                      right={
                        <span
                          className="flex gap-0.5"
                          aria-label={`Level ${lvl} of ${MAX_TRICK_LEVEL}`}
                        >
                          {Array.from({ length: MAX_TRICK_LEVEL }).map(
                            (_, i) => (
                              <span
                                key={i}
                                className={cn(
                                  'h-3 w-1.5 rounded-full',
                                  i < lvl ? 'bg-gold' : 'bg-muted',
                                )}
                              />
                            ),
                          )}
                        </span>
                      }
                    />
                  )
                })}
              </div>
            ))}
            {pet.stats.energy < 12 && (
              <p className="px-1 text-xs text-rose-700">
                {pet.name} is tired. Feed them or let them rest a moment.
              </p>
            )}
          </TabsContent>

          <TabsContent value="play" className="space-y-1.5">
            <p className="px-1 pb-1 text-xs text-muted-foreground">
              While playing, {pet.name} shows off the tricks they’ve learned.
            </p>
            {TOYS.map((t) => {
              const has = !t.price || owned.includes(`toy-${t.id}`)
              return (
                <Row
                  key={t.id}
                  title={t.name}
                  sub={t.description}
                  right={
                    has ? (
                      <span
                        className="size-4 rounded-full ring-1 ring-black/10"
                        style={{ background: t.color }}
                      />
                    ) : (
                      <Price value={t.price} />
                    )
                  }
                  disabled={!has && coins < t.price}
                  onClick={() => notify(play(pet.id, t.id))}
                />
              )
            })}
          </TabsContent>
        </div>
      </Tabs>
      <div className="border-t border-border/60 px-4 py-2 text-[0.7rem] text-muted-foreground">
        Tip: click a pet in the scene to select it. Drag to orbit, scroll to
        zoom.
      </div>
    </div>
  )
}
