import { cn } from '@/lib/utils'

const tone = (v: number) =>
  v >= 66 ? 'bg-emerald-500' : v >= 33 ? 'bg-amber-500' : 'bg-rose-500'

export function StatBar({
  label,
  value,
  icon,
  className,
  color,
}: {
  label: string
  value: number
  icon?: React.ReactNode
  className?: string
  color?: string
}) {
  return (
    <div className={cn('space-y-1', className)}>
      <div className="flex items-center justify-between text-[0.7rem] font-semibold uppercase tracking-wide text-muted-foreground">
        <span className="flex items-center gap-1">
          {icon}
          {label}
        </span>
        <span className="tabular-nums text-foreground">
          {Math.round(value)}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-700',
            color ?? tone(value),
          )}
          style={{ width: `${Math.max(2, value)}%` }}
        />
      </div>
    </div>
  )
}
