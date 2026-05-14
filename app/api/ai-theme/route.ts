import { GoogleGenAI, Type } from '@google/genai'
import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

const HEX_RE = /^#[0-9A-Fa-f]{6}$/

const buildPrompt = (input: string) => `You are a senior color designer. Generate a harmonious 5-color palette inspired by the following theme.

Theme: "${input}"

Rules:
- Return exactly 5 colors as 6-digit hex codes (e.g., "#1A2B3C").
- Mix light, mid, and dark tones for balance.
- Colors must feel cohesive and aesthetically pleasing.
- Output uppercase hex with a leading '#'.`

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'GEMINI_API_KEY is not configured' }, { status: 500 })
  }

  let prompt: string
  try {
    const body = (await request.json()) as { prompt?: unknown }
    if (typeof body.prompt !== 'string' || !body.prompt.trim()) {
      return NextResponse.json({ error: 'Missing prompt' }, { status: 400 })
    }
    prompt = body.prompt.trim().slice(0, 200)
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  try {
    const ai = new GoogleGenAI({ apiKey })
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: buildPrompt(prompt),
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            colors: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['colors'],
        },
        temperature: 0.9,
      },
    })

    const text = response.text
    if (!text) {
      return NextResponse.json({ error: 'Empty AI response' }, { status: 502 })
    }

    const parsed = JSON.parse(text) as { colors?: unknown }
    const colors = Array.isArray(parsed.colors)
      ? parsed.colors.filter((c): c is string => typeof c === 'string' && HEX_RE.test(c))
      : []

    if (colors.length < 5) {
      return NextResponse.json({ error: 'Invalid palette returned' }, { status: 502 })
    }

    return NextResponse.json({ colors: colors.slice(0, 5) })
  } catch (err) {
    console.error('[ai-theme] generation failed', err)
    return NextResponse.json({ error: 'AI generation failed' }, { status: 500 })
  }
}
