import type { Metadata } from 'next'
import { Syne, DM_Mono } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import '@/styles/globals.css'

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-syne',
  weight: ['400', '500', '600', '700', '800'],
})

const dmMono = DM_Mono({
  subsets: ['latin'],
  variable: '--font-dm-mono',
  weight: ['300', '400', '500'],
})

export const metadata: Metadata = {
  title: { default: 'NicheFlow — AI Startup Generator', template: '%s | NicheFlow' },
  description: 'Generate, build, and launch niche digital businesses with AI. From idea to live product in minutes.',
  keywords: ['AI startup', 'niche business', 'SaaS generator', 'business automation'],
  openGraph: {
    title: 'NicheFlow — AI Startup Generator',
    description: 'Generate complete digital businesses with AI',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${syne.variable} ${dmMono.variable} font-sans antialiased bg-nf-bg`}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a1a24',
              color: '#f0f0f8',
              border: '1px solid #2a2a38',
              fontFamily: 'var(--font-syne)',
              fontSize: '13px',
            },
            success: { iconTheme: { primary: '#00d4a8', secondary: '#0a0a0f' } },
            error: { iconTheme: { primary: '#ff6b9d', secondary: '#0a0a0f' } },
          }}
        />
      </body>
    </html>
  )
}
