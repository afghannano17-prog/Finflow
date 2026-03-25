import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { verifyIpnSignature, parsePlanFromOrderId, PLANS } from '@/lib/nowpayments'
import type { Database } from '@/types/database'

// Use service role for webhook — bypasses RLS
const supabaseAdmin = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const COMPLETED_STATUSES = ['finished', 'confirmed', 'complete']

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text()
    const sig = request.headers.get('x-nowpayments-sig') || ''
    const ipnSecret = process.env.NOWPAYMENTS_IPN_SECRET

    if (ipnSecret && sig && !verifyIpnSignature(rawBody, sig, ipnSecret)) {
      console.error('IPN signature mismatch')
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    const payload = JSON.parse(rawBody)
    const { payment_status, order_id, payment_id, actually_paid, pay_currency } = payload

    console.log(`IPN: ${payment_id} → ${payment_status} (order: ${order_id})`)

    // Log every event for idempotency
    const { error: logErr } = await supabaseAdmin
      .from('stripe_events') // reusing table for payment events
      .upsert({ id: String(payment_id), type: payment_status, data: payload })

    if (logErr && logErr.code !== '23505') {
      console.error('Log error:', logErr)
    }

    // Only act on completed payments
    if (!COMPLETED_STATUSES.includes(payment_status)) {
      return NextResponse.json({ received: true })
    }

    const parsed = parsePlanFromOrderId(order_id)
    if (!parsed) {
      console.error('Could not parse plan from order_id:', order_id)
      return NextResponse.json({ error: 'Invalid order_id' }, { status: 400 })
    }

    const { userId, plan } = parsed
    const planData = PLANS[plan]

    // Upgrade the user's profile
    const { error: updateErr } = await supabaseAdmin
      .from('profiles')
      .update({
        plan,
        generations_limit: planData.generationsLimit,
        subscription_status: 'active',
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)

    if (updateErr) {
      console.error('Profile update error:', updateErr)
      return NextResponse.json({ error: 'DB update failed' }, { status: 500 })
    }

    // Log activity
    await supabaseAdmin.from('activity_feed').insert({
      user_id: userId,
      type: 'subscription_upgraded',
      message: `Upgraded to ${planData.name} plan — payment confirmed`,
      metadata: { plan, payment_id: String(payment_id), amount_paid: actually_paid, currency: pay_currency },
    })

    console.log(`✅ User ${userId} upgraded to ${plan}`)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}
