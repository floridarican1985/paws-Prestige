import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Lock,
  ShieldCheck,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { formatCash, formatDate } from '@/components/game/format'
import { WALLET_RULES } from '@/game/fixtures'
import { useGame } from '@/game/store'
import { maskEmail, usePayout } from '@/hooks/usePayout'
import { cn } from '@/lib/utils'

const schema = z.object({
  email: z.email('Enter the email address of your PayPal account.'),
  amountCents: z
    .number()
    .int()
    .min(
      WALLET_RULES.minWithdrawalCents,
      `The minimum withdrawal is ${formatCash(WALLET_RULES.minWithdrawalCents)}.`,
    ),
})
type Values = z.infer<typeof schema>

function PayPalWordmark() {
  return (
    <span
      className="font-sans text-lg font-extrabold italic tracking-tight"
      aria-label="PayPal"
    >
      <span className="text-[#003087]">Pay</span>
      <span className="text-[#009cde]">Pal</span>
    </span>
  )
}

export function WithdrawForm() {
  const balance = useGame((s) => s.cashCents)
  const { phase, setPhase, receipt, error, submit } = usePayout()
  const [pending, setPending] = useState<Values | null>(null)
  const canWithdraw = balance >= WALLET_RULES.minWithdrawalCents
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', amountCents: WALLET_RULES.minWithdrawalCents },
  })
  const amount = form.watch('amountCents')

  const review = form.handleSubmit((v) => {
    if (v.amountCents > balance) {
      form.setError('amountCents', {
        message: 'That’s more than your redeemable balance.',
      })
      return
    }
    setPending(v)
    setPhase('confirm')
  })

  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Withdraw via PayPal</h3>
        <PayPalWordmark />
      </div>

      {phase === 'success' && receipt ? (
        <div className="mt-4 space-y-4 text-center">
          <CheckCircle2 className="mx-auto size-12 text-emerald-600" />
          <div>
            <p className="text-2xl font-semibold">
              {formatCash(receipt.amountCents)} on its way
            </p>
            <p className="text-sm text-muted-foreground">
              Estimated arrival {formatDate(receipt.estimatedArrival)}
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-2 rounded-xl bg-muted/70 p-3 text-left text-xs">
            <dt className="text-muted-foreground">Payout ID</dt>
            <dd className="font-mono font-semibold">{receipt.payoutId}</dd>
            <dt className="text-muted-foreground">Batch</dt>
            <dd className="truncate font-mono font-semibold">
              {receipt.batchId}
            </dd>
            <dt className="text-muted-foreground">Fee</dt>
            <dd className="font-semibold">{formatCash(receipt.feeCents)}</dd>
            <dt className="text-muted-foreground">Status</dt>
            <dd className="font-semibold capitalize">
              {receipt.status} — see history
            </dd>
          </dl>
          <Button
            variant="outline"
            onClick={() => {
              setPending(null)
              form.reset({
                email: pending?.email ?? '',
                amountCents: WALLET_RULES.minWithdrawalCents,
              })
              setPhase('form')
            }}
          >
            Make another withdrawal
          </Button>
        </div>
      ) : phase === 'confirm' || phase === 'submitting' ? (
        <div className="mt-4 space-y-4">
          <div className="rounded-xl border p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              You’re withdrawing
            </div>
            <div className="mt-1 text-3xl font-semibold tabular-nums">
              {formatCash(pending!.amountCents)}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-1 text-sm">
              <span className="text-muted-foreground">To PayPal</span>
              <span className="text-right font-semibold">
                {maskEmail(pending!.email)}
              </span>
              <span className="text-muted-foreground">Fee</span>
              <span className="text-right font-semibold">{formatCash(0)}</span>
              <span className="text-muted-foreground">Balance after</span>
              <span className="text-right font-semibold tabular-nums">
                {formatCash(balance - pending!.amountCents)}
              </span>
            </div>
          </div>
          <p className="flex gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 shrink-0 text-forest" /> Payouts are
            verified against your reward history before they’re sent. This can’t
            be undone once submitted.
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setPhase('form')}
              disabled={phase === 'submitting'}
            >
              <ArrowLeft /> Edit
            </Button>
            <Button
              className="flex-1 bg-[#0070ba] text-white hover:bg-[#005ea6]"
              onClick={() => void submit(pending!.email, pending!.amountCents)}
              disabled={phase === 'submitting'}
            >
              {phase === 'submitting' ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Lock />
              )}
              {phase === 'submitting'
                ? 'Sending to PayPal…'
                : 'Confirm withdrawal'}
            </Button>
          </div>
        </div>
      ) : (
        <Form {...form}>
          <form onSubmit={review} noValidate className="mt-4 space-y-5">
            {phase === 'error' && error && (
              <p
                role="alert"
                className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
              >
                <AlertCircle className="size-4" /> {error}
              </p>
            )}
            <fieldset
              disabled={!canWithdraw}
              className="space-y-5 disabled:opacity-60"
            >
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>PayPal email</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      The address linked to your PayPal account.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="amountCents"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount</FormLabel>
                    <div
                      role="radiogroup"
                      aria-label="Withdrawal amount"
                      className="grid grid-cols-4 gap-2"
                    >
                      {[...WALLET_RULES.withdrawalOptionsCents, -1].map(
                        (opt) => {
                          const value = opt === -1 ? balance : opt
                          const selected =
                            opt === -1
                              ? field.value === balance &&
                                !WALLET_RULES.withdrawalOptionsCents.includes(
                                  balance as never,
                                )
                              : field.value === opt
                          return (
                            <button
                              key={opt}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              disabled={
                                value > balance ||
                                value < WALLET_RULES.minWithdrawalCents
                              }
                              onClick={() => field.onChange(value)}
                              className={cn(
                                'rounded-lg border px-2 py-2 text-sm font-semibold tabular-nums transition hover:bg-muted disabled:opacity-40',
                                selected &&
                                  'border-forest bg-forest text-primary-foreground hover:bg-forest',
                              )}
                            >
                              {opt === -1 ? 'All' : formatCash(opt)}
                            </button>
                          )
                        },
                      )}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full">
                Review withdrawal of {formatCash(amount)}
              </Button>
            </fieldset>
            {!canWithdraw && (
              <p className="text-center text-sm text-muted-foreground">
                Reach {formatCash(WALLET_RULES.minWithdrawalCents)} to unlock
                withdrawals —{' '}
                {formatCash(WALLET_RULES.minWithdrawalCents - balance)} to go.
              </p>
            )}
          </form>
        </Form>
      )}
    </div>
  )
}
