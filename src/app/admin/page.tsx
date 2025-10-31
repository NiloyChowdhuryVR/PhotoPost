"use client";
import { useLive } from '@/components/state/LiveContext'
import { useState } from 'react'

export default function AdminPage() {
  const { topic, setTopic, isLive } = useLive()
  const [draft, setDraft] = useState(topic)

  return (
    <div className="grid gap-6">
      <section className="card p-6">
        <h1 className="text-2xl font-semibold">Admin</h1>
        <p className="text-subtext mt-2">Configure the topic for future AI captions and images.</p>

        <div className="mt-6 grid gap-4 max-w-xl">
          <label className="grid gap-2">
            <span className="text-sm text-subtext">Topic</span>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="e.g. cats, travel, tech"
              className="bg-muted/60 border border-muted/40 rounded-lg px-3 py-2 outline-none focus:border-primary/60"
            />
          </label>

          <div className="flex gap-3">
            <button className="btn btn-primary" onClick={() => setTopic(draft.trim() || 'general')}>Save</button>
            <button className="btn btn-muted" onClick={() => setDraft(topic)}>Reset</button>
          </div>
          <div className="text-sm text-subtext">Current: <span className="text-text">{topic}</span></div>
          <div className="text-sm text-subtext">Status: <span className="text-text">{isLive ? 'Live' : 'Paused'}</span></div>
        </div>
      </section>

      <section className="card p-6">
        <h2 className="text-lg font-semibold mb-2">Facebook Integration</h2>
        <p className="text-subtext text-sm">Set environment variables in <code>.env.local</code> for secure posting.</p>
        <ul className="mt-3 text-sm text-subtext list-disc pl-5 space-y-1">
          <li><code>FACEBOOK_PAGE_ACCESS_TOKEN</code></li>
          <li><code>FACEBOOK_PAGE_ID</code></li>
        </ul>
      </section>
    </div>
  )
}


