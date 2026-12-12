import { useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, Check, Dices, Heart, PawPrint } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Logo } from '@/components/game/Logo'
import {
  EXOTIC_COATS,
  SPECIES,
  speciesById,
  type ContestType,
  type SpeciesId,
} from '@/game/fixtures'
import { useGame, type AdoptionChoice } from '@/game/store'
import { cdn } from '@/lib/img'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/adopt')({
  head: () => ({ meta: [{ title: 'Adopt your trio · Paws & Prestige 3D' }] }),
  component: Adopt,
})

const APT_LABEL: Record<ContestType, string> = {
  agility: 'Agility',
  tricks: 'Tricks',
  prestige: 'Prestige',
}

function Adopt() {
  const navigate = useNavigate()
  const adopt = useGame((s) => s.adopt)
  const alreadyAdopted = useGame((s) => s.hydrated && s.adopted)
  const stars = useGame((s) => s.prestigeStars)
  const [picks, setPicks] = useState<AdoptionChoice[]>([])

  const toggle = (id: SpeciesId) => {
    setPicks((cur) => {
      const idx = cur.findIndex((p) => p.species === id)
      if (idx >= 0) return cur.filter((_, i) => i !== idx)
      if (cur.length >= 3) {
        toast('You can adopt three pets — remove one to swap.')
        return cur
      }
      const sp = speciesById(id)
      return [
        ...cur,
        { species: id, name: sp.suggestedNames[0], coat: sp.coats[0].id },
      ]
    })
  }

  const update = (i: number, patch: Partial<AdoptionChoice>) =>
    setPicks((cur) => cur.map((p, idx) => (idx === i ? { ...p, ...patch } : p)))

  const ready =
    picks.length === 3 && picks.every((p) => p.name.trim().length > 0)

  const confirm = () => {
    if (!ready) return
    if (
      alreadyAdopted &&
      !window.confirm('Adopting a new trio starts a fresh estate. Continue?')
    )
      return
    adopt(picks)
    toast.success(`Welcome home, ${picks.map((p) => p.name).join(', ')}!`)
    void navigate({ to: '/estate' })
  }

  return (
    <div className="min-h-screen bg-background grain">
      <header className="mx-auto flex max-w-content items-center justify-between px-6 py-5">
        <Link to="/">
          <Logo />
        </Link>
        <Button asChild variant="ghost" size="sm">
          <Link to={alreadyAdopted ? '/estate' : '/'}>
            <ArrowLeft /> Back
          </Link>
        </Button>
      </header>

      <main className="mx-auto max-w-content px-6 pb-40">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-deep">
            Step {picks.length < 3 ? 1 : 2} of 2
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight md:text-5xl">
            Adopt your trio
          </h1>
          <p className="mt-3 text-muted-foreground">
            Pick any three companions. Each one gets its own nook, its own needs
            and its own training path.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SPECIES.map((s) => {
            const pickIdx = picks.findIndex((p) => p.species === s.id)
            const picked = pickIdx >= 0
            return (
              <button
                key={s.id}
                onClick={() => toggle(s.id)}
                className={cn(
                  'group relative overflow-hidden rounded-2xl bg-card text-left ring-1 ring-border transition hover:-translate-y-0.5 hover:shadow-xl',
                  picked && 'ring-[3px] ring-gold shadow-xl',
                )}
                aria-pressed={picked}
              >
                <div className="relative aspect-[16/11] overflow-hidden">
                  <img
                    src={cdn(s.image, 640, 440)}
                    alt={s.name}
                    className="size-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent" />
                  <div className="absolute bottom-3 left-4 text-white">
                    <div className="font-display text-xl font-semibold">
                      {s.name}
                    </div>
                    <div className="text-xs text-white/80">{s.temperament}</div>
                  </div>
                  <span
                    className={cn(
                      'absolute right-3 top-3 grid size-9 place-items-center rounded-full text-sm font-extrabold transition',
                      picked
                        ? 'bg-gold text-accent-foreground'
                        : 'bg-black/30 text-white/80 ring-1 ring-white/40 backdrop-blur',
                    )}
                  >
                    {picked ? pickIdx + 1 : <Heart className="size-4" />}
                  </span>
                </div>
                <div className="space-y-3 p-4">
                  <p className="text-sm text-muted-foreground">{s.blurb}</p>
                  <div className="grid grid-cols-3 gap-2">
                    {(Object.keys(APT_LABEL) as ContestType[]).map((k) => (
                      <div key={k}>
                        <div className="text-[0.65rem] font-bold uppercase tracking-wider text-muted-foreground">
                          {APT_LABEL[k]}
                        </div>
                        <div className="mt-1 flex gap-0.5">
                          {Array.from({ length: 10 }).map((_, i) => (
                            <span
                              key={i}
                              className={cn(
                                'h-1.5 flex-1 rounded-full',
                                i < s.aptitude[k] ? 'bg-forest' : 'bg-muted',
                              )}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        {picks.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 text-2xl font-semibold">
              Name &amp; style your pets
            </h2>
            <div className="grid gap-4 lg:grid-cols-3">
              {picks.map((p, i) => {
                const sp = speciesById(p.species)
                const coats = [...sp.coats, ...(stars > 0 ? EXOTIC_COATS : [])]
                return (
                  <div
                    key={p.species}
                    className="animate-float-up rounded-2xl bg-card p-4 ring-1 ring-border"
                  >
                    <div className="mb-4 flex items-center gap-3">
                      <img
                        src={cdn(sp.image, 120, 120)}
                        alt=""
                        className="size-14 rounded-xl object-cover"
                      />
                      <div>
                        <div className="text-[0.65rem] font-bold uppercase tracking-wider text-gold-deep">
                          Pet {i + 1}
                        </div>
                        <div className="font-display font-semibold">
                          {sp.name}
                        </div>
                      </div>
                    </div>
                    <Label htmlFor={`name-${i}`} className="mb-1.5">
                      Name
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id={`name-${i}`}
                        value={p.name}
                        maxLength={18}
                        onChange={(e) => update(i, { name: e.target.value })}
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label="Suggest a name"
                        onClick={() =>
                          update(i, {
                            name: sp.suggestedNames[
                              Math.floor(
                                Math.random() * sp.suggestedNames.length,
                              )
                            ],
                          })
                        }
                      >
                        <Dices />
                      </Button>
                    </div>
                    <div className="mb-2 mt-4 text-sm font-medium">Coat</div>
                    <div className="flex flex-wrap gap-2">
                      {coats.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => update(i, { coat: c.id })}
                          className={cn(
                            'flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-semibold transition',
                            p.coat === c.id
                              ? 'border-forest bg-forest text-primary-foreground'
                              : 'hover:bg-muted',
                          )}
                        >
                          <span
                            className="size-4 rounded-full ring-1 ring-black/10"
                            style={{
                              background: `linear-gradient(135deg, ${c.secondary}, ${c.primary} 55%, ${c.accent})`,
                            }}
                          />
                          {c.name}
                          {p.coat === c.id && <Check className="size-3" />}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20 p-4">
        <div className="glass mx-auto flex max-w-content items-center gap-4 rounded-2xl p-3 pl-5">
          <div className="flex -space-x-3">
            {[0, 1, 2].map((i) => {
              const p = picks[i]
              return p ? (
                <img
                  key={i}
                  src={cdn(speciesById(p.species).image, 96, 96)}
                  alt=""
                  className="size-11 rounded-full object-cover ring-2 ring-card"
                />
              ) : (
                <span
                  key={i}
                  className="grid size-11 place-items-center rounded-full bg-muted text-muted-foreground ring-2 ring-card"
                >
                  <PawPrint className="size-4" />
                </span>
              )
            })}
          </div>
          <div className="text-sm">
            <div className="font-semibold">{picks.length}/3 selected</div>
            <div className="text-muted-foreground">
              {ready
                ? picks.map((p) => p.name).join(' · ')
                : 'Choose three pets to continue'}
            </div>
          </div>
          <Button
            size="lg"
            className="ml-auto rounded-full"
            disabled={!ready}
            onClick={confirm}
          >
            <PawPrint /> Adopt &amp; move in
          </Button>
        </div>
      </div>
    </div>
  )
}
