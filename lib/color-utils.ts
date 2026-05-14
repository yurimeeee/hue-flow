// Color conversion utilities
export interface RGB { r: number; g: number; b: number }
export interface HSL { h: number; s: number; l: number }
export interface HSB { h: number; s: number; b: number }

export function hexToRgb(hex: string): RGB | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null
}

export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = Math.max(0, Math.min(255, Math.round(x))).toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }).join('')
}

export function rgbToHsl(r: number, g: number, b: number): HSL {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  let s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
      case g: h = ((b - r) / d + 2) / 6; break
      case b: h = ((r - g) / d + 4) / 6; break
    }
  }

  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) }
}

export function hslToRgb(h: number, s: number, l: number): RGB {
  h /= 360
  s /= 100
  l /= 100
  let r, g, b

  if (s === 0) {
    r = g = b = l
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1/6) return p + (q - p) * 6 * t
      if (t < 1/2) return q
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6
      return p
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q
    r = hue2rgb(p, q, h + 1/3)
    g = hue2rgb(p, q, h)
    b = hue2rgb(p, q, h - 1/3)
  }

  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) }
}

export function hslToHex(h: number, s: number, l: number): string {
  const rgb = hslToRgb(h, s, l)
  return rgbToHex(rgb.r, rgb.g, rgb.b)
}

export function hexToHsl(hex: string): HSL | null {
  const rgb = hexToRgb(hex)
  if (!rgb) return null
  return rgbToHsl(rgb.r, rgb.g, rgb.b)
}

// HSB (HSV) conversions
export function rgbToHsb(r: number, g: number, b: number): HSB {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  const s = max === 0 ? 0 : (max - min) / max
  const v = max

  if (max !== min) {
    const d = max - min
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
      case g: h = ((b - r) / d + 2) / 6; break
      case b: h = ((r - g) / d + 4) / 6; break
    }
  }

  return { h: Math.round(h * 360), s: Math.round(s * 100), b: Math.round(v * 100) }
}

export function hsbToRgb(h: number, s: number, b: number): RGB {
  h /= 360
  s /= 100
  b /= 100

  const i = Math.floor(h * 6)
  const f = h * 6 - i
  const p = b * (1 - s)
  const q = b * (1 - f * s)
  const t = b * (1 - (1 - f) * s)

  let r = 0, g = 0, bl = 0
  switch (i % 6) {
    case 0: r = b; g = t; bl = p; break
    case 1: r = q; g = b; bl = p; break
    case 2: r = p; g = b; bl = t; break
    case 3: r = p; g = q; bl = b; break
    case 4: r = t; g = p; bl = b; break
    case 5: r = b; g = p; bl = q; break
  }

  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(bl * 255) }
}

export function hsbToHex(h: number, s: number, b: number): string {
  const rgb = hsbToRgb(h, s, b)
  return rgbToHex(rgb.r, rgb.g, rgb.b)
}

export function hexToHsb(hex: string): HSB | null {
  const rgb = hexToRgb(hex)
  if (!rgb) return null
  return rgbToHsb(rgb.r, rgb.g, rgb.b)
}

// Harmony generators
export type HarmonyType = 'analogous' | 'complementary' | 'triadic' | 'split-complementary' | 'tetradic' | 'monochromatic'

export function generateHarmony(baseHex: string, type: HarmonyType): string[] {
  const hsl = hexToHsl(baseHex)
  if (!hsl) return [baseHex]

  const { h, s, l } = hsl
  const colors: string[] = []

  switch (type) {
    case 'analogous':
      colors.push(hslToHex((h - 30 + 360) % 360, s, l))
      colors.push(baseHex)
      colors.push(hslToHex((h + 30) % 360, s, l))
      colors.push(hslToHex((h - 60 + 360) % 360, s, l))
      colors.push(hslToHex((h + 60) % 360, s, l))
      break
    case 'complementary':
      colors.push(baseHex)
      colors.push(hslToHex((h + 180) % 360, s, l))
      colors.push(hslToHex(h, Math.max(0, s - 20), Math.min(100, l + 20)))
      colors.push(hslToHex((h + 180) % 360, Math.max(0, s - 20), Math.min(100, l + 20)))
      colors.push(hslToHex(h, s, Math.max(0, l - 20)))
      break
    case 'triadic':
      colors.push(baseHex)
      colors.push(hslToHex((h + 120) % 360, s, l))
      colors.push(hslToHex((h + 240) % 360, s, l))
      colors.push(hslToHex(h, Math.max(0, s - 30), l))
      colors.push(hslToHex((h + 120) % 360, Math.max(0, s - 30), l))
      break
    case 'split-complementary':
      colors.push(baseHex)
      colors.push(hslToHex((h + 150) % 360, s, l))
      colors.push(hslToHex((h + 210) % 360, s, l))
      colors.push(hslToHex(h, s, Math.min(100, l + 15)))
      colors.push(hslToHex(h, s, Math.max(0, l - 15)))
      break
    case 'tetradic':
      colors.push(baseHex)
      colors.push(hslToHex((h + 90) % 360, s, l))
      colors.push(hslToHex((h + 180) % 360, s, l))
      colors.push(hslToHex((h + 270) % 360, s, l))
      colors.push(hslToHex(h, s, Math.max(0, l - 20)))
      break
    case 'monochromatic':
      colors.push(hslToHex(h, s, Math.max(0, l - 30)))
      colors.push(hslToHex(h, s, Math.max(0, l - 15)))
      colors.push(baseHex)
      colors.push(hslToHex(h, s, Math.min(100, l + 15)))
      colors.push(hslToHex(h, s, Math.min(100, l + 30)))
      break
  }

  return colors.slice(0, 5)
}

// AI Theme generator (predefined themes)
export const themePresets: Record<string, string[]> = {
  sunset: ['#FF6B6B', '#FEC89A', '#FFD93D', '#FF8E53', '#C94C4C'],
  ocean: ['#0077B6', '#00B4D8', '#90E0EF', '#CAF0F8', '#03045E'],
  forest: ['#2D5A27', '#52B788', '#95D5B2', '#D8F3DC', '#1B4332'],
  neon: ['#FF00FF', '#00FFFF', '#FF3366', '#39FF14', '#FFD700'],
  pastel: ['#FFB5E8', '#B5DEFF', '#FFFFD1', '#D5AAFF', '#AFF8D8'],
  midnight: ['#0F172A', '#1E293B', '#334155', '#7C3AED', '#A78BFA'],
  autumn: ['#9B2226', '#AE2012', '#BB3E03', '#CA6702', '#EE9B00'],
  spring: ['#F0FFF4', '#C6F6D5', '#9AE6B4', '#68D391', '#48BB78'],
  candy: ['#FF69B4', '#FF85CB', '#FFA6DC', '#FFB8E7', '#FFD1F0'],
  earth: ['#5C4033', '#8B7355', '#C4A77D', '#DCD0C0', '#F5F5DC'],
  cyberpunk: ['#FF00FF', '#00FFFF', '#FF1493', '#7B00FF', '#00FF00'],
  vintage: ['#D4A373', '#FAEDCD', '#CCD5AE', '#E9EDC9', '#FEFAE0'],
  royal: ['#4A0080', '#6A00B8', '#8B00E8', '#B266FF', '#D9B3FF'],
  tropical: ['#FF6F61', '#6B5B95', '#88B04B', '#F7CAC9', '#92A8D1'],
  nordic: ['#E8E8E8', '#B0BEC5', '#78909C', '#546E7A', '#37474F'],
  fire: ['#FF0000', '#FF4500', '#FF6347', '#FF7F50', '#FFA07A'],
  ice: ['#E0FFFF', '#B0E0E6', '#87CEEB', '#00CED1', '#008B8B'],
  galaxy: ['#0B0C10', '#1F2833', '#3D5A80', '#98C1D9', '#E0FBFC'],
  coffee: ['#2C1810', '#4A3728', '#6F4E37', '#A67B5B', '#D4A574'],
  lavender: ['#E6E6FA', '#D8BFD8', '#DDA0DD', '#BA55D3', '#9932CC'],
  jeju: ['#0077B6', '#00B4D8', '#48CAE4', '#90E0EF', '#CAF0F8'],
  lime: ['#D9FF00', '#B8E600', '#99CC00', '#7AB300', '#5C9900'],
}

export function generateAITheme(prompt: string): string[] {
  const lowerPrompt = prompt.toLowerCase()
  
  // Check for exact or partial matches
  for (const [key, colors] of Object.entries(themePresets)) {
    if (lowerPrompt.includes(key)) {
      return colors
    }
  }
  
  // Semantic matching
  if (lowerPrompt.includes('warm') || lowerPrompt.includes('cozy')) {
    return themePresets.autumn
  }
  if (lowerPrompt.includes('cool') || lowerPrompt.includes('calm')) {
    return themePresets.ocean
  }
  if (lowerPrompt.includes('dark') || lowerPrompt.includes('night')) {
    return themePresets.midnight
  }
  if (lowerPrompt.includes('bright') || lowerPrompt.includes('vibrant')) {
    return themePresets.neon
  }
  if (lowerPrompt.includes('soft') || lowerPrompt.includes('gentle')) {
    return themePresets.pastel
  }
  if (lowerPrompt.includes('nature') || lowerPrompt.includes('green')) {
    return themePresets.forest
  }
  if (lowerPrompt.includes('blue') || lowerPrompt.includes('sea') || lowerPrompt.includes('water') || lowerPrompt.includes('island')) {
    return themePresets.ocean
  }
  if (lowerPrompt.includes('pink') || lowerPrompt.includes('sweet')) {
    return themePresets.candy
  }
  if (lowerPrompt.includes('professional') || lowerPrompt.includes('corporate')) {
    return themePresets.nordic
  }
  if (lowerPrompt.includes('space') || lowerPrompt.includes('star')) {
    return themePresets.galaxy
  }
  if (lowerPrompt.includes('city') || lowerPrompt.includes('urban')) {
    return themePresets.cyberpunk
  }
  
  // Default to a random theme
  const keys = Object.keys(themePresets)
  const randomKey = keys[Math.floor(Math.random() * keys.length)]
  return themePresets[randomKey]
}

export type AIThemeSource = 'ai' | 'preset'
export type AIThemeResult = {
  colors: string[]
  source: AIThemeSource
}

// Calls /api/ai-theme (Gemini) and falls back to themePresets on any failure.
export async function requestAITheme(prompt: string): Promise<AIThemeResult> {
  try {
    const res = await fetch('/api/ai-theme', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    })
    if (!res.ok) throw new Error(`status ${res.status}`)
    const data = (await res.json()) as { colors?: unknown }
    if (
      !Array.isArray(data.colors) ||
      data.colors.length < 5 ||
      !data.colors.every((c) => typeof c === 'string' && /^#[0-9A-Fa-f]{6}$/.test(c))
    ) {
      throw new Error('invalid colors')
    }
    return { colors: (data.colors as string[]).slice(0, 5), source: 'ai' }
  } catch {
    return { colors: generateAITheme(prompt), source: 'preset' }
  }
}

// Get contrast color for text (WCAG compliant)
export function getContrastColor(hex: string): string {
  const rgb = hexToRgb(hex)
  if (!rgb) return '#000000'
  // Calculate relative luminance using WCAG formula
  const sRGB = [rgb.r / 255, rgb.g / 255, rgb.b / 255].map(c => 
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  )
  const luminance = 0.2126 * sRGB[0] + 0.7152 * sRGB[1] + 0.0722 * sRGB[2]
  return luminance > 0.179 ? '#000000' : '#FFFFFF'
}

// Calculate contrast ratio (WCAG)
export function getContrastRatio(hex1: string, hex2: string): number {
  const getLuminance = (hex: string): number => {
    const rgb = hexToRgb(hex)
    if (!rgb) return 0
    const sRGB = [rgb.r / 255, rgb.g / 255, rgb.b / 255].map(c => 
      c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
    )
    return 0.2126 * sRGB[0] + 0.7152 * sRGB[1] + 0.0722 * sRGB[2]
  }
  
  const l1 = getLuminance(hex1)
  const l2 = getLuminance(hex2)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

// Parse color input
export type ColorFormat = 'hex' | 'rgb' | 'hsl' | 'hsb'

export function parseColorInput(input: string, format: ColorFormat): string | null {
  const trimmed = input.trim()
  
  switch (format) {
    case 'hex': {
      const hex = trimmed.startsWith('#') ? trimmed : `#${trimmed}`
      if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
        return hex.toUpperCase()
      }
      return null
    }
    case 'rgb': {
      const match = trimmed.match(/^(?:rgb\()?\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)?$/i)
      if (match) {
        const [, r, g, b] = match.map(Number)
        if (r <= 255 && g <= 255 && b <= 255) {
          return rgbToHex(r, g, b).toUpperCase()
        }
      }
      return null
    }
    case 'hsl': {
      const match = trimmed.match(/^(?:hsl\()?\s*(\d{1,3})\s*,\s*(\d{1,3})%?\s*,\s*(\d{1,3})%?\s*\)?$/i)
      if (match) {
        const [, h, s, l] = match.map(Number)
        if (h <= 360 && s <= 100 && l <= 100) {
          return hslToHex(h, s, l).toUpperCase()
        }
      }
      return null
    }
    case 'hsb': {
      const match = trimmed.match(/^(?:hsb\()?\s*(\d{1,3})\s*,\s*(\d{1,3})%?\s*,\s*(\d{1,3})%?\s*\)?$/i)
      if (match) {
        const [, h, s, b] = match.map(Number)
        if (h <= 360 && s <= 100 && b <= 100) {
          return hsbToHex(h, s, b).toUpperCase()
        }
      }
      return null
    }
  }
}

// Format color for display
export function formatColor(hex: string, format: ColorFormat): string {
  switch (format) {
    case 'hex':
      return hex.toUpperCase()
    case 'rgb': {
      const rgb = hexToRgb(hex)
      if (!rgb) return hex
      return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`
    }
    case 'hsl': {
      const hsl = hexToHsl(hex)
      if (!hsl) return hex
      return `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`
    }
    case 'hsb': {
      const hsb = hexToHsb(hex)
      if (!hsb) return hex
      return `hsb(${hsb.h}, ${hsb.s}%, ${hsb.b}%)`
    }
  }
}
