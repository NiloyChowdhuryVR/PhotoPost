// app/page.tsx
'use client'

import { motion } from 'framer-motion'
import { Bell, CheckCircle } from 'lucide-react'

export default function SmartScheduler() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-orange-600 via-purple-900 to-purple-950">
      {/* Dot Grid Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.05)_1px,_transparent_1px)] bg-[size:40px_40px]" />
      
      {/* 3D Spheres (decorative) */}
      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-radial from-orange-500/40 to-transparent blur-3xl rounded-full" />
      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-radial from-purple-500/40 to-transparent blur-3xl rounded-full" />

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-white">Mufi</h1>
        
        <div className="flex items-center gap-6">
          <button className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 transition">
            <span className="w-2 h-2 bg-green-400 rounded-full" />
            Home
          </button>
          <button className="px-4 py-2 text-white/80 hover:text-white transition">Product</button>
          <button className="px-4 py-2 text-white/80 hover:text-white transition">Story</button>
          <button className="px-4 py-2 text-white/80 hover:text-white transition">Use cases</button>
        </div>

        <div className="flex items-center gap-4">
          <button className="px-4 py-2 text-white">Log In</button>
          <button className="px-6 py-2 bg-white text-black rounded-full hover:bg-gray-100 transition">
            Book a Demo
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative z-10 text-center mt-20 px-8">
        <div className="inline-block mb-8">
          <div className="px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white text-sm flex items-center gap-2">
            <span className="text-yellow-400">✦</span>
            Smart Scheduler
          </div>
        </div>

        <h2 className="text-6xl md:text-7xl font-bold text-white mb-6 leading-tight">
          Smart Scheduler Effortless
          <br />
          <span className="text-white/60">ABA Automation!</span>
        </h2>

        <p className="text-white/70 text-lg mb-8">
          Imagine ABA scheduling for all patients happening automatically.
        </p>

        <button className="px-8 py-4 bg-gradient-to-r from-purple-600 to-purple-800 text-white rounded-full font-semibold hover:shadow-2xl hover:shadow-purple-500/50 transition-all">
          Book a Demo
        </button>

        {/* Partner Logos */}
        <div className="flex items-center justify-center gap-12 mt-16 opacity-40">
          <span className="text-white text-xl">Opendoor</span>
          <span className="text-white text-xl">DocuSign</span>
          <span className="text-white text-xl">slack</span>
          <span className="text-white text-xl">splunk&gt;</span>
          <span className="text-white text-xl">ATLASSIAN</span>
        </div>
      </div>

      {/* Dashboard Cards */}
      <div className="relative z-10 max-w-7xl mx-auto mt-20 px-8 grid grid-cols-1 lg:grid-cols-2 gap-8 pb-20">
        {/* Left Card - Appointment */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="relative p-6 rounded-3xl bg-gradient-to-br from-orange-900/40 to-orange-950/40 backdrop-blur-xl border border-white/10 shadow-2xl"
        >
          <div className="flex items-center justify-between mb-6">
            <p className="text-white text-lg">You have 3 new appointment</p>
            <div className="w-10 h-10 rounded-full bg-orange-500/30 flex items-center justify-center">
              <Bell className="w-5 h-5 text-white" />
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-gradient-to-br from-orange-800/60 to-orange-900/60 backdrop-blur-sm">
            <div className="flex items-center gap-4 mb-6">
              <img
                src="https://i.pravatar.cc/100?img=12"
                alt="Wilson"
                className="w-14 h-14 rounded-full border-2 border-white/20"
              />
              <div>
                <h3 className="text-white font-semibold text-lg">Wilson Rhiel Madsen</h3>
                <p className="text-white/70 text-sm">8:00 - 12:00Am· in 10 min</p>
              </div>
            </div>

            <div className="flex gap-4">
              <button className="flex-1 py-3 rounded-full bg-white/10 backdrop-blur-sm text-white border border-white/20 hover:bg-white/20 transition">
                Prepare
              </button>
              <button className="flex-1 py-3 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold hover:shadow-lg hover:shadow-orange-500/50 transition">
                Start sessions
              </button>
            </div>
          </div>

          <div className="mt-6 text-center">
            <button className="px-6 py-2 rounded-full bg-white/10 backdrop-blur-sm text-white/80 text-sm border border-white/10">
              Notes to complete
            </button>
          </div>

          <div className="mt-4 p-4 rounded-2xl bg-black/30 backdrop-blur-sm flex items-center justify-between">
            <p className="text-white text-sm">Zayn sharp</p>
            <p className="text-white/60 text-xs">May 29, 2025</p>
          </div>
        </motion.div>

        {/* Right Card - Session Tracking */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="relative p-6 rounded-3xl bg-gradient-to-br from-purple-900/40 to-purple-950/40 backdrop-blur-xl border border-white/10 shadow-2xl"
        >
          <div className="p-4 rounded-2xl bg-black/30 backdrop-blur-sm mb-6">
            <div className="flex items-center gap-3 mb-4">
              <img
                src="https://i.pravatar.cc/100?img=8"
                alt="Peter"
                className="w-10 h-10 rounded-full"
              />
              <div className="flex-1">
                <p className="text-white/70 text-xs">Sessions</p>
                <p className="text-white font-semibold">Session with peter</p>
              </div>
              <div className="text-right">
                <p className="text-white/70 text-xs">Live session</p>
                <p className="text-white text-xs">Started 6 min ago</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-white/70 text-sm">
              <span>Data logging</span>
              <span>Last logged 9s ago</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-600 to-purple-700 backdrop-blur-sm mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center">
                <span className="text-2xl">🎯</span>
              </div>
              <div className="flex-1">
                <p className="text-white font-semibold">Model prompt</p>
                <p className="text-white/80 text-sm">Engage with play items</p>
              </div>
              <span className="text-white text-sm">15 ago</span>
            </div>
          </div>

          {/* Timeline */}
          <div className="relative py-6">
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/20" />
            <div className="absolute left-1/2 top-1/2 w-3 h-3 bg-white rounded-full -translate-x-1/2 -translate-y-1/2" />
          </div>

          <div className="p-4 rounded-2xl bg-purple-900/60 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-white font-semibold">Engage with play items</span>
              <span className="text-white/70 text-sm">Skill acquisition</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-2xl">😊</span>
              <span className="text-white">Completed</span>
              <span className="ml-auto text-white/70 text-sm">10:35 am</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
