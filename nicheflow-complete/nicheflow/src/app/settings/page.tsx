import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/layout/Sidebar'
import Topbar from '@/components/layout/Topbar'
import Link from 'next/link'
import { CreditCard, User, Bell, Shield } from 'lucide-react'

export default async function SettingsPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()

  return (
    <div className="flex h-screen bg-nf-bg overflow-hidden">
      <Sidebar profile={profile} />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Topbar user={user} profile={profile} />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
            <h1 className="text-2xl font-bold tracking-tight">Settings</h1>

            <div className="nf-card overflow-hidden">
              <div className="px-5 py-4 border-b border-nf-border">
                <h2 className="text-sm font-semibold">Account</h2>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Email</label>
                  <p className="text-sm mt-1">{user.email}</p>
                </div>
                <div>
                  <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Name</label>
                  <p className="text-sm mt-1">{profile?.full_name || 'Not set'}</p>
                </div>
                <div>
                  <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Plan</label>
                  <p className="text-sm mt-1 capitalize text-nf-purple font-semibold">{profile?.plan || 'free'}</p>
                </div>
                <div>
                  <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Member Since</label>
                  <p className="text-sm mt-1">{new Date(profile?.created_at || user.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            </div>

            <div className="nf-card overflow-hidden">
              <div className="px-5 py-4 border-b border-nf-border">
                <h2 className="text-sm font-semibold">Quick Links</h2>
              </div>
              <div className="divide-y divide-nf-border">
                {[
                  { href: '/settings/billing', icon: CreditCard, label: 'Billing & Plans', desc: 'Manage subscription and payments' },
                ].map(({ href, icon: Icon, label, desc }) => (
                  <Link key={href} href={href} className="flex items-center gap-3 px-5 py-3.5 hover:bg-nf-surface2 transition-colors">
                    <Icon size={16} className="text-muted-foreground" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">{label}</div>
                      <div className="text-xs text-muted-foreground">{desc}</div>
                    </div>
                    <span className="text-muted-foreground text-sm">→</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
