'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import styled from 'styled-components'
import { Trash2, Copy, Check, Sparkles, Palette, Droplets } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getContrastColor } from '@/lib/color-utils'
import { toast } from 'sonner'
import type { SavedPalette, SavedGradient } from '@/hooks/use-storage'

const GlassCard = styled(motion.div)`
  background: var(--glass-bg);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid var(--glass-border);
  border-radius: 1rem;
  overflow: hidden;
`

interface PaletteCardProps {
  palette: SavedPalette
  onDelete: (id: string) => void
  index: number
}

export function PaletteCard({ palette, onDelete, index }: PaletteCardProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  const copyColor = async (color: string, colorIndex: number) => {
    await navigator.clipboard.writeText(color)
    setCopiedIndex(colorIndex)
    toast.success('Copied to clipboard', { description: color, duration: 2000 })
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  const copyAll = async () => {
    await navigator.clipboard.writeText(palette.colors.join(', '))
    toast.success('All colors copied', { duration: 2000 })
  }

  const getIcon = () => {
    switch (palette.type) {
      case 'ai': return <Sparkles className="h-4 w-4" />
      case 'harmony': return <Palette className="h-4 w-4" />
      default: return <Palette className="h-4 w-4" />
    }
  }

  return (
    <GlassCard
      className="group"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      layout
    >
      <div className="flex h-24 rounded-t-lg overflow-hidden">
        {palette.colors.map((color, colorIndex) => (
          <motion.button
            key={`${color}-${colorIndex}`}
            className="flex-1 relative"
            style={{ backgroundColor: color }}
            onClick={() => copyColor(color, colorIndex)}
            whileHover={{ flex: 1.5 }}
            transition={{ duration: 0.2 }}
          >
            <div 
              className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
              style={{ backgroundColor: `${color}dd` }}
            >
              {copiedIndex === colorIndex ? (
                <Check className="h-5 w-5" style={{ color: getContrastColor(color) }} />
              ) : (
                <Copy className="h-5 w-5" style={{ color: getContrastColor(color) }} />
              )}
            </div>
          </motion.button>
        ))}
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-secondary/50 flex items-center justify-center text-muted-foreground">
              {getIcon()}
            </div>
            <span className="text-sm font-medium truncate">{palette.name}</span>
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" onClick={copyAll} className="h-7 w-7">
              <Copy className="h-3.5 w-3.5" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => onDelete(palette.id)} 
              className="h-7 w-7 text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {palette.colors.map((color, colorIndex) => (
            <span 
              key={colorIndex}
              className="text-[10px] font-mono text-muted-foreground bg-secondary/50 px-2 py-0.5 rounded"
            >
              {color}
            </span>
          ))}
        </div>
      </div>
    </GlassCard>
  )
}

interface GradientCardProps {
  gradient: SavedGradient
  onDelete: (id: string) => void
  index: number
}

export function GradientCard({ gradient, onDelete, index }: GradientCardProps) {
  const [copied, setCopied] = useState(false)

  const copyCSS = async () => {
    await navigator.clipboard.writeText(`background: ${gradient.css};`)
    setCopied(true)
    toast.success('CSS copied', { duration: 2000 })
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <GlassCard
      className="group"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      layout
    >
      <div 
        className="h-24 cursor-pointer relative rounded-t-lg overflow-hidden"
        style={{ background: gradient.css }}
        onClick={copyCSS}
      >
        <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/20 backdrop-blur-sm">
          {copied ? (
            <Check className="h-6 w-6 text-white" />
          ) : (
            <Copy className="h-6 w-6 text-white" />
          )}
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-secondary/50 flex items-center justify-center text-muted-foreground">
              <Droplets className="h-4 w-4" />
            </div>
            <span className="text-sm font-medium">{gradient.angle}° Gradient</span>
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" onClick={copyCSS} className="h-7 w-7">
              <Copy className="h-3.5 w-3.5" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => onDelete(gradient.id)} 
              className="h-7 w-7 text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div className="flex gap-1">
          {gradient.colors.map((color, colorIndex) => (
            <div 
              key={colorIndex}
              className="w-6 h-6 rounded-md border border-border/50 shadow-sm"
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
        </div>
      </div>
    </GlassCard>
  )
}
