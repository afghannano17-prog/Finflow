import crypto from 'crypto'

const NOWPAYMENTS_API = 'https://api.nowpayments.io/v1'

export const PLANS = {
  pro: {
    name: 'Pro',
    priceUsd: 29,
    label: '$29/mo',
    generationsLimit: 50,
    features: ['50 AI generations/mo', '10 active projects', 'All AI modules', 'Landing page generator', 'Priority support'],
  },
  premium: {
    name: 'Premium',
    priceUsd: 79,
    label: '$79/mo',
    generationsLimit: 200,
    features: ['200 AI generations/mo', 'Unlimited projects', 'All AI modules', 'Growth planner', 'Deploy automation', 'White-label exports', 'Dedicated support'],
  },
} as const

export type PlanKey = keyof typeof PLANS

export interface NowPaymentsInvoice {
  id: string
  token_id: string
  order_id: string
  order_description: string
  price_amount: number
  price_currency: string
  pay_currency: string
  invoice_url: string
  success_url: string
  cancel_url: string
  created_at: string
  status: string
}

export async function createPaymentInvoice({
  userId, plan, appUrl, apiKey,
}: {
  userId: string
  plan: PlanKey
  appUrl: string
  apiKey: string
}): Promise<NowPaymentsInvoice> {
  const planData = PLANS[plan]
  const orderId = `${userId}_${plan}_${Date.now()}`

  const res = await fetch(`${NOWPAYMENTS_API}/invoice`, {
    method: 'POST',
    headers: { 'x-api-key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      price_amount: planData.priceUsd,
      price_currency: 'usd',
      order_id: orderId,
      order_description: `NicheFlow ${planData.name} Plan — Monthly`,
      ipn_callback_url: `${appUrl}/api/webhooks/nowpayments`,
      success_url: `${appUrl}/dashboard?upgraded=true`,
      cancel_url: `${appUrl}/settings/billing`,
      is_fixed_rate: false,
      is_fee_paid_by_user: false,
    }),
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error(`NowPayments error: ${JSON.stringify(err)}`)
  }
  return res.json()
}

export function verifyIpnSignature(payload: string, receivedSig: string, ipnSecret: string): boolean {
  const parsed = JSON.parse(payload)
  const sorted = JSON.stringify(
    Object.keys(parsed).sort().reduce((acc: Record<string, unknown>, key) => {
      acc[key] = parsed[key]
      return acc
    }, {})
  )
  const hmac = crypto.createHmac('sha512', ipnSecret).update(sorted).digest('hex')
  return hmac === receivedSig
}

export function parsePlanFromOrderId(orderId: string): { userId: string; plan: PlanKey } | null {
  const parts = orderId.split('_')
  if (parts.length < 3) return null
  const plan = parts[parts.length - 2] as PlanKey
  const userId = parts.slice(0, parts.length - 2).join('_')
  if (!PLANS[plan]) return null
  return { userId, plan }
}
