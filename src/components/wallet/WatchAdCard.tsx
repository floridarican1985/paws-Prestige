import { CheckCircle2, Clapperboard, Loader2, PlayCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { formatCash } from '@/components/game/format'
import { WALLET_RULES } from '@/game/fixtures'
import { cashMultiplier, useGame } from '@/game/store'
import { useRewardedAd } from '@/hooks/useRewardedAd'
import { MOCK_AD_SECONDS } from '@/services/ads'

export function WatchAdCard() {
  const { state, progress, lastRewardCents, watch, reset, providerName } =
    useRewardedAd('wallet_cash_bonus')
  const ads = useGame((s) => s.ads)
  const stars = useGame((s) => s.prestigeStars)
  const todayKey = new Date().toISOString().slice(0, 10)
  const watched = ads.day === todayKey ? ads.watched : 0
  const left = WALLET_RULES.dailyAdCap - watched
  const perAd = Math.round(WALLET_RULES.adRewardCents * cashMultiplier(stars))
  const open =
    state === 'loading' || state === 'playing' || state === 'rewarded'

  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className="flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-forest text-gold">
          <Clapperboard className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold">Watch Ad for Cash Bonus</h3>
          <p className="text-sm text-muted-foreground">
            Optional. Watch a short video to earn {formatCash(perAd)} Prestige
            Cash. {left} of {WALLET_RULES.dailyAdCap} left today.
          </p>
        </div>
      </div>
      <Button
        className="mt-4 w-full"
        onClick={() => void watch()}
        disabled={left <= 0 || open}
      >
        <PlayCircle />{' '}
        {left > 0
          ? `Watch ad · +${formatCash(perAd)}`
          : 'Daily limit reached — back tomorrow'}
      </Button>
      {state === 'error' && (
        <p className="mt-2 text-sm text-destructive">
          No ad is available right now. Try again in a moment.
        </p>
      )}

      <Dialog
        open={open}
        onOpenChange={(o) => !o && state === 'rewarded' && reset()}
      >
        <DialogContent
          showCloseButton={state === 'rewarded'}
          className="sm:max-w-md"
          onInteractOutside={(e) => state !== 'rewarded' && e.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle>
              {state === 'rewarded' ? 'Bonus credited' : 'Sponsored video'}
            </DialogTitle>
            <DialogDescription>
              {providerName} · rewarded placement
            </DialogDescription>
          </DialogHeader>
          {state === 'rewarded' ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <CheckCircle2 className="size-12 text-emerald-600" />
              <p className="text-2xl font-semibold">
                +{formatCash(lastRewardCents)}
              </p>
              <p className="text-sm text-muted-foreground">
                Added to your redeemable balance.
              </p>
              <Button onClick={reset}>Back to wallet</Button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="relative grid aspect-video place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-[oklch(0.3_0.06_162)] to-[oklch(0.45_0.1_80)] text-white">
                {state === 'loading' ? (
                  <Loader2 className="size-8 animate-spin" />
                ) : (
                  <div className="text-center">
                    <p className="font-display text-2xl font-semibold">
                      Golden Hour Pet Spa
                    </p>
                    <p className="text-sm text-white/75">Demo ad creative</p>
                  </div>
                )}
                <span className="absolute right-2 top-2 rounded-full bg-black/40 px-2 py-0.5 text-xs font-semibold tabular-nums">
                  {Math.ceil(MOCK_AD_SECONDS * (1 - progress))}s
                </span>
              </div>
              <Progress value={progress * 100} />
              <p className="text-xs text-muted-foreground">
                Keep this open until the video finishes to receive the reward.
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
