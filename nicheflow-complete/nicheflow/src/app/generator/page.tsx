'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Wand2, ArrowRight, ArrowLeft, CheckCircle, Loader2, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { PIPELINE_STEPS } from '@/lib/utils'
import { cn } from '@/lib/utils'

type ModuleKey = 'idea' | 'market' | 'product' | 'brand' | 'landing' | 'content' | 'growth'

interface ModuleOutput {
  [key: string]: unknown
}

interface GenerationState {
  projectId: string | null
  niche: string
  projectName: string
  description: string
  outputs: Partial<Record<ModuleKey, ModuleOutput>>
  step: number
  running: boolean
  error: string | null
}

const MODULES: { key: ModuleKey; label: string; icon: string; desc: string }[] = [
  { key: 'idea', label: 'Idea Engine', icon: '💡', desc: 'Generating business concept & validation score...' },
  { key: 'market', label: 'Market Analysis', icon: '📊', desc: 'Analyzing market size, competition, audience...' },
  { key: 'product', label: 'Product Builder', icon: '🏗️', desc: 'Designing MVP features & tech stack...' },
  { key: 'brand', label: 'Brand Studio', icon: '🎨', desc: 'Creating brand identity, name & voice...' },
  { key: 'landing', label: 'Landing Page', icon: '📄', desc: 'Writing conversion copy & SEO content...' },
  { key: 'content', label: 'Content Generator', icon: '📣', desc: 'Generating blog posts, social & emails...' },
  { key: 'growth', label: 'Growth Planner', icon: '🗺️', desc: 'Building 90-day GTM & retention strategy...' },
]

export default function GeneratorPage() {
  const router = useRouter()
  const [niche, setNiche] = useState('')
  const [state, setState] = useState<GenerationState>({
    projectId: null, niche: '', projectName: '', description: '',
    outputs: {}, step: 0, running: false, error: null,
  })

  async function startGeneration() {
    if (!niche.trim()) { toast.error('Enter a niche to continue'); return }

    setState(s => ({ ...s, running: true, error: null, niche, step: 0 }))

    // Create project first
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: `${niche} Project`, niche, description: '' }),
    })
    const proj = await res.json()

    if (!res.ok) {
      setState(s => ({ ...s, running: false, error: proj.error }))
      toast.error(proj.error)
      return
    }

    let projectId = proj.id
    let outputs: Partial<Record<ModuleKey, ModuleOutput>> = {}
    let projectName = proj.name

    // Run all modules sequentially
    for (let i = 0; i < MODULES.length; i++) {
      const mod = MODULES[i]
      setState(s => ({ ...s, step: i + 1, projectId, projectName }))

      const genRes = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          module: mod.key,
          context: { niche, ...outputs },
        }),
      })

      const genData = await genRes.json()

      if (!genRes.ok) {
        setState(s => ({ ...s, running: false, error: genData.error }))
        toast.error(`${mod.label} failed: ${genData.error}`)
        return
      }

      outputs[mod.key] = genData.output
      // Update project name after idea module
      if (mod.key === 'idea' && genData.output?.businessName) {
        projectName = genData.output.businessName as string
        setState(s => ({ ...s, outputs: { ...s.outputs, [mod.key]: genData.output }, projectName }))
      } else {
        setState(s => ({ ...s, outputs: { ...s.outputs, [mod.key]: genData.output } }))
      }
    }

    setState(s => ({ ...s, running: false, step: 8 }))
    toast.success('Business generated! 🚀')
  }

  const isComplete = state.step >= 8 && !state.running

  if (state.running || isComplete) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isComplete ? `✅ ${state.projectName} is ready` : `Generating: ${state.niche}`}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isComplete ? 'All 7 AI modules complete. View your full business blueprint.' : 'AI modules running in sequence...'}
          </p>
        </div>

        {/* Pipeline progress */}
        <div className="nf-card p-6 space-y-3">
          {MODULES.map((mod, i) => {
            const stepNum = i + 1
            const done = state.step > stepNum || isComplete
            const running = state.step === stepNum && state.running
            const pending = state.step < stepNum
            return (
              <div key={mod.key} className={cn(
                'flex items-center gap-4 p-3 rounded-xl transition-all',
                running ? 'bg-nf-purple/10 border border-nf-purple/30' : done ? 'bg-nf-surface2' : 'opacity-40'
              )}>
                <div className={cn(
                  'w-8 h-8 rounded-lg flex items-center justify-center text-base flex-shrink-0',
                  done ? 'bg-nf-teal/10' : running ? 'bg-nf-purple/20' : 'bg-nf-surface3'
                )}>
                  {done ? '✅' : running ? <Loader2 size={14} className="animate-spin text-nf-purple" /> : mod.icon}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold">{mod.label}</div>
                  <div className="text-xs text-muted-foreground">
                    {done ? 'Complete' : running ? mod.desc : 'Queued'}
                  </div>
                </div>
                {done && <CheckCircle size={14} className="text-nf-teal" />}
              </div>
            )
          })}
        </div>

        {/* Output preview cards */}
        {isComplete && state.outputs.idea && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <OutputCard title="Business Idea" icon="💡" data={state.outputs.idea} fields={['businessName','tagline','description','nicheScore']} />
            {state.outputs.market && <OutputCard title="Market Analysis" icon="📊" data={state.outputs.market} fields={['marketSize','targetAudience','competitionLevel','demandScore']} />}
            {state.outputs.brand && <OutputCard title="Brand Identity" icon="🎨" data={state.outputs.brand} fields={['brandName','tagline','primaryColor','brandVoice']} />}
            {state.outputs.growth && <OutputCard title="Growth Plan" icon="🗺️" data={state.outputs.growth} fields={['launchPlan']} isList />}
          </div>
        )}

        {isComplete && (
          <div className="flex gap-3">
            <button
              onClick={() => router.push(`/projects/${state.projectId}`)}
              className="nf-btn-primary flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm"
            >
              <Wand2 size={14} /> View Full Project →
            </button>
            <button
              onClick={() => { setState({ projectId: null, niche: '', projectName: '', description: '', outputs: {}, step: 0, running: false, error: null }); setNiche('') }}
              className="nf-btn-ghost border border-nf-border px-5 py-2.5 rounded-xl text-sm"
            >
              Generate Another
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-nf-purple to-nf-pink mb-4 text-2xl">
          🚀
        </div>
        <h1 className="text-3xl font-bold tracking-tight">AI Business Generator</h1>
        <p className="text-muted-foreground mt-2">Enter a niche — get a complete business in 60 seconds.</p>
      </div>

      {state.error && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-red-400/10 border border-red-400/20 text-red-400 text-sm mb-6">
          <AlertCircle size={14} />
          {state.error}
        </div>
      )}

      <div className="nf-card p-8">
        <label className="block text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3">
          What's your niche?
        </label>
        <input
          type="text"
          value={niche}
          onChange={e => setNiche(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && startGeneration()}
          placeholder="e.g. remote work productivity tools, pet nutrition, AI for lawyers..."
          className="w-full bg-nf-surface2 border border-nf-border rounded-xl px-5 py-3.5 text-base text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-nf-purple/60 transition-colors mb-6"
        />

        <button
          onClick={startGeneration}
          disabled={!niche.trim()}
          className="w-full nf-btn-primary py-3.5 rounded-xl text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Wand2 size={16} />
          Generate Complete Business
          <ArrowRight size={16} />
        </button>

        <div className="mt-6 grid grid-cols-4 gap-3">
          {['AI fitness coaching', 'Niche pet supplements', 'Freelancer invoicing', 'Crypto tax tools'].map(s => (
            <button
              key={s}
              onClick={() => setNiche(s)}
              className="text-xs text-center text-muted-foreground hover:text-foreground border border-nf-border hover:border-nf-border2 rounded-lg px-2 py-2 bg-nf-surface2 hover:bg-nf-surface3 transition-all"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-6 text-xs font-mono text-muted-foreground">
        {PIPELINE_STEPS.slice(0, 7).map((s, i) => (
          <span key={s.key} className="flex items-center gap-1">
            {s.icon} {s.label}
            {i < 6 && <ArrowRight size={10} className="text-nf-border" />}
          </span>
        ))}
      </div>
    </div>
  )
}

function OutputCard({ title, icon, data, fields, isList }: {
  title: string
  icon: string
  data: ModuleOutput
  fields: string[]
  isList?: boolean
}) {
  return (
    <div className="nf-card p-4">
      <div className="flex items-center gap-2 mb-3">
        <span>{icon}</span>
        <span className="text-sm font-semibold">{title}</span>
      </div>
      <div className="space-y-2">
        {fields.map(f => {
          const val = data[f]
          if (!val) return null
          if (isList && Array.isArray(val)) {
            return (
              <div key={f}>
                {(val as string[]).slice(0, 3).map((item, i) => (
                  <div key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                    <span className="text-nf-teal mt-0.5">›</span> {item}
                  </div>
                ))}
              </div>
            )
          }
          return (
            <div key={f} className="flex items-start gap-2">
              <span className="text-xs font-mono text-muted-foreground/60 capitalize w-24 flex-shrink-0">
                {f.replace(/([A-Z])/g, ' $1').trim()}
              </span>
              <span className="text-xs text-foreground flex-1">
                {typeof val === 'number' ? (f.includes('Score') ? `${val}/100` : val) : String(val)}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
