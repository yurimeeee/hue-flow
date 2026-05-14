'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import styled from 'styled-components'
import { Sparkles, Copy, Check, Heart, Wand2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { requestAITheme, getContrastColor, themePresets } from '@/lib/color-utils'
import { toast } from 'sonner'
import { usePalettes } from '@/hooks/use-storage'

const GlassCard = styled(motion.div)`
  background: var(--glass-bg);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid var(--glass-border);
  border-radius: 1.5rem;
  padding: 1.5rem;
`

const ColorBar = styled(motion.button)<{ $color: string }>`
  background-color: ${props => props.$color};
  flex: 1 1 0%;
  position: relative;
  transition: flex-grow 0.3s ease;
  
  &:hover {
    flex-grow: 1.3;
  }
`

const suggestions = ['Sunset', 'Ocean', 'Neon', 'Forest', 'Pastel', 'Midnight', 'Candy', 'Galaxy', 'Jeju', 'Cyberpunk']

export function AITheme() {
  const [prompt, setPrompt] = useState('')
  const [colors, setColors] = useState<string[]>([])
  const [themeName, setThemeName] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)
  const { savePalette, isPaletteSaved } = usePalettes()

  const handleGenerate = async (input: string = prompt) => {
    if (!input.trim()) {
      toast.error('Please enter a theme', { description: 'Try something like "Sunset" or "Jeju Island Sea"' })
      return
    }

    setIsGenerating(true)
    setThemeName(input)

    const { colors: generated, source } = await requestAITheme(input)
    setColors(generated)
    setIsGenerating(false)

    if (source === 'preset') {
      toast.info('Showing a fallback palette', {
        description: 'AI is unavailable — using a preset that best matches your prompt.',
      })
    }
  }

  const copyColor = async (color: string, index: number) => {
    await navigator.clipboard.writeText(color)
    setCopiedIndex(index)
    toast.success('Copied to clipboard', {
      description: color,
      duration: 2000,
    })
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  const copyAllColors = async () => {
    const colorsText = colors.join(', ')
    await navigator.clipboard.writeText(colorsText)
    toast.success('All colors copied', {
      description: colorsText,
      duration: 2000,
    })
  }

  const handleSave = () => {
    if (colors.length === 0) return
    if (isPaletteSaved(colors)) {
      toast.info('Already saved', { description: 'This palette is in your collection' })
      return
    }
    savePalette({
      name: `${themeName} Theme`,
      colors,
      type: 'ai',
    })
    toast.success('Saved to collection', {
      description: 'Added to your favorites',
      duration: 2000,
    })
  }

  const isSaved = colors.length > 0 && isPaletteSaved(colors)

  return (
    <GlassCard
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center shadow-lg shadow-primary/20">
            <Sparkles className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">AI Theme Generator</h2>
            <p className="text-sm text-muted-foreground">Describe a mood or theme</p>
          </div>
        </div>
        {colors.length > 0 && (
          <motion.button
            onClick={handleSave}
            className={`p-2.5 rounded-xl transition-colors ${
              isSaved ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-primary hover:bg-primary/10'
            }`}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Heart className={`h-5 w-5 ${isSaved ? 'fill-current' : ''}`} />
          </motion.button>
        )}
      </div>

      <div className="flex gap-2 mb-4">
        <Input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
          placeholder="e.g., Jeju Island Sea, Cyberpunk City, Sunset..."
          className="h-11 rounded-xl bg-secondary/50 border-border/50"
        />
        <Button 
          onClick={() => handleGenerate()} 
          disabled={isGenerating}
          className="h-11 px-5 rounded-xl shadow-lg shadow-primary/20"
        >
          {isGenerating ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            >
              <Wand2 className="h-4 w-4" />
            </motion.div>
          ) : (
            <>
              <Wand2 className="h-4 w-4 mr-2" />
              Generate
            </>
          )}
        </Button>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {suggestions.map((suggestion) => (
          <motion.button
            key={suggestion}
            onClick={() => {
              setPrompt(suggestion)
              handleGenerate(suggestion)
            }}
            className="px-3 py-1.5 rounded-full text-xs font-medium bg-secondary/50 border border-border/50 text-secondary-foreground hover:bg-secondary/80 hover:border-primary/30 transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {suggestion}
          </motion.button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {colors.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex rounded-2xl overflow-hidden mb-4 h-32 shadow-lg">
              {colors.map((color, index) => (
                <ColorBar
                  key={`${color}-${index}`}
                  $color={color}
                  className="group"
                  onClick={() => copyColor(color, index)}
                  initial={{ opacity: 0, scaleY: 0 }}
                  animate={{ opacity: 1, scaleY: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <div 
                    className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ backgroundColor: `${color}dd` }}
                  >
                    {copiedIndex === index ? (
                      <Check className="h-6 w-6 mb-1" style={{ color: getContrastColor(color) }} />
                    ) : (
                      <Copy className="h-6 w-6 mb-1" style={{ color: getContrastColor(color) }} />
                    )}
                    <span 
                      className="text-xs font-mono"
                      style={{ color: getContrastColor(color) }}
                    >
                      {color}
                    </span>
                  </div>
                </ColorBar>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <div className="flex flex-wrap gap-2">
                {colors.map((color, index) => (
                  <motion.button
                    key={`label-${color}-${index}`}
                    onClick={() => copyColor(color, index)}
                    className="px-3 py-1.5 rounded-lg bg-secondary/50 border border-border/50 text-xs font-mono hover:bg-secondary/80 transition-colors"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {color}
                  </motion.button>
                ))}
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={copyAllColors}
                className="text-xs"
              >
                <Copy className="h-3 w-3 mr-1" />
                Copy All
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {colors.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          <div className="flex justify-center gap-1 mb-3">
            {Object.values(themePresets).slice(0, 5).flat().slice(0, 5).map((color, i) => (
              <div
                key={i}
                className="w-6 h-6 rounded-lg opacity-50"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
          <p className="text-sm">Enter a theme above to generate colors</p>
        </div>
      )}
    </GlassCard>
  )
}
