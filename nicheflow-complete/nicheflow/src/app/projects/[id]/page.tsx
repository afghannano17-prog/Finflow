import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Sidebar from '@/components/layout/Sidebar'
import Topbar from '@/components/layout/Topbar'
import { formatRelativeTime, STATUS_COLORS, PIPELINE_STEPS } from '@/lib/utils'
import { cn } from '@/lib/utils'

export const revalidate = 0

export default async function ProjectPage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  const { data: project } = await supabase
    .from('projects')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single()

  if (!project) notFound()

  const { data: modules } = await supabase
    .from('project_modules')
    .select('*')
    .eq('project_id', project.id)
    .order('created_at')

  const moduleMap = Object.fromEntries((modules || []).map(m => [m.module_type, m]))

  return (
    <div className="flex h-screen bg-nf-bg overflow-hidden">
      <Sidebar profile={profile} />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Topbar user={user} profile={profile} />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-2xl font-bold tracking-tight">{project.name}</h1>
                  <span className={cn('text-xs px-2 py-0.5 rounded-full border font-mono', STATUS_COLORS[project.status])}>
                    {project.status}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {project.niche} • Updated {formatRelativeTime(project.updated_at)}
                </p>
              </div>
              {project.niche_score && (
                <div className="nf-card px-4 py-2 text-center">
                  <div className="text-2xl font-bold text-nf-teal">{project.niche_score}</div>
                  <div className="text-xs font-mono text-muted-foreground">Niche Score</div>
                </div>
              )}
            </div>

            {/* Pipeline Progress */}
            <div className="nf-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold">Generation Pipeline</h2>
                <span className="text-xs font-mono text-muted-foreground">{project.pipeline_step || 0}/8 complete</span>
              </div>
              <div className="flex gap-1.5 overflow-x-auto">
                {PIPELINE_STEPS.map((step, i) => {
                  const mod = moduleMap[step.key]
                  const done = mod?.status === 'complete'
                  const failed = mod?.status === 'failed'
                  const running = mod?.status === 'running'
                  return (
                    <div key={step.key} className={cn(
                      'flex flex-col items-center gap-1.5 px-3 py-2.5 rounded-xl border flex-shrink-0 min-w-[72px] transition-all',
                      done ? 'bg-nf-teal/10 border-nf-teal/30' :
                      running ? 'bg-nf-purple/10 border-nf-purple/30' :
                      failed ? 'bg-red-400/10 border-red-400/20' :
                      'bg-nf-surface2 border-nf-border opacity-50'
                    )}>
                      <span className="text-lg">{done ? '✅' : failed ? '❌' : step.icon}</span>
                      <span className="text-xs text-center leading-tight font-medium">{step.label}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Module Outputs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Idea */}
              {moduleMap.idea?.output && (
                <ModuleCard title="💡 Business Idea" module={moduleMap.idea}>
                  <OutputRow label="Name" value={moduleMap.idea.output.businessName as string} />
                  <OutputRow label="Tagline" value={moduleMap.idea.output.tagline as string} />
                  <OutputRow label="Problem" value={moduleMap.idea.output.problemSolved as string} />
                  <OutputRow label="USP" value={moduleMap.idea.output.uniqueValue as string} />
                  <OutputRow label="Niche Score" value={`${moduleMap.idea.output.nicheScore}/100`} accent />
                  <TagRow label="Keywords" tags={moduleMap.idea.output.keywords as string[]} />
                </ModuleCard>
              )}

              {/* Market */}
              {moduleMap.market?.output && (
                <ModuleCard title="📊 Market Analysis" module={moduleMap.market}>
                  <OutputRow label="Market Size" value={moduleMap.market.output.marketSize as string} accent />
                  <OutputRow label="Target" value={moduleMap.market.output.targetAudience as string} />
                  <OutputRow label="Competition" value={moduleMap.market.output.competitionLevel as string} />
                  <OutputRow label="Demand Score" value={`${moduleMap.market.output.demandScore}/100`} />
                  <TagRow label="Opportunities" tags={(moduleMap.market.output.opportunities as string[])?.slice(0, 2)} color="teal" />
                </ModuleCard>
              )}

              {/* Brand */}
              {moduleMap.brand?.output && (
                <ModuleCard title="🎨 Brand Identity" module={moduleMap.brand}>
                  <OutputRow label="Brand Name" value={moduleMap.brand.output.brandName as string} />
                  <OutputRow label="Tagline" value={moduleMap.brand.output.tagline as string} />
                  <OutputRow label="Voice" value={moduleMap.brand.output.brandVoice as string} />
                  <OutputRow label="Mission" value={moduleMap.brand.output.missionStatement as string} />
                  <div className="flex items-center gap-2 mt-2">
                    <div className="w-5 h-5 rounded" style={{ background: moduleMap.brand.output.primaryColor as string }} />
                    <div className="w-5 h-5 rounded" style={{ background: moduleMap.brand.output.secondaryColor as string }} />
                    <span className="text-xs font-mono text-muted-foreground">{moduleMap.brand.output.primaryColor as string} / {moduleMap.brand.output.secondaryColor as string}</span>
                  </div>
                </ModuleCard>
              )}

              {/* Product */}
              {moduleMap.product?.output && (
                <ModuleCard title="🏗️ Product Spec" module={moduleMap.product}>
                  <OutputRow label="Model" value={moduleMap.product.output.monetizationModel as string} />
                  <OutputRow label="Pricing" value={moduleMap.product.output.pricingStrategy as string} />
                  <OutputRow label="USP" value={moduleMap.product.output.usp as string} />
                  <TagRow label="MVP Features" tags={(moduleMap.product.output.mvpFeatures as string[])?.slice(0, 3)} />
                  <TagRow label="Stack" tags={moduleMap.product.output.techStack as string[]} color="purple" />
                </ModuleCard>
              )}

              {/* Landing Page */}
              {moduleMap.landing?.output && (
                <ModuleCard title="📄 Landing Page" module={moduleMap.landing}>
                  <OutputRow label="Headline" value={moduleMap.landing.output.headline as string} accent />
                  <OutputRow label="Sub" value={moduleMap.landing.output.subheadline as string} />
                  <OutputRow label="CTA" value={moduleMap.landing.output.heroCTA as string} />
                  <OutputRow label="SEO Title" value={moduleMap.landing.output.seoTitle as string} />
                </ModuleCard>
              )}

              {/* Growth */}
              {moduleMap.growth?.output && (
                <ModuleCard title="🗺️ Growth Plan" module={moduleMap.growth}>
                  {(moduleMap.growth.output.monthlyMilestones as { month: number; goal: string }[])?.map((m, i) => (
                    <OutputRow key={i} label={`Month ${m.month}`} value={m.goal} />
                  ))}
                  <TagRow label="Top Channels" tags={(moduleMap.growth.output.channels as { name: string }[])?.slice(0, 3).map(c => c.name)} color="amber" />
                </ModuleCard>
              )}

              {/* Content */}
              {moduleMap.content?.output && (
                <ModuleCard title="📣 Content Package" module={moduleMap.content}>
                  <OutputRow label="Email Subject" value={moduleMap.content.output.emailSubject as string} />
                  <TagRow label="Blog Posts" tags={(moduleMap.content.output.blogPosts as { title: string }[])?.map(b => b.title)} />
                  <TagRow label="Ad Copy" tags={(moduleMap.content.output.adCopy as string[])?.slice(0, 2)} color="pink" />
                </ModuleCard>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

function ModuleCard({ title, module, children }: {
  title: string
  module: { status: string; tokens_used: number; updated_at: string }
  children: React.ReactNode
}) {
  return (
    <div className="nf-card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-nf-border">
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-xs font-mono text-muted-foreground">{module.tokens_used} tokens</span>
      </div>
      <div className="p-4 space-y-2.5">{children}</div>
    </div>
  )
}

function OutputRow({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  if (!value) return null
  return (
    <div className="flex gap-2 items-start">
      <span className="text-xs font-mono text-muted-foreground/70 w-24 flex-shrink-0 pt-0.5">{label}</span>
      <span className={cn('text-xs flex-1 leading-relaxed', accent ? 'text-nf-teal font-semibold' : 'text-foreground')}>{value}</span>
    </div>
  )
}

function TagRow({ label, tags, color }: { label: string; tags?: string[]; color?: string }) {
  if (!tags?.length) return null
  const colorMap: Record<string, string> = {
    teal: 'text-nf-teal bg-nf-teal/10 border-nf-teal/20',
    purple: 'text-nf-purple bg-nf-purple/10 border-nf-purple/20',
    amber: 'text-nf-amber bg-nf-amber/10 border-nf-amber/20',
    pink: 'text-nf-pink bg-nf-pink/10 border-nf-pink/20',
  }
  const cls = colorMap[color || ''] || 'text-muted-foreground bg-nf-surface3 border-nf-border'
  return (
    <div className="flex gap-2 items-start">
      <span className="text-xs font-mono text-muted-foreground/70 w-24 flex-shrink-0 pt-1">{label}</span>
      <div className="flex flex-wrap gap-1">
        {tags.map((t, i) => (
          <span key={i} className={cn('text-xs px-2 py-0.5 rounded-full border font-mono', cls)}>{t}</span>
        ))}
      </div>
    </div>
  )
}
