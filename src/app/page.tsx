"use client";
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLive } from '@/components/state/LiveContext'
import Image from 'next/image'

const POST_INTERVAL_MS = 5 * 60 * 1000 // 5 minutes

type LogItem = { ts: number; message: string; id?: string; error?: string }

function generateDummyContent(topic: string) {
  const captions = [
    `WHAT A ${topic.toUpperCase()}`,
    `${topic} vibes ✨`,
    `Daily dose of ${topic}!`,
    `${topic} drop incoming 🚀`,
  ]
  const images = [
    'https://picsum.photos/seed/darkcat/1200/800',
    'https://images.unsplash.com/photo-1518791841217-8f162f1e1131',
    'https://picsum.photos/seed/nebula/1200/800',
  ]
  const caption = captions[Math.floor(Math.random() * captions.length)]
  const imageUrl = images[Math.floor(Math.random() * images.length)]
  return { caption, imageUrl }
}

export default function HomePage() {
  const { isLive, topic } = useLive()
  const [lastPostAt, setLastPostAt] = useState<number | null>(null)
  const [logs, setLogs] = useState<LogItem[]>([])
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const nextRunIn = useMemo(() => {
    if (!isLive || !lastPostAt) return null
    const elapsed = Date.now() - lastPostAt
    return Math.max(0, POST_INTERVAL_MS - elapsed)
  }, [isLive, lastPostAt])

  async function postOnce() {
    const { caption, imageUrl } = generateDummyContent(topic)
    try {
      const res = await fetch('/api/post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl, message: caption })
      })
      const data = await res.json()
      const entry: LogItem = {
        ts: Date.now(),
        message: caption,
        id: data?.id,
        error: res.ok ? undefined : (data?.error || 'Unknown error')
      }
      setLogs(prev => [entry, ...prev].slice(0, 20))
      if (res.ok) setLastPostAt(Date.now())
    } catch (e: any) {
      setLogs(prev => [{ ts: Date.now(), message: caption, error: e?.message ?? 'Network error' }, ...prev].slice(0, 20))
    }
  }

  useEffect(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (!isLive) return

    // Fire immediately, then every interval
    postOnce()
    timerRef.current = setInterval(postOnce, POST_INTERVAL_MS)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLive, topic])

  return (
    <div className="grid gap-6">
      <section className="card p-6">
        <div className="flex items-start gap-6">
          <div className="relative w-40 h-28 hidden sm:block">
            <Image src="/banner-dark.png" alt="banner" fill className="object-cover rounded-md opacity-80" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-semibold">Automated Facebook Poster</h1>
            <p className="text-subtext mt-2">Posts a photo and caption every 5 minutes when Live.</p>
            <div className="mt-4 flex gap-3 text-sm">
              <span className="badge">Interval: 5 minutes</span>
              <span className="badge">Topic: {topic}</span>
              {nextRunIn !== null && <span className="badge">Next in: {Math.ceil(nextRunIn / 1000)}s</span>}
            </div>
          </div>
        </div>
      </section>

      <section className="card p-6">
        <h2 className="text-lg font-semibold mb-4">Recent activity</h2>
        <ul className="space-y-3">
          {logs.length === 0 && <li className="text-subtext">No posts yet.</li>}
          {logs.map((l, i) => (
            <li key={i} className="flex items-start justify-between gap-4 border border-muted/40 rounded-lg p-3">
              <div>
                <div className="text-sm text-subtext">{new Date(l.ts).toLocaleTimeString()}</div>
                <div className="mt-1">{l.message}</div>
              </div>
              <div className="text-sm">
                {l.error ? (
                  <span className="badge text-red-300">Error: {l.error}</span>
                ) : (
                  <span className="badge text-green-300">Posted {l.id ? `(${l.id})` : ''}</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}


