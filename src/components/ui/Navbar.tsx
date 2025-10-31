"use client";
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useLive } from '@/components/state/LiveContext'

function LiveBadge({ isLive }: { isLive: boolean }) {
  return (
    <span className="badge">
      <span
        className={`inline-block h-2.5 w-2.5 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`}
      />
      {isLive ? 'Live' : 'Paused'}
    </span>
  )
}

export function Navbar() {
  const { isLive, setLive } = useLive()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const label = useMemo(() => (isLive ? 'Pause' : 'Go Live'), [isLive])

  return (
    <header className="sticky top-0 z-30 border-b border-muted/40 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="container mx-auto max-w-5xl px-4 py-4 flex items-center gap-4">
        <Link href="/" className="text-lg font-semibold text-text hover:text-primary transition-colors">
          PhotoPost
        </Link>
        <nav className="ml-4 flex items-center gap-3 text-subtext">
          <Link href="/" className="hover:text-text">Home</Link>
          <Link href="/admin" className="hover:text-text">Admin</Link>
          <Link href="/designer" className="hover:text-text">Designer</Link>
          <Link href="/video-uploader" className="hover:text-text">Video Uploader</Link>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          {mounted && <LiveBadge isLive={isLive} />}
          <button className={`btn ${isLive ? 'btn-muted' : 'btn-primary'}`} onClick={() => setLive(!isLive)}>
            {label}
          </button>
        </div>
      </div>
    </header>
  )
}


