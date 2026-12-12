/**
 * PayPal cash-out.
 *
 * `PayoutGateway` is the seam for a backend endpoint that calls the PayPal
 * Payouts REST API (POST /v1/payments/payouts) with a server-held OAuth token.
 * The browser must never hold PayPal credentials; it sends only the recipient
 * email, the amount and an idempotency key, and the server re-checks the
 * player's ledger balance before paying out.
 */

export type PayoutStatus = 'pending' | 'processing' | 'paid' | 'failed'

export interface PayoutRequest {
  paypalEmail: string
  amountCents: number
  /** reused on retries so a double-click never pays twice */
  idempotencyKey: string
}

export interface PayoutReceipt {
  payoutId: string
  /** PayPal payout_batch_id once the batch is created */
  batchId: string
  status: PayoutStatus
  amountCents: number
  feeCents: number
  createdAt: string
  estimatedArrival: string
}

export interface PayoutGateway {
  requestPayout(req: PayoutRequest): Promise<PayoutReceipt>
  getStatus(payoutId: string): Promise<PayoutStatus>
}

export const newIdempotencyKey = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`

const demoStatuses = new Map<string, { created: number }>()

export const mockPayoutGateway: PayoutGateway = {
  async requestPayout(req) {
    await new Promise((r) => setTimeout(r, 1400))
    const payoutId = `PO-${req.idempotencyKey.slice(0, 8).toUpperCase()}`
    demoStatuses.set(payoutId, { created: Date.now() })
    const now = new Date()
    return {
      payoutId,
      batchId: `DEMO${Math.random().toString(36).slice(2, 12).toUpperCase()}`,
      status: 'pending',
      amountCents: req.amountCents,
      feeCents: 0,
      createdAt: now.toISOString(),
      estimatedArrival: new Date(now.getTime() + 2 * 86400000).toISOString(),
    }
  },
  async getStatus(payoutId) {
    const entry = demoStatuses.get(payoutId)
    if (!entry) return 'processing'
    const age = Date.now() - entry.created
    return age > 20000 ? 'paid' : age > 6000 ? 'processing' : 'pending'
  },
}

/** The gateway used by the app. Replace with a fetch-based client for your backend. */
export const payoutGateway: PayoutGateway = mockPayoutGateway
