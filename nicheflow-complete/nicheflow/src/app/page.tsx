import Link from 'next/link'
import { PLAN_LIMITS } from '@/types/database'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-nf-bg text-foreground overflow-hidden">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-5 border-b border-nf-border/50 bg-nf-bg/80 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-nf-purple to-nf-pink flex items-center justify-center text-white font-bold text-sm font-mono">
            NF
          </div>
          <span className="font-bold text-base tracking-tight">NicheFlow</span>
          <span className="text-xs font-mono text-muted-foreground border border-nf-border px-2 py-0.5 rounded-full">AI Startup OS</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/auth/login" className="nf-btn-ghost text-sm">Sign in</Link>
          <Link href="/auth/signup" className="nf-btn-primary text-sm">Start free →</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-40 pb-24 px-8 text-center relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(124,111,255,0.12),transparent)]" />
        <div className="relative max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 text-xs font-mono px-3 py-1.5 rounded-full border border-nf-purple/30 text-nf-purple bg-nf-purple/10 mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-nf-purple animate-pulse-slow" />
            AI-Powered • Launch in Minutes
          </div>
          <h1 className="text-6xl md:text-7xl font-extrabold tracking-tight mb-6 leading-[1.05]">
            Build a Complete
            <br />
            <span className="gradient-text">Digital Business</span>
            <br />
            with AI
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            NicheFlow turns a niche idea into a fully-built startup — idea validation, branding, landing page, content, and growth strategy. Automatically.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/auth/signup" className="nf-btn-primary px-8 py-3.5 text-base rounded-xl">
              Generate your business free →
            </Link>
            <Link href="#how-it-works" className="nf-btn-ghost px-8 py-3.5 text-base rounded-xl border border-nf-border">
              See how it works
            </Link>
          </div>
          <p className="text-xs text-muted-foreground mt-4 font-mono">No credit card. 7 free generations.</p>
        </div>
      </section>

      {/* Pipeline Visual */}
      <section id="how-it-works" className="py-20 px-8">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-3">One niche idea → full business</h2>
          <p className="text-muted-foreground text-center mb-14 text-base">7 AI modules run in sequence. You get everything.</p>
          <div className="grid grid-cols-4 md:grid-cols-7 gap-3">
            {[
              { icon: '💡', label: 'Idea Engine', desc: 'Validates niche & names' },
              { icon: '📊', label: 'Market Analysis', desc: 'TAM, competition, audience' },
              { icon: '🏗️', label: 'Product Builder', desc: 'MVP spec & tech stack' },
              { icon: '🎨', label: 'Brand Studio', desc: 'Name, colors, voice' },
              { icon: '📄', label: 'Landing Page', desc: 'Conversion copy' },
              { icon: '📣', label: 'Content Gen', desc: 'Posts, emails, ads' },
              { icon: '🗺️', label: 'Growth Plan', desc: '90-day GTM strategy' },
            ].map((step, i) => (
              <div key={i} className="flex flex-col items-center text-center gap-2">
                <div className="w-12 h-12 rounded-xl bg-nf-surface border border-nf-border flex items-center justify-center text-2xl">
                  {step.icon}
                </div>
                <div className="text-xs font-semibold leading-tight">{step.label}</div>
                <div className="text-xs text-muted-foreground leading-tight hidden md:block">{step.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-8 bg-nf-surface/30">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-3">Simple pricing</h2>
          <p className="text-muted-foreground text-center mb-14">Pay with crypto via NowPayments. Instant activation.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(Object.entries(PLAN_LIMITS) as [string, typeof PLAN_LIMITS[keyof typeof PLAN_LIMITS]][]).map(([key, plan]) => (
              <div key={key} className={`nf-card p-6 relative ${key === 'pro' ? 'border-nf-purple/50 glow-purple' : ''}`}>
                {key === 'pro' && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs font-mono px-3 py-1 bg-nf-purple text-white rounded-full">
                    Most Popular
                  </div>
                )}
                <div className="text-sm font-mono text-muted-foreground mb-1">{plan.label}</div>
                <div className="text-3xl font-bold tracking-tight mb-4">{plan.price}</div>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((f, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                      <span className="text-nf-teal">✓</span> {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href={key === 'free' ? '/auth/signup' : `/auth/signup?plan=${key}`}
                  className={`block text-center py-2.5 rounded-lg text-sm font-semibold transition-all ${
                    key === 'pro'
                      ? 'bg-nf-purple hover:bg-purple-500 text-white'
                      : 'border border-nf-border hover:bg-nf-surface2 text-foreground'
                  }`}
                >
                  {key === 'free' ? 'Get started free' : `Get ${plan.label}`}
                </Link>
              </div>
            ))}
          </div>
          <p className="text-center text-xs text-muted-foreground mt-6 font-mono">
            Pro & Premium payments accepted in BTC, ETH, USDT, and 100+ cryptocurrencies
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-nf-border py-10 px-8">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-gradient-to-br from-nf-purple to-nf-pink flex items-center justify-center text-white text-xs font-bold font-mono">NF</div>
            <span className="text-sm font-semibold">NicheFlow</span>
          </div>
          <p className="text-xs text-muted-foreground font-mono">© 2026 NicheFlow. AI Startup OS.</p>
        </div>
      </footer>
    </div>
  )
}
