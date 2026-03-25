'use client'

import { useState } from 'react'
import { PLANS } from '@/lib/nowpayments'
import { PLAN_LIMITS } from '@/types/database'
import type { Profile } from '@/types/database'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'
import { Zap, Check, Bitcoin } from 'lucide-react'

export default function BillingClient({ profile }: { profile: Profile | null }) {
  const [loading, setLoading] = useState<string | null>(null)
  const currentPlan = profile?.plan || 'free'

  async function handleUpgrade(plan: 'pro' | 'premium') {
    if (currentPlan === plan) return
    setLoading(plan)
    try {
      const res = await fetch('/api/nowpayments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      // Redirect to NowPayments crypto checkout
      window.location.href = data.invoice_url
    } catch (err) {
      toast.error(String(err))
      setLoading(null)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Billing & Plans</h1>
        <p className="text-sm text-muted-foreground mt-1">Pay with crypto — BTC, ETH, USDT, and 100+ more</p>
      </div>

      {/* Current Plan */}
      <div className="nf-card p-5 flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-nf-purple/20 flex items-center justify-center">
          <Zap size={18} className="text-nf-purple" />
        </div>
        <div className="flex-1">
          <div className="text-sm font-semibold">Current Plan: <span className="text-nf-purple capitalize">{PLAN_LIMITS[currentPlan].label}</span></div>
          <div className="text-xs text-muted-foreground font-mono mt-0.5">
            {profile?.generations_used || 0} / {profile?.generations_limit || 7} generations used
          </div>
        </div>
        <div className="h-2 w-32 bg-nf-surface3 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-nf-purple to-nf-pink rounded-full"
            style={{ width: `${Math.min(((profile?.generations_used || 0) / (profile?.generations_limit || 7)) * 100, 100)}%` }}
          />
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Free */}
        <div className={cn('nf-card p-6', currentPlan === 'free' && 'border-nf-border2')}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-xs font-mono text-muted-foreground mb-1">FREE</div>
              <div className="text-3xl font-bold">$0</div>
            </div>
            {currentPlan === 'free' && (
              <span className="text-xs font-mono px-2 py-1 bg-nf-surface3 rounded-full text-muted-foreground border border-nf-border">Current</span>
            )}
          </div>
          <ul className="space-y-2 mb-6">
            {PLAN_LIMITS.free.features.map((f, i) => (
              <li key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                <Check size={12} className="text-nf-teal flex-shrink-0" /> {f}
              </li>
            ))}
          </ul>
          <button disabled className="w-full py-2.5 rounded-xl text-sm border border-nf-border text-muted-foreground cursor-not-allowed opacity-60">
            Free Forever
          </button>
        </div>

        {/* Pro */}
        <div className={cn('nf-card p-6 relative', currentPlan === 'pro' ? 'border-nf-purple/50' : 'border-nf-purple/30 glow-purple')}>
          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
            <span className="text-xs font-mono px-3 py-1 bg-nf-purple text-white rounded-full">Most Popular</span>
          </div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-xs font-mono text-nf-purple mb-1">PRO</div>
              <div className="text-3xl font-bold">$29<span className="text-base text-muted-foreground font-normal">/mo</span></div>
            </div>
            {currentPlan === 'pro' && (
              <span className="text-xs font-mono px-2 py-1 bg-nf-purple/20 rounded-full text-nf-purple border border-nf-purple/30">Active</span>
            )}
          </div>
          <ul className="space-y-2 mb-6">
            {PLAN_LIMITS.pro.features.map((f, i) => (
              <li key={i} className="flex items-center gap-2 text-xs text-foreground">
                <Check size={12} className="text-nf-teal flex-shrink-0" /> {f}
              </li>
            ))}
          </ul>
          <button
            onClick={() => handleUpgrade('pro')}
            disabled={currentPlan === 'pro' || !!loading}
            className={cn(
              'w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all',
              currentPlan === 'pro'
                ? 'bg-nf-surface3 border border-nf-border text-muted-foreground cursor-not-allowed'
                : 'bg-nf-purple hover:bg-purple-500 text-white disabled:opacity-50'
            )}
          >
            <Bitcoin size={14} />
            {loading === 'pro' ? 'Redirecting...' : currentPlan === 'pro' ? 'Current Plan' : 'Upgrade with Crypto →'}
          </button>
        </div>

        {/* Premium */}
        <div className={cn('nf-card p-6', currentPlan === 'premium' && 'border-nf-pink/50')}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-xs font-mono text-nf-pink mb-1">PREMIUM</div>
              <div className="text-3xl font-bold">$79<span className="text-base text-muted-foreground font-normal">/mo</span></div>
            </div>
            {currentPlan === 'premium' && (
              <span className="text-xs font-mono px-2 py-1 bg-nf-pink/20 rounded-full text-nf-pink border border-nf-pink/30">Active</span>
            )}
          </div>
          <ul className="space-y-2 mb-6">
            {PLAN_LIMITS.premium.features.map((f, i) => (
              <li key={i} className="flex items-center gap-2 text-xs text-foreground">
                <Check size={12} className="text-nf-teal flex-shrink-0" /> {f}
              </li>
            ))}
          </ul>
          <button
            onClick={() => handleUpgrade('premium')}
            disabled={currentPlan === 'premium' || !!loading}
            className={cn(
              'w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all',
              currentPlan === 'premium'
                ? 'bg-nf-surface3 border border-nf-border text-muted-foreground cursor-not-allowed'
                : 'bg-nf-pink/90 hover:bg-nf-pink text-white disabled:opacity-50'
            )}
          >
            <Bitcoin size={14} />
            {loading === 'premium' ? 'Redirecting...' : currentPlan === 'premium' ? 'Current Plan' : 'Upgrade with Crypto →'}
          </button>
        </div>
      </div>

      {/* Crypto info */}
      <div className="nf-card p-5 flex items-start gap-4">
        <div className="text-2xl">₿</div>
        <div>
          <div className="text-sm font-semibold mb-1">Crypto Payments via NowPayments</div>
          <div className="text-xs text-muted-foreground leading-relaxed">
            Accept BTC, ETH, USDT, USDC, BNB, SOL, and 100+ cryptocurrencies. Payments are processed instantly.
            Your plan is activated automatically once payment is confirmed on-chain.
          </div>
        </div>
      </div>
    </div>
  )
}
