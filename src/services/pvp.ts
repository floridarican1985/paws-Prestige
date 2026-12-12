/**
 * Asynchronous PvP Championship.
 *
 * Each contest pits a snapshot of the player's pet against a stored snapshot
 * of another player's pet. `MatchmakingService` is the seam for the backend:
 * a real implementation fetches opponents from recent entries in the same
 * division and scores matches server-side so results can't be forged.
 */
import {
  OPPONENTS,
  TRICKS,
  speciesById,
  type ContestType,
  type Opponent,
} from '@/game/fixtures'
import type { Pet } from '@/game/store'

export interface MatchEntry {
  contest: ContestType
  pet: Pet
  /** gear bonus from equipped items (see contestBonus) */
  gearBonus: number
  divisionIndex: number
  prestigeStars: number
}

export interface ScoreBreakdown {
  label: string
  value: number
}

export interface MatchResult {
  opponent: Opponent
  myScore: number
  theirScore: number
  won: boolean
  breakdown: ScoreBreakdown[]
}

export interface MatchmakingService {
  findOpponents(
    divisionIndex: number,
    prestigeStars: number,
  ): Promise<Opponent[]>
  submitEntry(entry: MatchEntry, opponent: Opponent): Promise<MatchResult>
}

const rand = (min: number, max: number) => min + Math.random() * (max - min)
const round1 = (n: number) => Math.round(n * 10) / 10

export function scorePet(entry: MatchEntry): ScoreBreakdown[] {
  const { pet, contest } = entry
  const sp = speciesById(pet.species)
  const apt = sp.aptitude[contest]
  const levels = (cat: 'trick' | 'agility') =>
    TRICKS.filter((t) => t.category === cat).reduce(
      (s, t) => s + (pet.tricks[t.id] ?? 0) * t.difficulty,
      0,
    )
  const parts: ScoreBreakdown[] = [
    { label: `${sp.name} aptitude`, value: apt * 2.2 },
  ]
  if (contest === 'agility') {
    parts.push({ label: 'Agility training', value: pet.stats.agility * 0.45 })
    parts.push({ label: 'Course skills', value: levels('agility') * 1.6 })
    parts.push({ label: 'Energy on the day', value: pet.stats.energy * 0.1 })
  } else if (contest === 'tricks') {
    parts.push({ label: 'Trick repertoire', value: levels('trick') * 1.4 })
    parts.push({ label: 'Happiness & focus', value: pet.stats.happiness * 0.1 })
    parts.push({ label: 'Energy on the day', value: pet.stats.energy * 0.06 })
  } else {
    parts.push({ label: 'Coat gloss', value: pet.stats.hygiene * 0.14 })
    parts.push({
      label: 'Poise & happiness',
      value: pet.stats.happiness * 0.06,
    })
    parts.push({ label: 'Condition', value: pet.stats.hunger * 0.03 })
    if (['gilded', 'moonlit', 'aurora'].includes(pet.coat))
      parts.push({ label: 'Exotic coat', value: 8 })
  }
  if (entry.gearBonus)
    parts.push({ label: 'Gear & Creator Rewards', value: entry.gearBonus })
  if (entry.prestigeStars)
    parts.push({ label: 'Prestige Stars', value: entry.prestigeStars * 3 })
  parts.push({ label: 'Performance on the day', value: rand(-5, 7) })
  return parts.map((p) => ({ ...p, value: round1(p.value) }))
}

export const mockMatchmaking: MatchmakingService = {
  async findOpponents(divisionIndex, prestigeStars) {
    await new Promise((r) => setTimeout(r, 400))
    const pool = [...OPPONENTS].sort(() => Math.random() - 0.5).slice(0, 3)
    return pool.map((o) => ({
      ...o,
      rating: Math.round(
        o.rating * 0.4 + divisionIndex * 7 + prestigeStars * 4 + rand(-4, 4),
      ),
    }))
  },
  async submitEntry(entry, opponent) {
    await new Promise((r) => setTimeout(r, 300))
    const breakdown = scorePet(entry)
    const myScore = round1(breakdown.reduce((s, b) => s + b.value, 0))
    const theirScore = round1(opponent.rating + rand(-6, 6))
    return {
      opponent,
      myScore,
      theirScore,
      won: myScore > theirScore,
      breakdown,
    }
  },
}

/** The service used by the app. Replace with a client for your backend. */
export const matchmaking: MatchmakingService = mockMatchmaking
