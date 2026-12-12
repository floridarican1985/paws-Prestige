import { Crown, Lock, Sparkles, Star } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { ESTATE_STAGES, EXOTIC_COATS, MAX_LEVEL } from '@/game/fixtures'
import {
  cashMultiplier,
  rewardMultiplier,
  stageForLevel,
  useGame,
  xpToNext,
} from '@/game/store'
import { cn } from '@/lib/utils'

export function ProgressionDialog({ children }: { children: React.ReactNode }) {
  const level = useGame((s) => s.level)
  const xp = useGame((s) => s.xp)
  const stars = useGame((s) => s.prestigeStars)
  const prestige = useGame((s) => s.prestige)
  const stage = stageForLevel(level)
  const ready = level >= MAX_LEVEL

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            Estate progression
          </DialogTitle>
          <DialogDescription>
            Level {level} of {MAX_LEVEL} · {ESTATE_STAGES[stage].name}
            {stars > 0 && ` · ${stars} Prestige Star${stars > 1 ? 's' : ''}`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <div className="flex justify-between text-sm font-semibold">
            <span>Level {level}</span>
            <span className="tabular-nums text-muted-foreground">
              {xp} / {xpToNext(level)} XP
            </span>
          </div>
          <Progress value={(xp / xpToNext(level)) * 100} />
          <Progress value={level} className="h-1 opacity-60" />
          <p className="text-xs text-muted-foreground">
            Every feed, groom, training session, purchase and contest earns XP.
            Prestige Stars multiply it.
          </p>
        </div>

        <ol className="grid gap-2 sm:grid-cols-5">
          {ESTATE_STAGES.map((s, i) => (
            <li
              key={s.name}
              className={cn(
                'rounded-xl border p-3 text-sm',
                i === stage
                  ? 'border-gold bg-accent/20'
                  : i < stage
                    ? 'bg-muted/60'
                    : 'opacity-60',
              )}
            >
              <div className="text-[0.65rem] font-bold uppercase tracking-wider text-muted-foreground">
                Lv {s.from}–{s.to}
              </div>
              <div className="font-display font-semibold leading-tight">
                {s.name}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                {s.description}
              </div>
            </li>
          ))}
        </ol>

        <div className="relative overflow-hidden rounded-2xl bg-forest p-5 text-primary-foreground">
          <Sparkles className="absolute -right-3 -top-3 size-24 text-gold/20" />
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold">
            <Crown className="size-4" /> 1st Prestige · Level 100
          </div>
          <h3 className="mt-1 text-xl font-semibold">
            Reset to Level 1, keep your legacy
          </h3>
          <ul className="mt-3 grid gap-1.5 text-sm text-primary-foreground/85 sm:grid-cols-2">
            <li className="flex gap-2">
              <Star className="mt-0.5 size-4 shrink-0 fill-gold text-gold" /> A
              permanent Prestige Star
            </li>
            <li className="flex gap-2">
              <Star className="mt-0.5 size-4 shrink-0 fill-gold text-gold" /> XP
              ×{rewardMultiplier(stars + 1).toFixed(2)} · Cash ×
              {cashMultiplier(stars + 1).toFixed(2)}
            </li>
            <li className="flex gap-2">
              <Star className="mt-0.5 size-4 shrink-0 fill-gold text-gold" />{' '}
              Prestige Elite Championship division
            </li>
            <li className="flex gap-2">
              <Star className="mt-0.5 size-4 shrink-0 fill-gold text-gold" />{' '}
              Keeps all Creator Rewards &amp; prestige gear
            </li>
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {EXOTIC_COATS.map((c) => (
              <span
                key={c.id}
                className="flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold"
              >
                <span
                  className="size-3 rounded-full ring-1 ring-white/40"
                  style={{
                    background: `linear-gradient(135deg, ${c.secondary}, ${c.primary} 55%, ${c.accent})`,
                  }}
                />
                {c.name}
              </span>
            ))}
            <span className="text-xs text-primary-foreground/60">
              exotic coats
            </span>
          </div>
          <Button
            className="mt-5 bg-gold text-accent-foreground hover:bg-gold/90"
            disabled={!ready}
            onClick={() => {
              const r = prestige()
              if (r.ok) toast.success(r.message)
            }}
          >
            {ready ? <Crown /> : <Lock />}
            {ready
              ? 'Claim 1st Prestige'
              : `Unlocks at Level ${MAX_LEVEL} (${MAX_LEVEL - level} to go)`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
