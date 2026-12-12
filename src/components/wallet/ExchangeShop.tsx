import { CheckCircle2, Lock, Medal } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { formatCash } from '@/components/game/format'
import { TROPHIES } from '@/game/fixtures'
import { cashMultiplier, useGame } from '@/game/store'
import { cn } from '@/lib/utils'

export function ExchangeShop() {
  const trophies = useGame((s) => s.trophies)
  const counters = useGame((s) => s.counters)
  const stars = useGame((s) => s.prestigeStars)
  const trade = useGame((s) => s.tradeTrophy)
  const ready = TROPHIES.filter((t) => trophies[t.id] === 'earned').length

  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-lg font-semibold">
          <Medal className="size-5 text-gold-deep" /> Trophy Exchange
        </h3>
        {ready > 0 && (
          <span className="rounded-full bg-gold px-2 py-0.5 text-xs font-bold text-accent-foreground">
            {ready} ready
          </span>
        )}
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Trade achievement trophies and milestones for Prestige Cash.
      </p>
      <ul className="mt-4 space-y-2">
        {TROPHIES.map((t) => {
          const status = trophies[t.id]
          const value = Math.round(t.valueCents * cashMultiplier(stars))
          const progress = Math.min(1, counters[t.counter] / t.target)
          return (
            <li
              key={t.id}
              className={cn(
                'flex items-center gap-3 rounded-xl border p-3',
                status === 'earned' && 'border-gold bg-accent/10',
              )}
            >
              <span
                className={cn(
                  'grid size-9 shrink-0 place-items-center rounded-full',
                  status
                    ? 'bg-gold/90 text-accent-foreground'
                    : 'bg-muted text-muted-foreground',
                )}
              >
                {status ? (
                  <Medal className="size-4" />
                ) : (
                  <Lock className="size-4" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold">{t.name}</div>
                <div className="text-xs text-muted-foreground">
                  {t.description}
                </div>
                {!status && (
                  <Progress value={progress * 100} className="mt-1.5 h-1" />
                )}
              </div>
              {status === 'traded' ? (
                <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="size-3.5" /> Traded
                </span>
              ) : (
                <Button
                  size="sm"
                  variant={status === 'earned' ? 'default' : 'outline'}
                  disabled={status !== 'earned'}
                  onClick={() => {
                    const r = trade(t.id)
                    if (r.ok)
                      toast.success(`${r.message} +${formatCash(value)}`)
                    else toast.error(r.message)
                  }}
                >
                  {formatCash(value)}
                </Button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
