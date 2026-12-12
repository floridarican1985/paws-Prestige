import { createFileRoute } from '@tanstack/react-router'
import {
  Clapperboard,
  Coins,
  Gem,
  Medal,
  Trophy,
  Wallet as WalletIcon,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { GameNav } from '@/components/game/GameNav'
import { RequireAdoption } from '@/components/game/RequireAdoption'
import { formatCash, formatCoins, formatDate } from '@/components/game/format'
import { ExchangeShop } from '@/components/wallet/ExchangeShop'
import { WatchAdCard } from '@/components/wallet/WatchAdCard'
import { WithdrawForm } from '@/components/wallet/WithdrawForm'
import { WALLET_RULES, type TxStatus, type TxType } from '@/game/fixtures'
import { cashMultiplier, useGame } from '@/game/store'
import { usePayoutStatusSync } from '@/hooks/usePayout'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/wallet')({
  head: () => ({ meta: [{ title: 'Wallet & Cash-Out · Paws & Prestige 3D' }] }),
  component: () => (
    <RequireAdoption>
      <Wallet />
    </RequireAdoption>
  ),
})

const TX_ICON: Record<TxType, typeof Gem> = {
  ad: Clapperboard,
  pvp: Trophy,
  trophy: Medal,
  withdrawal: WalletIcon,
  bonus: Gem,
}
const STATUS_STYLE: Record<TxStatus, string> = {
  completed: 'bg-emerald-100 text-emerald-800',
  paid: 'bg-emerald-100 text-emerald-800',
  pending: 'bg-amber-100 text-amber-800',
  processing: 'bg-sky-100 text-sky-800',
  failed: 'bg-rose-100 text-rose-800',
}

function Wallet() {
  usePayoutStatusSync()
  const cash = useGame((s) => s.cashCents)
  const coins = useGame((s) => s.coins)
  const stars = useGame((s) => s.prestigeStars)
  const txs = useGame((s) => s.transactions)
  const pct = Math.min(100, (cash / WALLET_RULES.minWithdrawalCents) * 100)
  const lifetime = txs
    .filter((t) => t.amountCents > 0)
    .reduce((s, t) => s + t.amountCents, 0)
  const withdrawn = -txs
    .filter((t) => t.type === 'withdrawal' && t.status !== 'failed')
    .reduce((s, t) => s + t.amountCents, 0)

  return (
    <div className="min-h-screen bg-background">
      <GameNav />
      <main className="mx-auto max-w-content space-y-6 px-4 py-8 sm:px-6">
        <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <div className="relative overflow-hidden rounded-3xl bg-forest p-6 text-primary-foreground sm:p-8">
            <Gem className="absolute -right-8 -top-8 size-48 text-gold/10" />
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
              Redeemable balance
            </p>
            <h1 className="sr-only">Wallet and cash-out</h1>
            <div className="mt-2 font-display text-6xl font-semibold tabular-nums">
              {formatCash(cash)}
            </div>
            <p className="mt-1 text-sm text-primary-foreground/70">
              Prestige Cash
              {stars > 0 &&
                ` · ×${cashMultiplier(stars).toFixed(2)} Prestige multiplier`}
            </p>
            <div className="mt-6 max-w-md">
              <div className="mb-1.5 flex justify-between text-xs font-semibold">
                <span>
                  {pct >= 100
                    ? 'Withdrawal unlocked'
                    : 'Progress to minimum withdrawal'}
                </span>
                <span className="tabular-nums">
                  {formatCash(Math.min(cash, WALLET_RULES.minWithdrawalCents))}{' '}
                  / {formatCash(WALLET_RULES.minWithdrawalCents)}
                </span>
              </div>
              <Progress
                value={pct}
                className="h-2.5 bg-white/15 [&>*]:bg-gold"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              {
                label: 'Gold Coins',
                value: formatCoins(coins),
                icon: Coins,
                note: 'For food, grooming & upgrades',
              },
              {
                label: 'Lifetime earned',
                value: formatCash(lifetime),
                icon: Gem,
                note: 'Ads, wins & trophies',
              },
              {
                label: 'Withdrawn',
                value: formatCash(withdrawn),
                icon: WalletIcon,
                note: 'Sent to PayPal',
              },
              {
                label: 'Ad reward',
                value: formatCash(
                  Math.round(
                    WALLET_RULES.adRewardCents * cashMultiplier(stars),
                  ),
                ),
                icon: Clapperboard,
                note: `Up to ${WALLET_RULES.dailyAdCap} a day`,
              },
            ].map(({ label, value, icon: Icon, note }) => (
              <div key={label} className="rounded-2xl border bg-card p-4">
                <Icon className="size-5 text-gold-deep" />
                <div className="mt-2 text-xl font-semibold tabular-nums">
                  {value}
                </div>
                <div className="text-xs font-semibold">{label}</div>
                <div className="text-xs text-muted-foreground">{note}</div>
              </div>
            ))}
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
          <div className="space-y-6">
            <section className="rounded-2xl border bg-card p-5">
              <h2 className="text-lg font-semibold">Transaction history</h2>
              {txs.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  No transactions yet.
                </p>
              ) : (
                <div className="mt-3 max-h-[28rem] overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Activity</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {txs.map((t) => {
                        const Icon = TX_ICON[t.type]
                        return (
                          <TableRow key={t.id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Icon className="size-4 shrink-0 text-muted-foreground" />
                                <span className="max-w-64 truncate font-medium">
                                  {t.label}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className="whitespace-nowrap text-muted-foreground">
                              {formatDate(t.at)}
                            </TableCell>
                            <TableCell>
                              <Badge
                                className={cn(
                                  'border-0 capitalize',
                                  STATUS_STYLE[t.status],
                                )}
                              >
                                {t.status}
                              </Badge>
                            </TableCell>
                            <TableCell
                              className={cn(
                                'text-right font-semibold tabular-nums',
                                t.amountCents < 0
                                  ? 'text-foreground'
                                  : 'text-emerald-700',
                              )}
                            >
                              {t.amountCents > 0 ? '+' : ''}
                              {formatCash(t.amountCents)}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </section>
            <ExchangeShop />
          </div>
          <aside className="space-y-6">
            <WithdrawForm />
            <WatchAdCard />
            <p className="px-1 text-xs text-muted-foreground">
              Demo mode: ads and PayPal payouts run through stand-in providers,
              so no real money moves yet. Balances are stored on this device.
            </p>
          </aside>
        </div>
      </main>
    </div>
  )
}
