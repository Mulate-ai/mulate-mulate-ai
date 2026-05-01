import { useEffect, useRef, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Send, Square } from 'lucide-react'
import { Streamdown } from 'streamdown'

import { useAIChat } from '@/lib/ai-hook'
import type { ChatMessages } from '@/lib/ai-hook'

const SUGGESTION_CHIPS = [
  { label: 'Daily Devotion', prompt: 'Give me an uplifting daily devotion for today.' },
  { label: 'Business Decision', prompt: 'Help me think through an important business decision.' },
  { label: 'Overcome Anxiety', prompt: 'I\'m feeling anxious and overwhelmed. Can you help?' },
  { label: 'Stay Motivated', prompt: 'I\'ve been struggling to stay motivated. Help me reconnect with my purpose.' },
]

const TOPIC_BADGES = [
  { label: 'Decisions', color: 'badge-decision' },
  { label: 'Mental Health', color: 'badge-health' },
  { label: 'Motivation', color: 'badge-motivation' },
  { label: 'Devotions', color: 'badge-devotion' },
]

function EmptyState({ onChipClick }: { onChipClick: (prompt: string) => void }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-12">
      <div className="lifeguide-emblem">
        <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="30" cy="30" r="28" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
          <path d="M30 14C30 14 22 20 22 28C22 32.418 25.582 36 30 36C34.418 36 38 32.418 38 28C38 20 30 14 30 14Z" fill="currentColor" opacity="0.8" />
          <path d="M26 36L24 46H36L34 36" fill="currentColor" opacity="0.5" />
          <circle cx="30" cy="28" r="4" fill="white" opacity="0.9" />
        </svg>
      </div>

      <h1 className="lifeguide-title">LifeGuide AI</h1>
      <p className="lifeguide-subtitle">
        Your compassionate companion for clarity, growth, and faith
      </p>

      <div className="topic-badges">
        {TOPIC_BADGES.map((b) => (
          <span key={b.label} className={`topic-badge ${b.color}`}>{b.label}</span>
        ))}
      </div>

      <p className="suggestion-label">Try asking about</p>
      <div className="suggestion-grid">
        {SUGGESTION_CHIPS.map((chip) => (
          <button
            key={chip.label}
            className="suggestion-chip"
            onClick={() => onChipClick(chip.prompt)}
          >
            {chip.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function Messages({ messages }: { messages: ChatMessages }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
    }
  }, [messages])

  return (
    <div ref={containerRef} className="flex-1 overflow-y-auto min-h-0 messages-scroll">
      <div className="messages-inner">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`message-row ${message.role === 'user' ? 'message-user' : 'message-assistant'}`}
          >
            {message.role === 'assistant' && (
              <div className="avatar-ai">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
                  <path d="M12 3C12 3 8 6.5 8 10C8 12.209 9.791 14 12 14C14.209 14 16 12.209 16 10C16 6.5 12 3 12 3Z" fill="currentColor" />
                  <path d="M10 14L9 21H15L14 14" fill="currentColor" opacity="0.6" />
                </svg>
              </div>
            )}
            <div className={`bubble ${message.role === 'user' ? 'bubble-user' : 'bubble-ai'}`}>
              {message.parts.map((part, i) => {
                if (part.type === 'text' && part.content) {
                  return (
                    <div key={i} className="bubble-content prose prose-sm max-w-none">
                      <Streamdown>{part.content}</Streamdown>
                    </div>
                  )
                }
                return null
              })}
            </div>
            {message.role === 'user' && (
              <div className="avatar-user">U</div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function Home() {
  const [input, setInput] = useState('')
  const { messages, sendMessage, isLoading, stop } = useAIChat()

  const handleChip = (prompt: string) => {
    sendMessage(prompt)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim()) {
      sendMessage(input)
      setInput('')
    }
  }

  return (
    <div className="chat-shell">
      {messages.length === 0 ? (
        <EmptyState onChipClick={handleChip} />
      ) : (
        <Messages messages={messages} />
      )}

      <div className="input-dock">
        <div className="input-dock-inner">
          {isLoading && (
            <div className="stop-row">
              <button onClick={stop} className="stop-btn">
                <Square className="w-3.5 h-3.5 fill-current" />
                Stop generating
              </button>
            </div>
          )}
          <form onSubmit={handleSubmit} className="input-form">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Share what's on your mind..."
              className="chat-input"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="send-btn"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <p className="input-disclaimer">
            LifeGuide AI offers guidance and support — not a substitute for professional medical or legal advice.
          </p>
        </div>
      </div>
    </div>
  )
}

export const Route = createFileRoute('/')({
  component: Home,
})
