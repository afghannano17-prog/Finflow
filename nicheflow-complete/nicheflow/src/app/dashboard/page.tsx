import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { formatRelativeTime, STATUS_COLORS, PIPELINE_STEPS } from '@/lib/utils'
import { Wand2, TrendingUp, CheckCircle, Rocket } from 'lucide-react'
import { cn } from '@/lib/utils'

export const revalidate = 0

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: profile }, { data: projects }, { data: activity }, { data: usage }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user!.id).single(),
    supabase.from('projects').select('*, project_modules(*)').eq('user_id', user!.id).order('updated_at', { ascending: false }).limit(5),
    supabase.from('activity_feed').select('*').eq('user_id', user!.id).order('created_at', { ascending: false }).limit(8),
    supabase.from('usage_events').select('tokens_used').eq('user_id', user!.id),
  ])

  const totalTokens = usage?.reduce((s, e) => s + (e.tokens_used || 0), 0) || 0
  const liveProjects = projects?.filter(p => p.status === 'live').length || 0
  const validatedIdeas = projects?.filter(p => (p.pipeline_step || 0) >= 2).length || 0

  const stats = [
    { label: 'Active Projects', value: projects?.length || 0, sub: `${liveProjects} live`, color: 'nf-purple' },
    { label: 'AI Generations', value: profile?.generations_used || 0, sub: `${profile?.generations_limit || 7} total limit`, color: 'nf-pink' },
    { label: 'Ideas Validated', value: validatedIdeas, sub: 'market analyzed', color: 'nf-teal' },
    { label: 'Tokens Used', value: totalTokens.toLocaleString(), sub: 'this month', color: 'nf-amber' },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Welcome back, {profile?.full_name?.split(' ')[0] || 'founder'} 👋
          </p>
        </div>
        <Link href="/generator" className="nf-btn-primary flex items-center gap-2 px-4 py-2 rounded-xl text-sm">
          <Wand2 size={15} />
          Generate Business
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={i} className="nf-card p-5 relative overflow-hidden">
            <div className={`absolute top-0 left-0 right-0 h-0.5 bg-${s.color}`} />
            <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">{s.label}</div>
            <div className="text-3xl font-bold tracking-tight mb-1">{s.value}</div>
            <div className={`text-xs font-mono text-${s.color}`}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Projects */}
        <div className="lg:col-span-2 nf-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-nf-border">
            <h2 className="text-sm font-semibold">Recent Projects</h2>
            <Link href="/projects" className="text-xs font-mono text-nf-purple hover:underline">View all →</Link>
          </div>
          {!projects?.length ? (
            <div className="p-8 text-center">
              <div className="text-3xl mb-3">🚀</div>
              <p className="text-sm text-muted-foreground mb-4">No projects yet. Generate your first business idea.</p>
              <Link href="/generator" className="nf-btn-primary text-xs px-4 py-2 rounded-lg inline-flex items-center gap-1">
                <Wand2 size={12} /> Start generating
              </Link>
            </div>
          ) : (
            <div>
              {projects.map(p => (
                <Link key={p.id} href={`/projects/${p.id}`} className="flex items-center gap-3 px-5 py-3.5 border-b border-nf-border last:border-0 hover:bg-nf-surface2 transition-colors">
                  <div className="w-9 h-9 rounded-lg bg-nf-surface2 border border-nf-border flex items-center justify-center text-base flex-shrink-0">
                    {PIPELINE_STEPS[(p.pipeline_step || 1) - 1]?.icon || '💡'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate">{p.name}</div>
                    <div className="text-xs font-mono text-muted-foreground">
                      Step {p.pipeline_step || 0}/8 • {formatRelativeTime(p.updated_at)}
                    </div>
                  </div>
                  <span className={cn('text-xs px-2 py-0.5 rounded-full border font-mono', STATUS_COLORS[p.status])}>
                    {p.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Activity Feed */}
        <div className="nf-card overflow-hidden">
          <div className="px-5 py-4 border-b border-nf-border">
            <h2 className="text-sm font-semibold">Activity</h2>
          </div>
          {!activity?.length ? (
            <div className="p-6 text-center text-xs text-muted-foreground">No activity yet</div>
          ) : (
            <div className="divide-y divide-nf-border">
              {activity.map(a => (
                <div key={a.id} className="px-5 py-3 flex gap-3 items-start">
                  <div className="w-1.5 h-1.5 rounded-full bg-nf-purple mt-1.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground leading-relaxed">{a.message}</p>
                    <p className="text-xs font-mono text-nf-border2 mt-0.5">{formatRelativeTime(a.created_at)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Pipeline steps reference */}
      <div className="nf-card p-5">
        <h2 className="text-sm font-semibold mb-4">Generation Pipeline</h2>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {PIPELINE_STEPS.map((s, i) => (
            <div key={s.key} className="flex items-center gap-2 flex-shrink-0">
              <div className="flex flex-col items-center gap-1.5 min-w-[70px]">
                <div className="w-10 h-10 rounded-xl bg-nf-surface2 border border-nf-border flex items-center justify-center text-lg">
                  {s.icon}
                </div>
                <span className="text-xs text-muted-foreground text-center leading-tight">{s.label}</span>
              </div>
              {i < PIPELINE_STEPS.length - 1 && <div className="text-nf-border text-lg flex-shrink-0">›</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
