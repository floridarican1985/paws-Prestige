/**
 * Rewarded video ads.
 *
 * The UI only talks to `RewardedAdProvider`. Swap `mockAdProvider` for a real
 * adapter (AdMob / Unity Ads / IronSource web SDK) that resolves `show()` only
 * after the network's server-side verification (SSV) callback has reached
 * your backend. Never trust the client to grant cash on its own.
 */
import { WALLET_RULES } from '@/game/fixtures'

export type AdPlacement = 'wallet_cash_bonus' | 'estate_coin_boost'

export interface AdReward {
  placement: AdPlacement
  /** Prestige Cash credited, in cents */
  amountCents: number
  /** id issued by the ad network / your SSV endpoint, stored on the ledger row */
  verificationId: string
}

export interface RewardedAdProvider {
  readonly name: string
  /** Preload an ad so `show` starts instantly. */
  load(placement: AdPlacement): Promise<void>
  /**
   * Play the ad. `onProgress` gets 0–1 while it plays.
   * Resolves with the verified reward, rejects if skipped or unavailable.
   */
  show(
    placement: AdPlacement,
    onProgress?: (p: number) => void,
  ): Promise<AdReward>
}

export const MOCK_AD_SECONDS = 6

export const mockAdProvider: RewardedAdProvider = {
  name: 'Demo ad network',
  async load() {
    await new Promise((r) => setTimeout(r, 350))
  },
  show(placement, onProgress) {
    return new Promise((resolve) => {
      const started = Date.now()
      const timer = setInterval(() => {
        const p = Math.min(1, (Date.now() - started) / (MOCK_AD_SECONDS * 1000))
        onProgress?.(p)
        if (p >= 1) {
          clearInterval(timer)
          resolve({
            placement,
            amountCents: WALLET_RULES.adRewardCents,
            verificationId: `demo-ssv-${Date.now().toString(36)}`,
          })
        }
      }, 100)
    })
  },
}

/** The provider used by the app. Replace with the real adapter. */
export const adProvider: RewardedAdProvider = mockAdProvider
