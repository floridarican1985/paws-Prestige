import { useCallback, useEffect, useRef, useState } from 'react'
import {
  newIdempotencyKey,
  payoutGateway,
  type PayoutReceipt,
} from '@/services/payouts'
import { WALLET_RULES } from '@/game/fixtures'
import { useGame } from '@/game/store'

export type PayoutPhase =
  'form' | 'confirm' | 'submitting' | 'success' | 'error'

/**
 * Drives the Withdraw via PayPal flow: validation → confirmation →
 * submission → receipt, then polls the gateway to advance ledger status.
 */
export function usePayout() {
  const [phase, setPhase] = useState<PayoutPhase>('form')
  const [receipt, setReceipt] = useState<PayoutReceipt | null>(null)
  const [error, setError] = useState<string | null>(null)
  const keyRef = useRef<string>(newIdempotencyKey())

  const submit = useCallback(
    async (paypalEmail: string, amountCents: number) => {
      const { cashCents } = useGame.getState()
      if (amountCents < WALLET_RULES.minWithdrawalCents) {
        setError('Amount is below the minimum withdrawal.')
        setPhase('error')
        return
      }
      if (amountCents > cashCents) {
        setError('Amount is more than your redeemable balance.')
        setPhase('error')
        return
      }
      setPhase('submitting')
      setError(null)
      try {
        const r = await payoutGateway.requestPayout({
          paypalEmail,
          amountCents,
          idempotencyKey: keyRef.current,
        })
        useGame.getState().recordWithdrawal({
          id: r.payoutId,
          type: 'withdrawal',
          label: `PayPal withdrawal · ${maskEmail(paypalEmail)}`,
          amountCents: -amountCents,
          status: r.status,
          at: r.createdAt,
          reference: r.batchId,
        })
        setReceipt(r)
        setPhase('success')
        keyRef.current = newIdempotencyKey()
      } catch (e) {
        setError(
          e instanceof Error
            ? e.message
            : 'Payout failed. Nothing was deducted.',
        )
        setPhase('error')
      }
    },
    [],
  )

  return { phase, setPhase, receipt, error, submit }
}

/** Polls open withdrawals so the history table reflects PayPal status. */
export function usePayoutStatusSync() {
  const transactions = useGame((s) => s.transactions)
  const open = transactions.filter(
    (t) =>
      t.type === 'withdrawal' &&
      (t.status === 'pending' || t.status === 'processing'),
  )
  const openKey = open.map((t) => `${t.id}:${t.status}`).join('|')
  useEffect(() => {
    if (!openKey) return
    const timer = setInterval(async () => {
      for (const t of useGame.getState().transactions) {
        if (
          t.type !== 'withdrawal' ||
          (t.status !== 'pending' && t.status !== 'processing')
        )
          continue
        const status = await payoutGateway.getStatus(t.id)
        if (status !== t.status)
          useGame.getState().updateTransaction(t.id, { status })
      }
    }, 4000)
    return () => clearInterval(timer)
  }, [openKey])
}

export function maskEmail(email: string) {
  const [user, domain] = email.split('@')
  if (!domain) return email
  return `${user.slice(0, 2)}${'•'.repeat(Math.max(1, user.length - 2))}@${domain}`
}
