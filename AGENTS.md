# AGENTS.md

## Project Overview

**LifeGuide AI** is a web chatbot that helps users with decision-making, mental health, motivation, and daily devotions. It is built on TanStack Start (React 19 + TanStack Router v1 + Vite 7), deployed on Netlify, and uses a multi-provider AI backend (Anthropic → OpenAI → Gemini → Ollama fallback chain).

## Directory Structure

```
src/
├── lib/
│   ├── ai-hook.ts          # useAIChat hook — wraps TanStack AI's useChat with SSE to /api/chat
│   └── weather-tools.ts    # Legacy weather tool (unused by LifeGuide; safe to delete)
├── routes/
│   ├── __root.tsx          # HTML shell, page <title>, global styles import
│   ├── api.chat.ts         # POST /api/chat — multi-provider AI handler + system prompt
│   └── index.tsx           # Home route — full chat UI (empty state, messages, input dock)
├── router.tsx              # TanStack Router setup with scroll restoration
└── styles.css              # Tailwind 4 imports + all custom CSS (design tokens, components)
```

## Key Architecture Decisions

### AI Provider Fallback
`src/routes/api.chat.ts` selects the provider at runtime based on which API key is set:
1. `ANTHROPIC_API_KEY` → `claude-haiku-4-5`
2. `OPENAI_API_KEY` → `gpt-4o`
3. `GOOGLE_GENERATIVE_AI_API_KEY` → `gemini-2.0-flash-exp`
4. Fallback → Ollama `mistral:7b` (requires local Ollama server)

No tools are currently registered (`tools: []`). Adding tools follows the TanStack AI pattern — define in `src/lib/`, import in `api.chat.ts`, and add to the `tools` array.

### System Prompt
The LifeGuide AI system prompt lives at the top of `src/routes/api.chat.ts` in `SYSTEM_PROMPT`. It defines the four topic areas, tone guidelines, and mobile-readability instructions. Edit this constant to change the assistant's behavior.

### Styling
All custom CSS is in `src/styles.css`. Design tokens are declared as CSS custom properties at `:root`. Class names follow a flat BEM-lite convention (e.g., `.bubble-ai`, `.input-dock`, `.suggestion-chip`). Tailwind utilities are used sparingly — prefer custom classes for components.

### Fonts
Google Fonts loaded via `@import` in `styles.css`: **Lora** (serif display) + **DM Sans** (body). If working offline or optimizing, self-host these or swap to system fonts.

## Conventions

- **TypeScript strict mode** — all files under `src/` must pass strict checks.
- **`@/` path alias** — maps to `src/`. Use `@/lib/...`, `@/routes/...`, etc.
- **No comments** unless the WHY is non-obvious.
- **File-based routing** — new pages go in `src/routes/` following TanStack Router conventions.
- **API endpoints** — named `api.*.ts` in `src/routes/` (e.g., `api.chat.ts` → `/api/chat`).
- **State** — local React hooks. Add Zustand only if global state is genuinely needed.

## Adding New Features

- **New AI tool**: add to `src/lib/`, import in `api.chat.ts`, add to `tools: []`.
- **New page**: add `src/routes/my-page.tsx` with `createFileRoute('/my-page')`.
- **New API route**: add `src/routes/api.my-endpoint.ts` with a server handler.
- **Persistent data**: use Netlify Blobs or Netlify Database — no in-memory stores.

## Environment Variables

| Variable | Provider |
|----------|----------|
| `ANTHROPIC_API_KEY` | Anthropic Claude |
| `OPENAI_API_KEY` | OpenAI GPT-4o |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Google Gemini |
| `OLLAMA_BASE_URL` | Local Ollama |
