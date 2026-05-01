# LifeGuide AI

An AI-powered assistant that helps individuals and businesses with four core areas:

- **Decision Making** — Structured guidance for personal and professional decisions
- **Mental Health** — Empathetic support and coping strategies
- **Motivation & Growth** — Goal-setting, habits, and mindset coaching
- **Daily Devotions** — Faith-based reflections, scripture, and prayer

Designed for use via the web, with a mobile-first chat interface suited for WhatsApp-style conversations.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start |
| Frontend | React 19, TanStack Router v1 |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 + custom CSS |
| AI | TanStack AI (multi-provider: Anthropic, OpenAI, Gemini, Ollama) |
| Language | TypeScript 5.7 (strict) |
| Deployment | Netlify |

## Getting Started

### Prerequisites

- Node.js v18+
- At least one AI provider API key (see below)

### Install

```bash
npm install
```

### Environment Variables

Create a `.env` file in the project root with one or more of:

```
ANTHROPIC_API_KEY=...
OPENAI_API_KEY=...
GOOGLE_GENERATIVE_AI_API_KEY=...
OLLAMA_BASE_URL=...     # for local Ollama
```

The app uses the first available provider in the order listed above.

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build for Production

```bash
npm run build
```

## Deployment

The project is configured for Netlify. Push to your connected branch and Netlify will build and deploy automatically using the settings in `netlify.toml`.
