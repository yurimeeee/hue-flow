'use client'

import { motion } from 'framer-motion'
import { Header } from '@/components/layout/header'
import { MobileNav } from '@/components/layout/mobile-nav'
import { ColorInput } from '@/components/color-input/color-input'
import { AITheme } from '@/components/ai-theme/ai-theme'
import { GradientBuilder } from '@/components/gradient/gradient-builder'
import { Palette, Sparkles, Droplets } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 border border-primary/20"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Sparkles className="h-4 w-4" />
            Premium Color Tools
          </motion.div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-4 text-balance">
            Create beautiful{' '}
            <span className="text-primary">
              color palettes
            </span>
          </h1>
          
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-pretty">
            Generate harmonious colors, AI-powered themes, and stunning gradients. 
            The ultimate toolkit for designers and developers.
          </p>
        </motion.div>

        {/* Feature Pills */}
        <motion.div
          className="flex flex-wrap justify-center gap-3 mb-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <FeaturePill icon={<Palette className="h-4 w-4" />} label="Color Harmony" />
          <FeaturePill icon={<Sparkles className="h-4 w-4" />} label="AI Themes" />
          <FeaturePill icon={<Droplets className="h-4 w-4" />} label="Gradient Lab" />
        </motion.div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <ColorInput />
            <AITheme />
          </div>
          
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <GradientBuilder />
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 py-8 px-6 rounded-2xl glass"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
        >
          <StatItem value="6" label="Harmony Types" />
          <StatItem value="22+" label="AI Themes" />
          <StatItem value="4" label="Color Formats" />
          <StatItem value="100%" label="Free" />
        </motion.div>
      </main>

      <MobileNav />
    </div>
  )
}

function FeaturePill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <motion.div
      className="flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 border border-border/50 text-secondary-foreground text-sm font-medium"
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.95 }}
    >
      {icon}
      {label}
    </motion.div>
  )
}

function StatItem({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <div className="text-2xl md:text-3xl font-bold text-primary">{value}</div>
      <div className="text-xs md:text-sm text-muted-foreground">{label}</div>
    </div>
  )
}
