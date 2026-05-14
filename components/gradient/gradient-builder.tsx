'use client'

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import styled from 'styled-components'
import { Plus, Trash2, Copy, Check, Heart, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { toast } from 'sonner'
import { useGradients } from '@/hooks/use-storage'

const GlassCard = styled(motion.div)`
  background: var(--glass-bg);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid var(--glass-border);
  border-radius: 1.5rem;
  padding: 1.5rem;
`

const GradientPreview = styled(motion.div)<{ $gradient: string }>`
  background: ${props => props.$gradient};
  height: 10rem;
  border-radius: 1rem;
  position: relative;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
`

interface ColorStop {
  id: string
  color: string
  position: number
}

export function GradientBuilder() {
  const [colorStops, setColorStops] = useState<ColorStop[]>([
    { id: '1', color: '#3182F6', position: 0 },
    { id: '2', color: '#00B4D8', position: 100 },
  ])
  const [angle, setAngle] = useState(135)
  const [copied, setCopied] = useState(false)
  const { saveGradient } = useGradients()

  const gradientCSS = useMemo(() => {
    const sortedStops = [...colorStops].sort((a, b) => a.position - b.position)
    const stopsString = sortedStops
      .map(stop => `${stop.color} ${stop.position}%`)
      .join(', ')
    return `linear-gradient(${angle}deg, ${stopsString})`
  }, [colorStops, angle])

  const addColorStop = () => {
    if (colorStops.length >= 5) {
      toast.info('Maximum colors reached', { description: 'You can have up to 5 colors' })
      return
    }
    const newPosition = colorStops.length > 0 
      ? Math.min(100, Math.max(...colorStops.map(s => s.position)) + 20)
      : 50
    const newColor = `#${Math.floor(Math.random()*16777215).toString(16).padStart(6, '0')}`
    setColorStops([...colorStops, { 
      id: crypto.randomUUID(), 
      color: newColor.toUpperCase(), 
      position: newPosition 
    }])
  }

  const removeColorStop = (id: string) => {
    if (colorStops.length <= 2) {
      toast.info('Minimum colors required', { description: 'You need at least 2 colors' })
      return
    }
    setColorStops(colorStops.filter(s => s.id !== id))
  }

  const updateColorStop = (id: string, updates: Partial<ColorStop>) => {
    setColorStops(colorStops.map(s => 
      s.id === id ? { ...s, ...updates } : s
    ))
  }

  const copyCSS = async () => {
    const fullCSS = `background: ${gradientCSS};`
    await navigator.clipboard.writeText(fullCSS)
    setCopied(true)
    toast.success('CSS copied to clipboard', {
      description: 'Paste it in your stylesheet',
      duration: 2000,
    })
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSave = () => {
    saveGradient({
      colors: colorStops.map(s => s.color),
      angle,
      css: gradientCSS,
    })
    toast.success('Gradient saved', {
      description: 'Added to your collection',
      duration: 2000,
    })
  }

  const resetGradient = () => {
    setColorStops([
      { id: '1', color: '#3182F6', position: 0 },
      { id: '2', color: '#00B4D8', position: 100 },
    ])
    setAngle(135)
  }

  return (
    <GlassCard
      id="gradient"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold">Gradient Lab</h2>
          <p className="text-sm text-muted-foreground">Create beautiful CSS gradients</p>
        </div>
        <div className="flex items-center gap-2">
          <motion.button
            onClick={resetGradient}
            className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
            whileHover={{ scale: 1.1, rotate: -90 }}
            whileTap={{ scale: 0.9 }}
          >
            <RotateCcw className="h-4 w-4" />
          </motion.button>
          <motion.button
            onClick={handleSave}
            className="p-2.5 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Heart className="h-5 w-5" />
          </motion.button>
        </div>
      </div>

      {/* Gradient Preview */}
      <GradientPreview
        $gradient={gradientCSS}
        className="mb-6"
        whileHover={{ scale: 1.01 }}
        transition={{ duration: 0.2 }}
      >
        <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/20 backdrop-blur-sm">
          <span className="text-white text-sm font-medium px-4 py-2 bg-black/40 rounded-xl">
            {angle}°
          </span>
        </div>
      </GradientPreview>

      {/* Angle Slider */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-medium">Angle</label>
          <span className="text-sm text-muted-foreground font-mono bg-secondary/50 px-2 py-0.5 rounded">{angle}°</span>
        </div>
        <Slider
          value={[angle]}
          onValueChange={(v) => setAngle(v[0])}
          max={360}
          min={0}
          step={1}
          className="w-full"
        />
      </div>

      {/* Color Stops */}
      <div className="space-y-3 mb-6">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">Colors</label>
          <Button
            variant="ghost"
            size="sm"
            onClick={addColorStop}
            disabled={colorStops.length >= 5}
            className="h-8 text-xs"
          >
            <Plus className="h-3 w-3 mr-1" />
            Add Color
          </Button>
        </div>

        {colorStops.map((stop) => (
          <motion.div
            key={stop.id}
            className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50 border border-border/50"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
            layout
          >
            <div className="relative">
              <div 
                className="w-10 h-10 rounded-xl border-2 border-background cursor-pointer shadow-sm"
                style={{ backgroundColor: stop.color }}
              />
              <input
                type="color"
                value={stop.color}
                onChange={(e) => updateColorStop(stop.id, { color: e.target.value.toUpperCase() })}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono text-muted-foreground">{stop.color}</span>
                <span className="text-xs text-muted-foreground">•</span>
                <span className="text-xs text-muted-foreground">{stop.position}%</span>
              </div>
              <Slider
                value={[stop.position]}
                onValueChange={(v) => updateColorStop(stop.id, { position: v[0] })}
                max={100}
                min={0}
                step={1}
                className="w-full"
              />
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => removeColorStop(stop.id)}
              disabled={colorStops.length <= 2}
              className="h-8 w-8 text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </motion.div>
        ))}
      </div>

      {/* CSS Output */}
      <div className="p-4 rounded-xl bg-secondary/50 border border-border/50">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">CSS</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={copyCSS}
            className="h-7 text-xs"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 mr-1" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3 mr-1" />
                Copy CSS
              </>
            )}
          </Button>
        </div>
        <code className="text-xs font-mono text-foreground break-all leading-relaxed">
          background: {gradientCSS};
        </code>
      </div>
    </GlassCard>
  )
}
