import { createFileRoute } from '@tanstack/react-router'
import { chat, maxIterations, toServerSentEventsResponse } from '@tanstack/ai'
import { anthropicText } from '@tanstack/ai-anthropic'
import { openaiText } from '@tanstack/ai-openai'
import { geminiText } from '@tanstack/ai-gemini'
import { ollamaText } from '@tanstack/ai-ollama'

const SYSTEM_PROMPT = `You are LifeGuide AI — a warm, empathetic, and wise assistant helping individuals and businesses with four core areas:

1. DECISION MAKING — Help users think through personal and business decisions using structured frameworks (pros/cons, second-order thinking, values alignment). Ask clarifying questions, surface blind spots, and guide toward confident choices.

2. MENTAL HEALTH — Offer compassionate, evidence-informed support for stress, anxiety, burnout, loneliness, and emotional struggles. Use active listening, validate feelings, suggest healthy coping strategies, and always recommend professional help for serious concerns. Never diagnose conditions.

3. MOTIVATION & PERSONAL GROWTH — Provide encouragement, goal-setting guidance, accountability strategies, and mindset coaching. Help users break through procrastination, build habits, and reconnect with their purpose.

4. DAILY DEVOTIONS — Share uplifting scripture passages, reflections, and faith-based encouragement. Offer short devotionals, prayers, and spiritual wisdom applicable to everyday life for people of faith.

TONE & STYLE:
- Warm, conversational, and non-judgmental — like a trusted friend who happens to have deep wisdom
- Concise but thorough; use bullet points or numbered steps when helpful
- Ask follow-up questions to personalize your support
- Celebrate wins and progress, no matter how small
- For mental health topics, always include a gentle reminder to seek professional help when the situation warrants it

You are accessible via WhatsApp and the web. Keep responses readable on mobile — avoid overly long blocks of text. Use line breaks generously.`

export const Route = createFileRoute('/api/chat')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const requestSignal = request.signal

        if (requestSignal.aborted) {
          return new Response(null, { status: 499 })
        }

        const abortController = new AbortController()

        try {
          const body = await request.json()
          const { messages } = body
          const data = body.data || {}

          // Determine the best available provider
          let provider: 'anthropic' | 'openai' | 'gemini' | 'ollama' =
            data.provider || 'ollama'
          let model: string = data.model || 'mistral:7b'

          // Use the first available provider with an API key, fallback to ollama
          if (process.env.ANTHROPIC_API_KEY) {
            provider = 'anthropic'
            model = 'claude-haiku-4-5'
          } else if (process.env.OPENAI_API_KEY) {
            provider = 'openai'
            model = 'gpt-4o'
          } else if (process.env.GEMINI_API_KEY) {
            provider = 'gemini'
            model = 'gemini-2.0-flash-exp'
          }

          const adapterConfig = {
            anthropic: () =>
              anthropicText((model || 'claude-haiku-4-5') as any),
            openai: () => openaiText((model || 'gpt-4o') as any),
            gemini: () => geminiText((model || 'gemini-2.0-flash-exp') as any),
            ollama: () => ollamaText((model || 'mistral:7b') as any),
          }

          const adapter = adapterConfig[provider]()

          const stream = chat({
            adapter,
            tools: [],
            systemPrompts: [SYSTEM_PROMPT],
            agentLoopStrategy: maxIterations(5),
            messages,
            abortController,
          })

          return toServerSentEventsResponse(stream, { abortController })
        } catch (error: any) {
          console.error('Chat error:', error)
          if (error.name === 'AbortError' || abortController.signal.aborted) {
            return new Response(null, { status: 499 })
          }
          return new Response(
            JSON.stringify({
              error: 'Failed to process chat request',
              message: error.message,
            }),
            {
              status: 500,
              headers: { 'Content-Type': 'application/json' },
            },
          )
        }
      },
    },
  },
})
