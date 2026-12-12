import { useCallback, useState } from 'react'
import { adProvider, type AdPlacement } from '@/services/ads'
import { cashMultiplier, useGame } from '@/game/store'

export type AdState =
  'idle' | 'loading' | 'playing' | 'rewarded' | 'capped' | 'error'

/**
 * Plays a rewarded video and credits Prestige Cash to the ledger once the
 * provider confirms the view. All ad-network specifics stay in services/ads.
 */
export function useRewardedAd(placement: AdPlacement = 'wallet_cash_bonus') {
  const [state, setState] = useState<AdState>('idle')
  const [progress, setProgress] = useState(0)
  const [lastRewardCents, setLastRewardCents] = useState(0)

  const watch = useCallback(async () => {
    const game = useGame.getState()
    if (!game.recordAdView()) {
      setState('capped')
      return null
    }
    try {
      setState('loading')
      setProgress(0)
      await adProvider.load(placement)
      setState('playing')
      const reward = await adProvider.show(placement, setProgress)
      const amount = Math.round(
        reward.amountCents * cashMultiplier(game.prestigeStars),
      )
      useGame.getState().creditCash({
        type: 'ad',
        label: 'Rewarded video · Cash Bonus',
        amountCents: amount,
        reference: reward.verificationId,
      })
      setLastRewardCents(amount)
      setState('rewarded')
      return amount
    } catch {
      setState('error')
      return null
    }
  }, [placement])

  const reset = useCallback(() => setState('idle'), [])

  return {
    state,
    progress,
    lastRewardCents,
    watch,
    reset,
    providerName: adProvider.name,
  }
}
