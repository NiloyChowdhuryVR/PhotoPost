import type { Metadata } from 'next'
import './globals.css'
import { LiveProvider } from '@/components/state/LiveContext'
import { Navbar } from '@/components/ui/Navbar'

import { startAutoPoster } from '@/lib/auto-poster';

// Start auto-poster only on server-side
if (typeof window === 'undefined') {
  startAutoPoster();
}


export const metadata: Metadata = {
  title: 'PhotoPost - Auto Facebook Poster',
  description: 'Post generated photos and captions to Facebook on a schedule',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LiveProvider>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1 container mx-auto px-4 py-8 max-w-5xl">
              {children}
            </main>
            <footer className="border-t border-muted/40 text-subtext text-sm p-6 text-center">
              PhotoPost • Demo • Built with Next.js + Tailwind
            </footer>
          </div>
        </LiveProvider>
      </body>
    </html>
  )
}


