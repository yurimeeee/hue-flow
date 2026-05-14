'use client'

import { useState, useEffect, useCallback } from 'react'

export interface SavedPalette {
  id: string
  name: string
  colors: string[]
  type: 'harmony' | 'ai' | 'gradient'
  createdAt: number
}

export interface SavedGradient {
  id: string
  colors: string[]
  angle: number
  css: string
  createdAt: number
}

const PALETTES_KEY = 'hueflow-palettes'
const GRADIENTS_KEY = 'hueflow-gradients'

export function usePalettes() {
  const [palettes, setPalettes] = useState<SavedPalette[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(PALETTES_KEY)
      if (stored) {
        setPalettes(JSON.parse(stored))
      }
    } catch {
      console.error('Failed to load palettes')
    }
    setIsLoaded(true)
  }, [])

  const savePalette = useCallback((palette: Omit<SavedPalette, 'id' | 'createdAt'>) => {
    const newPalette: SavedPalette = {
      ...palette,
      id: crypto.randomUUID(),
      createdAt: Date.now()
    }
    setPalettes(prev => {
      const updated = [newPalette, ...prev]
      localStorage.setItem(PALETTES_KEY, JSON.stringify(updated))
      return updated
    })
    return newPalette
  }, [])

  const deletePalette = useCallback((id: string) => {
    setPalettes(prev => {
      const updated = prev.filter(p => p.id !== id)
      localStorage.setItem(PALETTES_KEY, JSON.stringify(updated))
      return updated
    })
  }, [])

  const isPaletteSaved = useCallback((colors: string[]) => {
    return palettes.some(p => 
      p.colors.length === colors.length && 
      p.colors.every((c, i) => c.toLowerCase() === colors[i].toLowerCase())
    )
  }, [palettes])

  return { palettes, savePalette, deletePalette, isPaletteSaved, isLoaded }
}

export function useGradients() {
  const [gradients, setGradients] = useState<SavedGradient[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(GRADIENTS_KEY)
      if (stored) {
        setGradients(JSON.parse(stored))
      }
    } catch {
      console.error('Failed to load gradients')
    }
    setIsLoaded(true)
  }, [])

  const saveGradient = useCallback((gradient: Omit<SavedGradient, 'id' | 'createdAt'>) => {
    const newGradient: SavedGradient = {
      ...gradient,
      id: crypto.randomUUID(),
      createdAt: Date.now()
    }
    setGradients(prev => {
      const updated = [newGradient, ...prev]
      localStorage.setItem(GRADIENTS_KEY, JSON.stringify(updated))
      return updated
    })
    return newGradient
  }, [])

  const deleteGradient = useCallback((id: string) => {
    setGradients(prev => {
      const updated = prev.filter(g => g.id !== id)
      localStorage.setItem(GRADIENTS_KEY, JSON.stringify(updated))
      return updated
    })
  }, [])

  return { gradients, saveGradient, deleteGradient, isLoaded }
}
