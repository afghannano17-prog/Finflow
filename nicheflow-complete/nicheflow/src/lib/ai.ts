// NVIDIA NIM — Free tier, OpenAI-compatible API
// Model: meta/llama-3.3-70b-instruct
// Get free API key at: https://build.nvidia.com (1000 free credits on signup)

const NVIDIA_BASE_URL = 'https://integrate.api.nvidia.com/v1'
const NVIDIA_MODEL = 'meta/llama-3.3-70b-instruct'

async function callNvidia(systemPrompt: string, userPrompt: string): Promise<{ content: string; tokens: number }> {
  const apiKey = process.env.NVIDIA_API_KEY
  if (!apiKey) throw new Error('NVIDIA_API_KEY not set. Get free key at https://build.nvidia.com')

  const res = await fetch(`${NVIDIA_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: NVIDIA_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 2048,
      top_p: 0.9,
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`NVIDIA API error ${res.status}: ${err}`)
  }

  const data = await res.json()
  const content = data.choices?.[0]?.message?.content || ''
  const tokens = (data.usage?.prompt_tokens || 0) + (data.usage?.completion_tokens || 0)
  return { content, tokens }
}

function parseJSON<T>(raw: string): T {
  const clean = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim()
  const start = clean.search(/[\[{]/)
  const end = Math.max(clean.lastIndexOf('}'), clean.lastIndexOf(']'))
  if (start === -1 || end === -1) throw new Error('No JSON found in AI response')
  return JSON.parse(clean.slice(start, end + 1))
}

export interface IdeaOutput {
  businessName: string; tagline: string; description: string
  problemSolved: string; uniqueValue: string; nicheScore: number; keywords: string[]
}
export interface MarketOutput {
  marketSize: string; targetAudience: string; competitionLevel: 'low' | 'medium' | 'high'
  competitors: string[]; opportunities: string[]; threats: string[]
  nicheScore: number; demandScore: number
}
export interface ProductOutput {
  mvpFeatures: string[]; techStack: string[]; monetizationModel: string
  roadmap: { phase: string; features: string[] }[]; usp: string; pricingStrategy: string
}
export interface BrandOutput {
  brandName: string; tagline: string; logoDescription: string
  primaryColor: string; secondaryColor: string; fontStyle: string
  brandVoice: string; brandValues: string[]; missionStatement: string
}
export interface LandingOutput {
  headline: string; subheadline: string; heroCTA: string
  features: { title: string; description: string; icon: string }[]
  socialProof: string; finalCTA: string; seoTitle: string; seoDescription: string
}
export interface ContentOutput {
  blogPosts: { title: string; outline: string[] }[]
  socialPosts: { platform: string; content: string }[]
  emailSubject: string; emailBody: string; adCopy: string[]
}
export interface GrowthOutput {
  channels: { name: string; priority: 'high' | 'medium' | 'low'; tactic: string }[]
  launchPlan: string[]; retentionStrategies: string[]
  kpis: { metric: string; target: string }[]
  monthlyMilestones: { month: number; goal: string }[]
}

export async function generateIdea(niche: string): Promise<{ output: IdeaOutput; tokens: number }> {
  const { content, tokens } = await callNvidia(
    'You are an expert startup idea generator. Respond with ONLY valid JSON, no other text.',
    `Generate a SaaS business idea for niche: "${niche}"\n\nJSON only:\n{"businessName":"","tagline":"","description":"","problemSolved":"","uniqueValue":"","nicheScore":85,"keywords":["","",""]}`
  )
  return { output: parseJSON<IdeaOutput>(content), tokens }
}

export async function analyzeMarket(niche: string, idea: IdeaOutput): Promise<{ output: MarketOutput; tokens: number }> {
  const { content, tokens } = await callNvidia(
    'You are a market analyst. Respond with ONLY valid JSON.',
    `Market analysis for "${idea.businessName}" in "${niche}"\n\nJSON only:\n{"marketSize":"$XB","targetAudience":"","competitionLevel":"medium","competitors":["","",""],"opportunities":["","",""],"threats":["","",""],"nicheScore":78,"demandScore":82}`
  )
  return { output: parseJSON<MarketOutput>(content), tokens }
}

export async function buildProduct(niche: string, idea: IdeaOutput, market: MarketOutput): Promise<{ output: ProductOutput; tokens: number }> {
  const { content, tokens } = await callNvidia(
    'You are a product architect. Respond with ONLY valid JSON.',
    `MVP design for "${idea.businessName}" targeting "${market.targetAudience}"\n\nJSON only:\n{"mvpFeatures":["","","","",""],"techStack":["","","",""],"monetizationModel":"","roadmap":[{"phase":"Phase 1 MVP","features":["","",""]},{"phase":"Phase 2 Growth","features":["","",""]}],"usp":"","pricingStrategy":""}`
  )
  return { output: parseJSON<ProductOutput>(content), tokens }
}

export async function generateBrand(idea: IdeaOutput, market: MarketOutput): Promise<{ output: BrandOutput; tokens: number }> {
  const { content, tokens } = await callNvidia(
    'You are a brand strategist. Respond with ONLY valid JSON.',
    `Brand identity for "${idea.businessName}" targeting "${market.targetAudience}"\n\nJSON only:\n{"brandName":"","tagline":"","logoDescription":"","primaryColor":"#7C3AED","secondaryColor":"#06B6D4","fontStyle":"","brandVoice":"","brandValues":["","",""],"missionStatement":""}`
  )
  return { output: parseJSON<BrandOutput>(content), tokens }
}

export async function generateLanding(idea: IdeaOutput, brand: BrandOutput, market: MarketOutput): Promise<{ output: LandingOutput; tokens: number }> {
  const { content, tokens } = await callNvidia(
    'You are a conversion copywriter. Respond with ONLY valid JSON.',
    `Landing page copy for "${brand.brandName}" targeting "${market.targetAudience}"\n\nJSON only:\n{"headline":"","subheadline":"","heroCTA":"Get Started Free","features":[{"title":"","description":"","icon":"⚡"},{"title":"","description":"","icon":"🎯"},{"title":"","description":"","icon":"🚀"}],"socialProof":"","finalCTA":"","seoTitle":"","seoDescription":""}`
  )
  return { output: parseJSON<LandingOutput>(content), tokens }
}

export async function generateContent(idea: IdeaOutput, brand: BrandOutput, market: MarketOutput): Promise<{ output: ContentOutput; tokens: number }> {
  const { content, tokens } = await callNvidia(
    'You are a content marketing expert. Respond with ONLY valid JSON.',
    `Launch content for "${brand.brandName}" targeting "${market.targetAudience}"\n\nJSON only:\n{"blogPosts":[{"title":"","outline":["","","",""]},{"title":"","outline":["","","",""]}],"socialPosts":[{"platform":"Twitter/X","content":""},{"platform":"LinkedIn","content":""},{"platform":"Instagram","content":""}],"emailSubject":"","emailBody":"","adCopy":["","",""]}`
  )
  return { output: parseJSON<ContentOutput>(content), tokens }
}

export async function generateGrowthPlan(idea: IdeaOutput, market: MarketOutput, product: ProductOutput): Promise<{ output: GrowthOutput; tokens: number }> {
  const { content, tokens } = await callNvidia(
    'You are a growth strategist. Respond with ONLY valid JSON.',
    `90-day growth plan for "${idea.businessName}" — ${product.monetizationModel}\n\nJSON only:\n{"channels":[{"name":"","priority":"high","tactic":""},{"name":"","priority":"high","tactic":""},{"name":"","priority":"medium","tactic":""}],"launchPlan":["","","","",""],"retentionStrategies":["","","",""],"kpis":[{"metric":"","target":""},{"metric":"","target":""},{"metric":"","target":""}],"monthlyMilestones":[{"month":1,"goal":""},{"month":2,"goal":""},{"month":3,"goal":""}]}`
  )
  return { output: parseJSON<GrowthOutput>(content), tokens }
}
