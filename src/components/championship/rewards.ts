import { REWARD_POOL } from '@/game/fixtures'
import { cashMultiplier, rewardMultiplier } from '@/game/store'

/** Reward table for a single Championship result. */
export function rewardsFor(opts: {
  won: boolean
  divisionIndex: number
  prestigeStars: number
  owned: string[]
  firstWin: boolean
  bonusRound?: boolean
}) {
  const { won, divisionIndex, prestigeStars, owned } = opts
  const coins = Math.round(
    (won ? 90 + divisionIndex * 40 : 25) * rewardMultiplier(prestigeStars),
  )
  const cashCents = won
    ? Math.round(
        (12 + divisionIndex * 8 + (opts.bonusRound ? 60 : 0)) *
          cashMultiplier(prestigeStars),
      )
    : 0
  const xp = won ? 140 + divisionIndex * 30 : 50
  let itemId: string | undefined
  const unowned = REWARD_POOL.filter((r) => !owned.includes(r.id))
  if (
    won &&
    unowned.length &&
    (opts.firstWin || opts.bonusRound || Math.random() < 0.3)
  ) {
    itemId = unowned[Math.floor(Math.random() * unowned.length)].id
  }
  return { coins, cashCents, xp, itemId }
}
