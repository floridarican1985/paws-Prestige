import {
  Check,
  Coins,
  Crown,
  Lock,
  Paintbrush,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  EXOTIC_COATS,
  speciesById,
  type CatalogItem,
  type SlotId,
  type ZoneId,
} from '@/game/fixtures'
import { itemsForSlot, useGame, type GameState } from '@/game/store'
import { cn } from '@/lib/utils'

const SLOT_LABEL: Record<SlotId, string> = {
  bowl: 'Food & water bowls',
  bed: 'Plush bed',
  decor: 'Décor',
  sofa: 'Sofa',
  rug: 'Rug',
  feature: 'Scratching post & perches',
  fountain: 'Fountain',
  prop: 'Play prop',
  trees: 'Trees',
  theme: 'Course colours',
  jumps: 'Jumps',
  collar: 'Collar',
}

const ZONE_SLOTS: Record<ZoneId, SlotId[]> = {
  nooks: ['bowl', 'bed', 'decor'],
  lounge: ['sofa', 'rug', 'feature'],
  backyard: ['fountain', 'prop', 'trees'],
  arena: ['theme', 'jumps'],
}

function equippedId(s: GameState, item: CatalogItem): string | undefined {
  const pet = s.pets.find((p) => p.id === s.selectedPetId)
  if (item.slot === 'collar') return pet?.collar
  if (item.zone === 'nooks')
    return pet?.nook[item.slot as 'bowl' | 'bed' | 'decor']
  if (item.zone === 'lounge')
    return s.lounge[item.slot as keyof GameState['lounge']]
  if (item.zone === 'backyard')
    return s.backyard[item.slot as keyof GameState['backyard']]
  if (item.zone === 'arena')
    return s.arena[item.slot as keyof GameState['arena']]
}

function ItemCard({ item }: { item: CatalogItem }) {
  const state = useGame()
  const owned = state.owned.includes(item.id)
  const equipped = equippedId(state, item) === item.id
  const gearLvl = state.gearLevels[item.id] ?? 1
  const affordable = state.coins >= item.price
  return (
    <div
      className={cn(
        'flex flex-col rounded-xl border bg-card p-3',
        equipped && 'border-gold ring-1 ring-gold',
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className="size-11 shrink-0 rounded-lg ring-1 ring-black/10"
          style={{
            background: `linear-gradient(135deg, ${item.colors.trim ?? item.colors.main}, ${item.colors.main} 60%)`,
          }}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-sm font-semibold">
            <span className="truncate">{item.name}</span>
            {item.prestige && (
              <Star
                className="size-3.5 shrink-0 fill-gold text-gold"
                aria-label="Kept through Prestige"
              />
            )}
          </div>
          <div className="text-xs text-muted-foreground">
            {item.description}
          </div>
          {item.bonus && (
            <div className="mt-1 flex flex-wrap gap-1">
              {Object.entries(item.bonus).map(([k, v]) => (
                <Badge
                  key={k}
                  variant="secondary"
                  className="px-1.5 py-0 text-[0.65rem] capitalize"
                >
                  +{v} {k}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        {equipped ? (
          <span className="flex items-center gap-1 text-xs font-bold text-forest">
            <Check className="size-3.5" /> Equipped
          </span>
        ) : owned ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => state.equip(item.id)}
          >
            Equip
          </Button>
        ) : item.reward ? (
          <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
            <Trophy className="size-3.5" /> Creator Reward · win in the
            Championship
          </span>
        ) : (
          <Button
            size="sm"
            disabled={!affordable}
            onClick={() => {
              const r = state.buyItem(item.id)
              if (r.ok) {
                toast.success(r.message)
                useGame.getState().equip(item.id)
              } else toast.error(r.message)
            }}
          >
            <Coins /> {item.price}
          </Button>
        )}
        {owned && item.reward && (
          <Button
            size="sm"
            variant="ghost"
            className="ml-auto"
            disabled={gearLvl >= 5}
            onClick={() => {
              const r = state.upgradeGear(item.id)
              if (r.ok) toast.success(r.message)
              else toast.error(r.message)
            }}
          >
            <Sparkles /> Lv {gearLvl}
            {gearLvl < 5 && (
              <span className="text-muted-foreground">→ {150 * gearLvl}</span>
            )}
          </Button>
        )}
      </div>
    </div>
  )
}

function PetStyle() {
  const pet = useGame((s) => s.pets.find((p) => p.id === s.selectedPetId))
  const stars = useGame((s) => s.prestigeStars)
  const setCoat = useGame((s) => s.setCoat)
  if (!pet) return null
  const sp = speciesById(pet.species)
  return (
    <div className="space-y-5">
      <section>
        <h3 className="mb-2 text-sm font-bold">Coat style</h3>
        <div className="grid grid-cols-2 gap-2">
          {[...sp.coats, ...EXOTIC_COATS].map((c) => {
            const locked = c.exotic && stars < 1
            return (
              <button
                key={c.id}
                disabled={locked}
                onClick={() => setCoat(pet.id, c.id)}
                className={cn(
                  'flex items-center gap-2 rounded-xl border p-2 text-left text-sm font-semibold transition hover:bg-muted disabled:opacity-55',
                  pet.coat === c.id && 'border-gold ring-1 ring-gold',
                )}
              >
                <span
                  className="size-7 rounded-full ring-1 ring-black/10"
                  style={{
                    background: `linear-gradient(135deg, ${c.secondary}, ${c.primary} 55%, ${c.accent})`,
                  }}
                />
                <span className="min-w-0 flex-1 truncate">{c.name}</span>
                {locked ? (
                  <Lock className="size-3.5" />
                ) : c.exotic ? (
                  <Crown className="size-3.5 text-gold-deep" />
                ) : null}
              </button>
            )
          })}
        </div>
        {stars < 1 && (
          <p className="mt-2 text-xs text-muted-foreground">
            Golden and exotic coats unlock with your 1st Prestige.
          </p>
        )}
      </section>
      <section className="space-y-2">
        <h3 className="text-sm font-bold">Collar</h3>
        {itemsForSlot('collar').map((i) => (
          <ItemCard key={i.id} item={i} />
        ))}
      </section>
    </div>
  )
}

export function CustomizeSheet() {
  const zone = useGame((s) => s.zone)
  const pet = useGame((s) => s.pets.find((p) => p.id === s.selectedPetId))
  const perPet = zone === 'nooks'
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button className="glass h-11 rounded-2xl border-0 bg-card/80 px-4 font-semibold text-foreground hover:bg-card">
          <Paintbrush /> Customize
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="font-display text-2xl">Customize</SheetTitle>
          <SheetDescription>
            {perPet && pet
              ? `Styling ${pet.name}'s nook and look.`
              : 'Changes appear in the 3D estate straight away.'}
          </SheetDescription>
        </SheetHeader>
        <Tabs defaultValue="zone" className="px-4 pb-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="zone">
              {perPet ? 'Nook' : 'This zone'}
            </TabsTrigger>
            <TabsTrigger value="pet">Pet style</TabsTrigger>
          </TabsList>
          <TabsContent value="zone" className="mt-4 space-y-6">
            {ZONE_SLOTS[zone].map((slot) => (
              <section key={slot} className="space-y-2">
                <h3 className="text-sm font-bold">{SLOT_LABEL[slot]}</h3>
                {itemsForSlot(slot).map((i) => (
                  <ItemCard key={i.id} item={i} />
                ))}
              </section>
            ))}
          </TabsContent>
          <TabsContent value="pet" className="mt-4">
            <PetStyle />
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  )
}
