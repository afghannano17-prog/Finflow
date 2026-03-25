import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/layout/Sidebar'
import Topbar from '@/components/layout/Topbar'
import { formatRelativeTime, STATUS_COLORS, PIPELINE_STEPS } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { Wand2, ChevronRight } from 'lucide-react'

export const revalidate = 0

export default async function ProjectsPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  const { data: projects } = await supabase
    .from('projects')
    .select('*, project_modules(*)')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })

  return (
    <div className="flex h-screen bg-nf-bg overflow-hidden">
      <Sidebar profile={profile} />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Topbar user={user} profile={profile} />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Projects</h1>
                <p className="text-sm text-muted-foreground">{projects?.length || 0} businesses generated</p>
              </div>
              <Link href="/generator" className="nf-btn-primary flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm">
                <Wand2 size={14} /> New Business
              </Link>
            </div>

            {!projects?.length ? (
              <div className="nf-card p-16 text-center">
                <div className="text-5xl mb-4">🚀</div>
                <h2 className="text-lg font-bold mb-2">No projects yet</h2>
                <p className="text-muted-foreground text-sm mb-6">Generate your first AI-powered business idea to get started.</p>
                <Link href="/generator" className="nf-btn-primary px-6 py-2.5 rounded-xl text-sm inline-flex items-center gap-2">
                  <Wand2 size={14} /> Generate First Business
                </Link>
              </div>
            ) : (
              <div className="grid gap-3">
                {projects.map(p => {
                  const step = p.pipeline_step || 0
                  const pct = Math.round((step / 8) * 100)
                  const modules = p.project_modules || []
                  const completedModules = modules.filter((m: { status: string }) => m.status === 'complete').length
                  return (
                    <Link
                      key={p.id}
                      href={`/projects/${p.id}`}
                      className="nf-card-hover p-5 flex items-center gap-4"
                    >
                      <div className="w-11 h-11 rounded-xl bg-nf-surface2 border border-nf-border flex items-center justify-center text-xl flex-shrink-0">
                        {PIPELINE_STEPS[Math.max(0, step - 1)]?.icon || '💡'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-semibold truncate">{p.name}</span>
                          <span className={cn('text-xs px-2 py-0.5 rounded-full border font-mono flex-shrink-0', STATUS_COLORS[p.status])}>
                            {p.status}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground mb-2 font-mono">
                          {p.niche} • {completedModules}/7 modules • {formatRelativeTime(p.updated_at)}
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1 bg-nf-surface3 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-nf-purple to-nf-pink transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs font-mono text-muted-foreground">{pct}%</span>
                        </div>
                      </div>
                      <ChevronRight size={16} className="text-muted-foreground flex-shrink-0" />
                    </Link>
                  )
                })}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
