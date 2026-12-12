import { Link } from '@tanstack/react-router'
import { Home, Trophy, Wallet } from 'lucide-react'
import { useGame, xpToNext } from '@/game/store'
import { cn } from '@/lib/utils'
import { Logo } from './Logo'
import { CashChip, CoinChip, Stars } from './Currency'
import { ProgressionDialog } from './ProgressionDialog'

const LINKS = [
  { to: '/estate', label: 'Estate', icon: Home },
  { to: '/championship', label: 'Championship', icon: Trophy },
  { to: '/wallet', label: 'Wallet', icon: Wallet },
] as const

export function LevelBadge({ compact }: { compact?: boolean }) {
  const level = useGame((s) => s.level)
  const xp = useGame((s) => s.xp)
  const stars = useGame((s) => s.prestigeStars)
  const pct = Math.min(100, (xp / xpToNext(level)) * 100)
  return (
    <ProgressionDialog>
      <button
        className="group flex items-center gap-2.5 rounded-full py-1 pl-1 pr-3 text-left transition hover:bg-foreground/5"
        aria-label="Open level and Prestige progress"
      >
        <span className="relative grid size-10 place-items-center rounded-full bg-forest text-sm font-extrabold text-primary-foreground ring-2 ring-gold">
          {level}
          <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90">
            <circle
              cx="20"
              cy="20"
              r="18.5"
              fill="none"
              stroke="var(--gold)"
              strokeWidth="2.5"
              strokeDasharray={`${(pct / 100) * 116.2} 116.2`}
              strokeLinecap="round"
            />
          </svg>
        </span>
        {!compact && (
          <span className="leading-tight">
            <span className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Level <Stars count={stars} />
            </span>
            <span className="text-xs font-semibold tabular-nums">
              {xp} / {xpToNext(level)} XP
            </span>
          </span>
        )}
      </button>
    </ProgressionDialog>
  )
}

export function GameNav({ overlay }: { overlay?: boolean }) {
  const coins = useGame((s) => s.coins)
  const cash = useGame((s) => s.cashCents)
  return (
    <header
      className={cn(
        'z-30 w-full',
        overlay
          ? 'pointer-events-none absolute inset-x-0 top-0 p-3'
          : 'sticky top-0 border-b border-border/70 bg-background/85 backdrop-blur',
      )}
    >
      <div
        className={cn(
          'mx-auto flex max-w-content items-center gap-2 px-3 py-2 sm:gap-3',
          overlay && 'glass pointer-events-auto max-w-none rounded-2xl',
        )}
      >
        <Link to="/" className="shrink-0 sm:mr-2">
          <Logo className="[&>span:last-child]:hidden sm:[&>span:last-child]:inline" />
        </Link>
        <nav className="flex items-center gap-1">
          {LINKS.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-muted-foreground transition hover:bg-foreground/5 hover:text-foreground"
              activeProps={{
                className:
                  'bg-forest text-primary-foreground hover:bg-forest hover:text-primary-foreground',
              }}
            >
              <Icon className="size-4" />
              <span className="hidden md:inline">{label}</span>
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <CoinChip value={coins} />
          <Link to="/wallet">
            <CashChip cents={cash} />
          </Link>
          <span className="hidden sm:block">
            <LevelBadge compact />
          </span>
        </div>
      </div>
    </header>
  )
}
