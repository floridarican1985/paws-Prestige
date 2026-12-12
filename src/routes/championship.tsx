import { useEffect, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import {
  Coins,
  Crown,
  Gem,
  Loader2,
  Medal,
  RefreshCw,
  Sparkles,
  Star,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { GameNav } from '@/components/game/GameNav'
import { RequireAdoption } from '@/components/game/RequireAdoption'
import { Stars } from '@/components/game/Currency'
import { formatCash, formatDate } from '@/components/game/format'
import { rewardsFor } from '@/components/championship/rewards'
import {
  CONTESTS,
  DIVISIONS,
  LEADERBOARD,
  REWARD_POOL,
  catalogById,
  speciesById,
  type ContestType,
  type Opponent,
} from '@/game/fixtures'
import {
  contestBonus,
  divisionFor,
  divisionIndex,
  useGame,
  type ContestRecord,
} from '@/game/store'
import { matchmaking, type MatchResult } from '@/services/pvp'
import { cdn } from '@/lib/img'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/championship')({
  head: () => ({
    meta: [{ title: 'Championship Arena · Paws & Prestige 3D' }],
  }),
  component: () => (
    <RequireAdoption>
      <Championship />
    </RequireAdoption>
  ),
})

const MATCH_ENERGY = 15
const CUP_ROUNDS = ['Quarter-final', 'Semi-final', 'Final'] as const

interface Outcome {
  result: MatchResult
  record: ContestRecord
  round?: number
  cupDone?: boolean
}

function Championship() {
  const pets = useGame((s) => s.pets)
  const points = useGame((s) => s.champPoints)
  const stars = useGame((s) => s.prestigeStars)
  const contests = useGame((s) => s.contests)
  const division = divisionFor(points, stars)
  const dIdx = divisionIndex(points)
  const next = DIVISIONS[dIdx + 1]

  const [contest, setContest] = useState<ContestType>('agility')
  const [petId, setPetId] = useState(pets[0]?.id ?? '')
  const [opponents, setOpponents] = useState<Opponent[] | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [cup, setCup] = useState<{ round: number; alive: boolean } | null>(null)

  const pet = pets.find((p) => p.id === petId) ?? pets[0]

  const loadOpponents = async () => {
    setOpponents(null)
    setOpponents(await matchmaking.findOpponents(dIdx, stars))
  }

  useEffect(() => {
    let alive = true
    void matchmaking.findOpponents(dIdx, stars).then((o) => {
      if (alive) setOpponents(o)
    })
    return () => {
      alive = false
    }
  }, [dIdx, stars])

  const runMatch = async (opponent: Opponent, round?: number) => {
    const s = useGame.getState()
    const p = s.pets.find((x) => x.id === pet.id)!
    if (p.stats.energy < MATCH_ENERGY) {
      toast.error(`${p.name} needs at least ${MATCH_ENERGY} energy to compete.`)
      return null
    }
    setBusy(opponent.id)
    try {
      const result = await matchmaking.submitEntry(
        {
          contest,
          pet: p,
          gearBonus: contestBonus(s, p, contest),
          divisionIndex: dIdx,
          prestigeStars: s.prestigeStars,
        },
        opponent,
      )
      const isFinal = round === CUP_ROUNDS.length - 1
      const rewards = rewardsFor({
        won: result.won,
        divisionIndex: dIdx,
        prestigeStars: s.prestigeStars,
        owned: s.owned,
        firstWin: s.counters.wins === 0,
        bonusRound: result.won && isFinal,
      })
      const record = useGame.getState().recordContest({
        contest,
        petId: p.id,
        petName: p.name,
        opponent: opponent.owner,
        opponentPet: opponent.petName,
        myScore: result.myScore,
        theirScore: result.theirScore,
        won: result.won,
        rewards,
      })
      return { result, record }
    } catch {
      toast.error(
        'The match server didn’t respond. Your pet’s energy wasn’t used.',
      )
      return null
    } finally {
      setBusy(null)
    }
  }

  const ranked = async (o: Opponent) => {
    const r = await runMatch(o)
    if (r) setOutcome(r)
    void loadOpponents()
  }

  const startCup = async () => {
    setCup({ round: 0, alive: true })
    await cupRound(0)
  }

  const cupRound = async (round: number) => {
    const pool = await matchmaking.findOpponents(dIdx + round * 0.5, stars)
    const opp = { ...pool[0], rating: pool[0].rating + round * 4 }
    const r = await runMatch(opp, round)
    if (!r) {
      setCup(null)
      return
    }
    const done = !r.result.won || round === CUP_ROUNDS.length - 1
    setCup({ round, alive: r.result.won })
    setOutcome({ ...r, round, cupDone: done })
  }

  const closeOutcome = async () => {
    const o = outcome
    setOutcome(null)
    if (o?.round !== undefined && !o.cupDone) await cupRound(o.round + 1)
    else if (o?.round !== undefined) setCup(null)
  }

  const wins = contests.filter((c) => c.won).length

  return (
    <div className="min-h-screen bg-background">
      <GameNav />
      <main className="mx-auto max-w-content space-y-8 px-4 py-8 sm:px-6">
        {/* header */}
        <section className="relative overflow-hidden rounded-3xl bg-forest p-6 text-primary-foreground sm:p-8">
          <Trophy className="absolute -right-6 -top-6 size-48 text-gold/10" />
          <div className="relative flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold">
                <Swords className="size-4" /> Asynchronous PvP
              </p>
              <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
                Championship Arena
              </h1>
              <p className="mt-2 max-w-xl text-primary-foreground/75">
                Your pet’s training, coat and gear are scored against other
                players’ pets. Win to earn Prestige Cash and Creator Rewards.
              </p>
            </div>
            <div className="min-w-64 rounded-2xl bg-white/10 p-4 backdrop-blur">
              <div className="flex items-center justify-between">
                <span
                  className="flex items-center gap-2 font-display text-xl font-semibold"
                  style={{ color: division.color }}
                >
                  <Medal className="size-5" /> {division.name}
                </span>
                <Stars count={stars} />
              </div>
              <div className="mt-1 text-sm tabular-nums text-primary-foreground/75">
                {points} pts · {wins} win{wins === 1 ? '' : 's'}
              </div>
              {next ? (
                <>
                  <Progress
                    value={
                      ((points - DIVISIONS[dIdx].minPoints) /
                        (next.minPoints - DIVISIONS[dIdx].minPoints)) *
                      100
                    }
                    className="mt-3 bg-white/15 [&>*]:bg-gold"
                  />
                  <div className="mt-1 text-xs text-primary-foreground/60">
                    {next.minPoints - points} pts to {next.name}
                  </div>
                </>
              ) : (
                <div className="mt-2 text-xs text-gold">
                  {stars > 0
                    ? 'Prestige Elite division unlocked'
                    : 'Top division — Prestige to enter Elite'}
                </div>
              )}
            </div>
          </div>
          <div className="relative mt-6 flex flex-wrap gap-1.5">
            {DIVISIONS.map((d, i) => (
              <span
                key={d.id}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-bold',
                  i <= dIdx
                    ? 'bg-white/15'
                    : 'bg-white/5 text-primary-foreground/40',
                )}
                style={i <= dIdx ? { color: d.color } : undefined}
              >
                {d.name}
              </span>
            ))}
            <span
              className={cn(
                'flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold',
                stars > 0
                  ? 'bg-gold text-accent-foreground'
                  : 'bg-white/5 text-primary-foreground/40',
              )}
            >
              <Crown className="size-3" /> Prestige Elite
            </span>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            {/* entry */}
            <section className="rounded-2xl border bg-card p-5">
              <h2 className="text-xl font-semibold">1 · Choose a contest</h2>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {CONTESTS.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setContest(c.id)}
                    className={cn(
                      'rounded-xl border p-3 text-left transition hover:bg-muted',
                      contest === c.id &&
                        'border-gold bg-accent/15 ring-1 ring-gold',
                    )}
                    aria-pressed={contest === c.id}
                  >
                    <div className="font-semibold">{c.name}</div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {c.description}
                    </div>
                  </button>
                ))}
              </div>
              <h2 className="mt-6 text-xl font-semibold">2 · Enter a pet</h2>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {pets.map((p) => {
                  const sp = speciesById(p.species)
                  const gear = Math.round(
                    contestBonus(useGame.getState(), p, contest),
                  )
                  return (
                    <button
                      key={p.id}
                      onClick={() => setPetId(p.id)}
                      className={cn(
                        'flex items-center gap-3 rounded-xl border p-2.5 text-left transition hover:bg-muted',
                        pet?.id === p.id &&
                          'border-gold bg-accent/15 ring-1 ring-gold',
                      )}
                      aria-pressed={pet?.id === p.id}
                    >
                      <img
                        src={cdn(sp.image, 96, 96)}
                        alt=""
                        className="size-12 rounded-lg object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">
                          {p.name}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          Aptitude {sp.aptitude[contest]}/10
                          {gear ? ` · +${gear} gear` : ''}
                        </span>
                        <span
                          className={cn(
                            'flex items-center gap-1 text-xs font-semibold',
                            p.stats.energy < MATCH_ENERGY
                              ? 'text-rose-600'
                              : 'text-muted-foreground',
                          )}
                        >
                          <Zap className="size-3" />{' '}
                          {Math.round(p.stats.energy)} energy
                        </span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>

            {/* opponents */}
            <section className="rounded-2xl border bg-card p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xl font-semibold">3 · Pick an opponent</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => void loadOpponents()}
                  disabled={!opponents || !!busy}
                >
                  <RefreshCw /> New opponents
                </Button>
              </div>
              <div className="mt-3 space-y-2">
                {!opponents
                  ? Array.from({ length: 3 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-[72px] animate-pulse rounded-xl bg-muted"
                      />
                    ))
                  : opponents.map((o) => {
                      const sp = speciesById(o.species)
                      return (
                        <div
                          key={o.id}
                          className="flex items-center gap-3 rounded-xl border p-3"
                        >
                          <img
                            src={cdn(sp.image, 96, 96)}
                            alt=""
                            className="size-12 rounded-lg object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 font-semibold">
                              <span className="truncate">{o.petName}</span>{' '}
                              <Stars count={o.prestigeStars} />
                            </div>
                            <div className="truncate text-xs text-muted-foreground">
                              @{o.owner} · {sp.name}
                            </div>
                          </div>
                          <Badge variant="secondary" className="tabular-nums">
                            Rating {o.rating}
                          </Badge>
                          <Button
                            onClick={() => void ranked(o)}
                            disabled={!!busy || !!cup}
                          >
                            {busy === o.id ? (
                              <Loader2 className="animate-spin" />
                            ) : (
                              <Swords />
                            )}{' '}
                            Compete
                          </Button>
                        </div>
                      )
                    })}
              </div>
            </section>

            {/* cup */}
            <section className="rounded-2xl border bg-gradient-to-br from-accent/25 to-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="flex items-center gap-2 text-xl font-semibold">
                    <Crown className="size-5 text-gold-deep" /> Prestige Cup
                    bracket
                  </h2>
                  <p className="mt-1 max-w-md text-sm text-muted-foreground">
                    Three knockout rounds back-to-back with one pet. Win the
                    final for a Prestige Cash bonus and a guaranteed Creator
                    Reward.
                  </p>
                </div>
                <Button
                  size="lg"
                  onClick={() => void startCup()}
                  disabled={!!busy || !!cup}
                >
                  {cup ? <Loader2 className="animate-spin" /> : <Trophy />}{' '}
                  {cup ? 'Cup in progress' : 'Enter the Cup'}
                </Button>
              </div>
              <ol className="mt-4 grid grid-cols-3 gap-2">
                {CUP_ROUNDS.map((r, i) => {
                  const state = !cup
                    ? 'idle'
                    : i < cup.round || (i === cup.round && cup.alive && outcome)
                      ? 'won'
                      : i === cup.round && !cup.alive
                        ? 'lost'
                        : i === cup.round
                          ? 'live'
                          : 'idle'
                  return (
                    <li
                      key={r}
                      className={cn(
                        'rounded-xl border bg-card p-3 text-center text-sm font-semibold',
                        state === 'won' && 'border-emerald-400 bg-emerald-50',
                        state === 'lost' && 'border-rose-300 bg-rose-50',
                        state === 'live' && 'border-gold ring-1 ring-gold',
                      )}
                    >
                      {r}
                    </li>
                  )
                })}
              </ol>
            </section>
          </div>

          <aside className="space-y-6">
            <section className="rounded-2xl border bg-card p-5">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <Sparkles className="size-5 text-gold-deep" /> Creator Rewards
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Rare, upgradeable gear won only in the arena. Starred items
                survive Prestige.
              </p>
              <RewardGrid />
            </section>

            <section className="rounded-2xl border bg-card p-5">
              <Tabs defaultValue="history">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="history">Match history</TabsTrigger>
                  <TabsTrigger value="board">Leaderboard</TabsTrigger>
                </TabsList>
                <TabsContent value="history" className="mt-3">
                  {contests.length === 0 ? (
                    <p className="py-8 text-center text-sm text-muted-foreground">
                      No matches yet. Your results will appear here.
                    </p>
                  ) : (
                    <ul className="max-h-96 space-y-1.5 overflow-y-auto">
                      {contests.map((c) => (
                        <li
                          key={c.id}
                          className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"
                        >
                          <span
                            className={cn(
                              'grid size-6 place-items-center rounded-full text-[0.65rem] font-extrabold',
                              c.won
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-800',
                            )}
                          >
                            {c.won ? 'W' : 'L'}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-semibold">
                              {c.petName} vs {c.opponentPet}
                            </span>
                            <span className="block text-xs text-muted-foreground">
                              {CONTESTS.find((x) => x.id === c.contest)?.name} ·{' '}
                              {formatDate(c.at)}
                            </span>
                          </span>
                          <span className="text-xs font-bold tabular-nums">
                            {c.myScore.toFixed(1)}–{c.theirScore.toFixed(1)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </TabsContent>
                <TabsContent value="board" className="mt-3">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>#</TableHead>
                          <TableHead>Estate</TableHead>
                          <TableHead className="text-right">Pts</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {[
                          ...LEADERBOARD,
                          {
                            rank: 0,
                            owner: 'You',
                            pets: pets.map((p) => p.name).join(', '),
                            points,
                            stars,
                          },
                        ]
                          .sort((a, b) => b.points - a.points)
                          .map((r, i) => (
                            <TableRow
                              key={r.owner}
                              className={cn(
                                r.owner === 'You' &&
                                  'bg-accent/20 font-semibold',
                              )}
                            >
                              <TableCell className="tabular-nums">
                                {i + 1}
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-1">
                                  {r.owner} <Stars count={r.stars} />
                                </div>
                                <div className="max-w-40 truncate text-xs text-muted-foreground">
                                  {r.pets}
                                </div>
                              </TableCell>
                              <TableCell className="text-right tabular-nums">
                                {r.points}
                              </TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                  </div>
                </TabsContent>
              </Tabs>
            </section>
          </aside>
        </div>
      </main>

      <ResultDialog outcome={outcome} onClose={() => void closeOutcome()} />
    </div>
  )
}

function RewardGrid() {
  const owned = useGame((s) => s.owned)
  const levels = useGame((s) => s.gearLevels)
  return (
    <div className="mt-3 grid grid-cols-2 gap-2">
      {REWARD_POOL.map((r) => {
        const has = owned.includes(r.id)
        return (
          <div
            key={r.id}
            className={cn('rounded-xl border p-2.5', !has && 'opacity-55')}
          >
            <div className="flex items-center gap-2">
              <span
                className="size-6 shrink-0 rounded-md ring-1 ring-black/10"
                style={{
                  background: `linear-gradient(135deg, ${r.colors.trim ?? r.colors.main}, ${r.colors.main})`,
                }}
              />
              {r.prestige && <Star className="size-3 fill-gold text-gold" />}
              {has && (
                <span className="ml-auto text-[0.65rem] font-bold text-forest">
                  Lv {levels[r.id] ?? 1}
                </span>
              )}
            </div>
            <div className="mt-1.5 text-xs font-semibold leading-tight">
              {r.name}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function ResultDialog({
  outcome,
  onClose,
}: {
  outcome: Outcome | null
  onClose: () => void
}) {
  if (!outcome) return null
  return (
    <ResultBody key={outcome.record.id} outcome={outcome} onClose={onClose} />
  )
}

function ResultBody({
  outcome,
  onClose,
}: {
  outcome: Outcome
  onClose: () => void
}) {
  const [revealed, setRevealed] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setRevealed(true), 900)
    return () => clearTimeout(t)
  }, [])
  const { result, record } = outcome
  const item = record.rewards.itemId
    ? catalogById(record.rewards.itemId)
    : undefined
  const cupLabel =
    outcome.round !== undefined ? CUP_ROUNDS[outcome.round] : undefined
  const max = Math.max(result.myScore, result.theirScore, 1)

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            {!revealed
              ? 'Judges are scoring…'
              : result.won
                ? outcome.cupDone && cupLabel === 'Final'
                  ? 'Prestige Cup champion!'
                  : 'Victory!'
                : 'Close contest'}
          </DialogTitle>
          <DialogDescription>
            {cupLabel ? `${cupLabel} · ` : ''}
            {record.petName} vs {result.opponent.petName} (@
            {result.opponent.owner})
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {[
            { label: record.petName, score: result.myScore, me: true },
            {
              label: result.opponent.petName,
              score: result.theirScore,
              me: false,
            },
          ].map((row) => (
            <div key={row.label}>
              <div className="flex justify-between text-sm font-semibold">
                <span>{row.label}</span>
                <span className="tabular-nums">
                  {revealed ? row.score.toFixed(1) : '—'}
                </span>
              </div>
              <div className="mt-1 h-3 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn(
                    'h-full rounded-full transition-[width] duration-700 motion-reduce:transition-none',
                    row.me ? 'bg-forest' : 'bg-rose-400',
                  )}
                  style={{
                    width: revealed ? `${(row.score / max) * 100}%` : '4%',
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {revealed && (
          <>
            <div className="rounded-xl bg-muted/70 p-3">
              <div className="mb-1.5 text-[0.7rem] font-bold uppercase tracking-wider text-muted-foreground">
                Score breakdown
              </div>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                {result.breakdown.map((b) => (
                  <li key={b.label} className="flex justify-between gap-2">
                    <span className="truncate text-muted-foreground">
                      {b.label}
                    </span>
                    <span
                      className={cn(
                        'font-semibold tabular-nums',
                        b.value < 0 && 'text-rose-700',
                      )}
                    >
                      {b.value > 0 ? '+' : ''}
                      {b.value}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="gap-1">
                <Coins className="size-3.5" /> +{record.rewards.coins} Gold
              </Badge>
              {record.rewards.cashCents > 0 && (
                <Badge className="gap-1 bg-emerald-600">
                  <Gem className="size-3.5" /> +
                  {formatCash(record.rewards.cashCents)} Prestige Cash
                </Badge>
              )}
              <Badge variant="secondary">+{record.rewards.xp} XP</Badge>
            </div>
            {item && (
              <div className="flex items-center gap-3 rounded-xl border border-gold bg-accent/15 p-3">
                <Sparkles className="size-6 text-gold-deep" />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-gold-deep">
                    Creator Reward unlocked
                  </div>
                  <div className="font-semibold">{item.name}</div>
                  <div className="text-xs text-muted-foreground">
                    Equip it from Customize in your estate.
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        <DialogFooter>
          <Button onClick={onClose} disabled={!revealed}>
            {outcome.round !== undefined && !outcome.cupDone
              ? `Continue to ${CUP_ROUNDS[outcome.round + 1]}`
              : 'Done'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
