'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Header } from '@/components/layout/header'
import { MobileNav } from '@/components/layout/mobile-nav'
import { PaletteCard, GradientCard } from '@/components/collection/palette-card'
import { usePalettes, useGradients } from '@/hooks/use-storage'
import { Heart, Palette, Droplets, Sparkles, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { toast } from 'sonner'

type Tab = 'palettes' | 'gradients'

export default function CollectionPage() {
  const [activeTab, setActiveTab] = useState<Tab>('palettes')
  const { palettes, deletePalette, isLoaded: palettesLoaded } = usePalettes()
  const { gradients, deleteGradient, isLoaded: gradientsLoaded } = useGradients()

  const handleDeletePalette = (id: string) => {
    deletePalette(id)
    toast.success('Palette deleted', { description: 'Removed from your collection' })
  }

  const handleDeleteGradient = (id: string) => {
    deleteGradient(id)
    toast.success('Gradient deleted', { description: 'Removed from your collection' })
  }

  const totalItems = palettes.length + gradients.length

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon" className="rounded-xl">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Heart className="h-5 w-5 text-primary fill-primary" />
                <h1 className="text-2xl font-bold">My Collection</h1>
              </div>
              <p className="text-sm text-muted-foreground">
                {totalItems} saved {totalItems === 1 ? 'item' : 'items'}
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8">
          <TabButton 
            active={activeTab === 'palettes'} 
            onClick={() => setActiveTab('palettes')}
            count={palettes.length}
          >
            <Palette className="h-4 w-4" />
            Palettes
          </TabButton>
          <TabButton 
            active={activeTab === 'gradients'} 
            onClick={() => setActiveTab('gradients')}
            count={gradients.length}
          >
            <Droplets className="h-4 w-4" />
            Gradients
          </TabButton>
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'palettes' && (
            <motion.div
              key="palettes"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              {!palettesLoaded ? (
                <LoadingGrid />
              ) : palettes.length === 0 ? (
                <EmptyState 
                  icon={<Palette className="h-12 w-12" />}
                  title="No saved palettes"
                  description="Save color harmonies and AI themes to see them here"
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <AnimatePresence>
                    {palettes.map((palette, index) => (
                      <PaletteCard
                        key={palette.id}
                        palette={palette}
                        onDelete={handleDeletePalette}
                        index={index}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'gradients' && (
            <motion.div
              key="gradients"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              {!gradientsLoaded ? (
                <LoadingGrid />
              ) : gradients.length === 0 ? (
                <EmptyState 
                  icon={<Droplets className="h-12 w-12" />}
                  title="No saved gradients"
                  description="Create and save gradients to see them here"
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <AnimatePresence>
                    {gradients.map((gradient, index) => (
                      <GradientCard
                        key={gradient.id}
                        gradient={gradient}
                        onDelete={handleDeleteGradient}
                        index={index}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <MobileNav />
    </div>
  )
}

function TabButton({ 
  active, 
  onClick, 
  count, 
  children 
}: { 
  active: boolean
  onClick: () => void
  count: number
  children: React.ReactNode 
}) {
  return (
    <motion.button
      onClick={onClick}
      className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
        active 
          ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' 
          : 'bg-secondary/50 border border-border/50 text-secondary-foreground hover:bg-secondary/80'
      }`}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      {children}
      <span className={`text-xs px-2 py-0.5 rounded-full ${
        active ? 'bg-primary-foreground/20' : 'bg-muted'
      }`}>
        {count}
      </span>
    </motion.button>
  )
}

function EmptyState({ 
  icon, 
  title, 
  description 
}: { 
  icon: React.ReactNode
  title: string
  description: string 
}) {
  return (
    <motion.div
      className="flex flex-col items-center justify-center py-20 text-center"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="h-24 w-24 rounded-2xl glass flex items-center justify-center text-muted-foreground mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground mb-6 max-w-sm">{description}</p>
      <Link href="/">
        <Button className="rounded-xl shadow-lg shadow-primary/20">
          <Sparkles className="h-4 w-4 mr-2" />
          Start Creating
        </Button>
      </Link>
    </motion.div>
  )
}

function LoadingGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="rounded-2xl glass overflow-hidden animate-pulse">
          <div className="h-24 bg-secondary/50" />
          <div className="p-4">
            <div className="h-4 bg-secondary/50 rounded w-1/2 mb-3" />
            <div className="flex gap-2">
              {[...Array(5)].map((_, j) => (
                <div key={j} className="h-6 w-12 bg-secondary/50 rounded" />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
