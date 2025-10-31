"use client";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

type LiveContextValue = {
  isLive: boolean
  setLive: (v: boolean) => void
  topic: string
  setTopic: (t: string) => void
}

const LiveContext = createContext<LiveContextValue | undefined>(undefined)

const LIVE_KEY = 'photopost:isLive'
const TOPIC_KEY = 'photopost:topic'

export function LiveProvider({ children }: { children: React.ReactNode }) {
  const [isLive, setIsLive] = useState(false)
  const [topic, setTopic] = useState('cats')

  useEffect(() => {
    try {
      const savedLive = localStorage.getItem(LIVE_KEY)
      const savedTopic = localStorage.getItem(TOPIC_KEY)
      if (savedLive !== null) setIsLive(savedLive === 'true')
      if (savedTopic) setTopic(savedTopic)
    } catch {}
  }, [])

  useEffect(() => {
    try { localStorage.setItem(LIVE_KEY, String(isLive)) } catch {}
  }, [isLive])

  useEffect(() => {
    try { localStorage.setItem(TOPIC_KEY, topic) } catch {}
  }, [topic])

  const setLive = useCallback((v: boolean) => setIsLive(v), [])
  const value = useMemo(() => ({ isLive, setLive, topic, setTopic }), [isLive, topic])

  return <LiveContext.Provider value={value}>{children}</LiveContext.Provider>
}

export function useLive() {
  const ctx = useContext(LiveContext)
  if (!ctx) throw new Error('useLive must be used within LiveProvider')
  return ctx
}


