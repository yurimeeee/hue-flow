'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import styled from 'styled-components'
import { Pipette, ChevronDown, Copy, Check, Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { 
  parseColorInput, 
  formatColor, 
  generateHarmony, 
  getContrastColor,
  type HarmonyType,
  type ColorFormat
} from '@/lib/color-utils'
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

const ColorSwatch = styled(motion.button)<{ $color: string }>`
  background-color: ${props => props.$color};
  position: relative;
  aspect-ratio: 1;
  border-radius: 1rem;
  overflow: hidden;
  cursor: pointer;
  transition: box-shadow 0.2s ease;
  
  &:hover {
    box-shadow: 0 8px 32px ${props => props.$color}40;
  }
`

const colorFormats: ColorFormat[] = ['hex', 'rgb', 'hsl', 'hsb']

const harmonyTypes: { value: HarmonyType; label: string }[] = [
  { value: 'analogous', label: 'Analogous' },
  { value: 'complementary', label: 'Complementary' },
  { value: 'triadic', label: 'Triadic' },
  { value: 'split-complementary', label: 'Split-Complementary' },
  { value: 'tetradic', label: 'Tetradic' },
  { value: 'monochromatic', label: 'Monochromatic' },
]

export function ColorInput() {
  const [format, setFormat] = useState<ColorFormat>('hex')
  const [inputValue, setInputValue] = useState('#3182F6')
  const [baseColor, setBaseColor] = useState('#3182F6')
  const [harmonyType, setHarmonyType] = useState<HarmonyType>('analogous')
  const [colors, setColors] = useState<string[]>([])
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)
  const { savePalette, isPaletteSaved } = usePalettes()

  useEffect(() => {
    const harmony = generateHarmony(baseColor, harmonyType)
    setColors(harmony)
  }, [baseColor, harmonyType])

  const handleInputChange = (value: string) => {
    setInputValue(value)
    const parsed = parseColorInput(value, format)
    if (parsed) {
      setBaseColor(parsed)
    }
  }

  const handleFormatChange = (newFormat: ColorFormat) => {
    setFormat(newFormat)
    setInputValue(formatColor(baseColor, newFormat))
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

  const handleSave = () => {
    if (isPaletteSaved(colors)) {
      toast.info('Already saved', { description: 'This palette is in your collection' })
      return
    }
    savePalette({
      name: `${harmonyType.charAt(0).toUpperCase() + harmonyType.slice(1)} Harmony`,
      colors,
      type: 'harmony',
    })
    toast.success('Saved to collection', {
      description: 'Added to your favorites',
      duration: 2000,
    })
  }

  const isSaved = isPaletteSaved(colors)

  const getPlaceholder = () => {
    switch (format) {
      case 'hex': return '#3182F6'
      case 'rgb': return '49, 130, 246'
      case 'hsl': return '217, 91%, 58%'
      case 'hsb': return '80, 80%, 96%'
    }
  }

  return (
    <GlassCard
      id="harmony"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold">Color Harmony</h2>
          <p className="text-sm text-muted-foreground">Generate harmonious color palettes</p>
        </div>
        <motion.button
          onClick={handleSave}
          className={`p-2.5 rounded-xl transition-colors ${
            isSaved ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-primary hover:bg-primary/10'
          }`}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <Heart className={`h-5 w-5 ${isSaved ? 'fill-current' : ''}`} />
        </motion.button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="flex gap-2">
          <div 
            className="w-12 h-10 rounded-xl border border-border/50 flex-shrink-0 cursor-pointer relative overflow-hidden shadow-sm"
            style={{ backgroundColor: baseColor }}
          >
            <input
              type="color"
              value={baseColor}
              onChange={(e) => {
                setBaseColor(e.target.value.toUpperCase())
                setInputValue(formatColor(e.target.value.toUpperCase(), format))
              }}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
            />
            <Pipette 
              className="absolute inset-0 m-auto h-4 w-4 pointer-events-none"
              style={{ color: getContrastColor(baseColor) }}
            />
          </div>
          <div className="flex-1 relative">
            <Input
              value={inputValue}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder={getPlaceholder()}
              className="pr-20 h-10 rounded-xl bg-secondary/50 border-border/50"
            />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="absolute right-1 top-1 h-8 px-2 text-xs uppercase font-medium">
                  {format}
                  <ChevronDown className="h-3 w-3 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-xl">
                {colorFormats.map((f) => (
                  <DropdownMenuItem key={f} onClick={() => handleFormatChange(f)} className="uppercase text-xs font-medium">
                    {f}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" className="h-10 justify-between rounded-xl bg-secondary/50 border border-border/50">
              {harmonyTypes.find(h => h.value === harmonyType)?.label}
              <ChevronDown className="h-4 w-4 ml-2" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 rounded-xl">
            {harmonyTypes.map((h) => (
              <DropdownMenuItem key={h.value} onClick={() => setHarmonyType(h.value)}>
                {h.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="grid grid-cols-5 gap-2 mb-4">
        <AnimatePresence mode="popLayout">
          {colors.map((color, index) => (
            <ColorSwatch
              key={`${color}-${index}`}
              $color={color}
              onClick={() => copyColor(color, index)}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2, delay: index * 0.05 }}
              whileHover={{ scale: 1.05, zIndex: 10 }}
              whileTap={{ scale: 0.95 }}
            >
              <div 
                className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                style={{ backgroundColor: `${color}dd` }}
              >
                {copiedIndex === index ? (
                  <Check className="h-5 w-5" style={{ color: getContrastColor(color) }} />
                ) : (
                  <Copy className="h-5 w-5" style={{ color: getContrastColor(color) }} />
                )}
              </div>
            </ColorSwatch>
          ))}
        </AnimatePresence>
      </div>

      <div className="flex flex-wrap gap-2">
        {colors.map((color, index) => (
          <motion.button
            key={`label-${color}-${index}`}
            onClick={() => copyColor(color, index)}
            className="px-3 py-1.5 rounded-lg bg-secondary/50 border border-border/50 text-xs font-mono hover:bg-secondary/80 transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {color}
          </motion.button>
        ))}
      </div>
    </GlassCard>
  )
}
