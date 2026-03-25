export type Plan = 'free' | 'pro' | 'premium'
export type ProjectStatus = 'draft' | 'validating' | 'building' | 'branding' | 'launching' | 'live' | 'paused' | 'archived'
export type ModuleType = 'idea' | 'market' | 'product' | 'brand' | 'landing' | 'content' | 'growth' | 'deploy'
export type ModuleStatus = 'pending' | 'running' | 'complete' | 'failed'

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          plan: Plan
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_status: string | null
          generations_used: number
          generations_limit: number
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database['public']['Tables']['profiles']['Row']> & { id: string; email: string }
        Update: Partial<Database['public']['Tables']['profiles']['Row']>
      }
      projects: {
        Row: {
          id: string
          user_id: string
          name: string
          slug: string
          description: string | null
          niche: string | null
          status: ProjectStatus
          pipeline_step: number
          niche_score: number | null
          market_size: string | null
          competition_level: string | null
          target_audience: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['projects']['Row'], 'id' | 'created_at' | 'updated_at'> & { id?: string }
        Update: Partial<Database['public']['Tables']['projects']['Row']>
      }
      project_modules: {
        Row: {
          id: string
          project_id: string
          module_type: ModuleType
          status: ModuleStatus
          output: Record<string, unknown>
          tokens_used: number
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['project_modules']['Row'], 'id' | 'created_at' | 'updated_at'> & { id?: string }
        Update: Partial<Database['public']['Tables']['project_modules']['Row']>
      }
      activity_feed: {
        Row: {
          id: string
          user_id: string
          project_id: string | null
          type: string
          message: string
          metadata: Record<string, unknown>
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['activity_feed']['Row'], 'id' | 'created_at'> & { id?: string }
        Update: Partial<Database['public']['Tables']['activity_feed']['Row']>
      }
      usage_events: {
        Row: {
          id: string
          user_id: string
          event_type: string
          module_type: string | null
          project_id: string | null
          tokens_used: number
          metadata: Record<string, unknown>
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['usage_events']['Row'], 'id' | 'created_at'> & { id?: string }
        Update: Partial<Database['public']['Tables']['usage_events']['Row']>
      }
      stripe_events: {
        Row: { id: string; type: string; data: Record<string, unknown>; processed_at: string }
        Insert: Database['public']['Tables']['stripe_events']['Row']
        Update: Partial<Database['public']['Tables']['stripe_events']['Row']>
      }
    }
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Project = Database['public']['Tables']['projects']['Row']
export type ProjectModule = Database['public']['Tables']['project_modules']['Row']
export type ActivityItem = Database['public']['Tables']['activity_feed']['Row']

export interface GeneratorState {
  step: number
  projectId: string | null
  niche: string
  name: string
  description: string
  ideaOutput: Record<string, unknown> | null
  marketOutput: Record<string, unknown> | null
  productOutput: Record<string, unknown> | null
  brandOutput: Record<string, unknown> | null
  landingOutput: Record<string, unknown> | null
  contentOutput: Record<string, unknown> | null
  growthOutput: Record<string, unknown> | null
}

export const PLAN_LIMITS: Record<Plan, { generations: number; label: string; price: string; features: string[] }> = {
  free: {
    generations: 7,
    label: 'Free',
    price: '$0',
    features: ['7 AI generations/month', '1 active project', 'Basic idea + market modules', 'Community support'],
  },
  pro: {
    generations: 50,
    label: 'Pro',
    price: '$29/mo',
    features: ['50 AI generations/month', '10 active projects', 'All AI modules', 'Landing page generator', 'Priority support'],
  },
  premium: {
    generations: 200,
    label: 'Premium',
    price: '$79/mo',
    features: ['200 AI generations/month', 'Unlimited projects', 'All AI modules', 'Growth planner', 'Deploy automation', 'White-label exports', 'Dedicated support'],
  },
}
