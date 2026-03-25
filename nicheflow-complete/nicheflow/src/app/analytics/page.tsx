import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/layout/Sidebar'
import Topbar from '@/components/layout/Topbar'

export const revalidate = 0

export default async function AnalyticsPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()

  const [{ data: projects }, { data: usage }, { data: activity }] = await Promise.all([
    supabase.from('projects').select('status, pipeline_step, created_at, niche_score').eq('user_id', user.id),
    supabase.from('usage_events').select('module_type, tokens_used, created_at').eq('user_id', user.id).order('created_at', { ascending: false }),
    supabase.from('activity_feed').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(20),
  ])

  const totalTokens = usage?.reduce((s, e) => s + (e.tokens_used || 0), 0) || 0
  const avgNicheScore = projects?.length
    ? Math.round(projects.filter(p => p.niche_score).reduce((s, p) => s + (p.niche_score || 0), 0) / projects.filter(p => p.niche_score).length)
    : 0

  const moduleUsage = usage?.reduce((acc, e) => {
    if (e.module_type) acc[e.module_type] = (acc[e.module_type] || 0) + 1
    return acc
  }, {} as Record<string, number>) || {}

  const statusCounts = projects?.reduce((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1
    return acc
  }, {} as Record<string, number>) || {}

  return (
    <div className="flex h-screen bg-nf-bg overflow-hidden">
      <Sidebar profile={profile} />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Topbar user={user} profile={profile} />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
            <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Projects', value: projects?.length || 0, color: 'nf-purple' },
                { label: 'Generations Used', value: profile?.generations_used || 0, color: 'nf-pink' },
                { label: 'Avg Niche Score', value: avgNicheScore ? `${avgNicheScore}/100` : 'N/A', color: 'nf-teal' },
                { label: 'Total Tokens', value: totalTokens.toLocaleString(), color: 'nf-amber' },
              ].map((s, i) => (
                <div key={i} className="nf-card p-5 relative overflow-hidden">
                  <div className={`absolute top-0 left-0 right-0 h-0.5 bg-${s.color}`} />
                  <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">{s.label}</div>
                  <div className="text-3xl font-bold tracking-tight">{s.value}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Module Usage */}
              <div className="nf-card overflow-hidden">
                <div className="px-5 py-4 border-b border-nf-border">
                  <h2 className="text-sm font-semibold">Module Usage</h2>
                </div>
                <div className="p-5 space-y-3">
                  {Object.entries(moduleUsage).length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">No module runs yet</p>
                  ) : Object.entries(moduleUsage).sort((a, b) => b[1] - a[1]).map(([mod, count]) => {
                    const max = Math.max(...Object.values(moduleUsage))
                    return (
                      <div key={mod} className="flex items-center gap-3">
                        <span className="text-xs font-mono text-muted-foreground w-20 capitalize">{mod}</span>
                        <div className="flex-1 h-2 bg-nf-surface3 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-nf-purple to-nf-pink rounded-full"
                            style={{ width: `${(count / max) * 100}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono text-muted-foreground w-6 text-right">{count}x</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Project Status Breakdown */}
              <div className="nf-card overflow-hidden">
                <div className="px-5 py-4 border-b border-nf-border">
                  <h2 className="text-sm font-semibold">Project Status</h2>
                </div>
                <div className="p-5 space-y-3">
                  {Object.entries(statusCounts).length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">No projects yet</p>
                  ) : Object.entries(statusCounts).map(([status, count]) => (
                    <div key={status} className="flex items-center justify-between">
                      <span className="text-xs font-mono capitalize text-muted-foreground">{status}</span>
                      <span className="text-sm font-semibold">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Activity Timeline */}
            <div className="nf-card overflow-hidden">
              <div className="px-5 py-4 border-b border-nf-border">
                <h2 className="text-sm font-semibold">Activity Timeline</h2>
              </div>
              <div className="divide-y divide-nf-border">
                {!activity?.length ? (
                  <div className="p-6 text-center text-sm text-muted-foreground">No activity yet</div>
                ) : activity.map(a => (
                  <div key={a.id} className="px-5 py-3 flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-nf-purple mt-1.5 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm">{a.message}</p>
                      <p className="text-xs font-mono text-muted-foreground mt-0.5">
                        {new Date(a.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
