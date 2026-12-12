import { Coins, Gem, Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatCash, formatCoins } from './format'

export function CoinChip({
  value,
  className,
}: {
  value: number
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-amber-100/80 px-2.5 py-1 text-sm font-bold text-amber-900 tabular-nums ring-1 ring-amber-300/60',
        className,
      )}
    >
      <Coins className="size-4 text-amber-600" />
      {formatCoins(value)}
    </span>
  )
}

export function CashChip({
  cents,
  className,
}: {
  cents: number
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-emerald-100/80 px-2.5 py-1 text-sm font-bold text-emerald-900 tabular-nums ring-1 ring-emerald-300/60',
        className,
      )}
    >
      <Gem className="size-4 text-emerald-600" />
      {formatCash(cents)}
    </span>
  )
}

export function Stars({
  count,
  className,
}: {
  count: number
  className?: string
}) {
  if (!count) return null
  return (
    <span
      className={cn('inline-flex items-center gap-0.5 text-gold', className)}
      title={`${count} Prestige Star${count > 1 ? 's' : ''}`}
    >
      {Array.from({ length: Math.min(count, 5) }).map((_, i) => (
        <Star key={i} className="size-3.5 fill-current" />
      ))}
      {count > 5 && <span className="text-xs font-bold">+{count - 5}</span>}
    </span>
  )
}
