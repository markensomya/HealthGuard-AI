import { useState, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { chatAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import ChatBubble from '../components/Chat/ChatBubble'
import ChatInput from '../components/Chat/ChatInput'
import toast from 'react-hot-toast'
import i18n from '../i18n'

const QUICK_QUESTIONS = [
  'What are COVID-19 symptoms?',
  'How to prevent Dengue?',
  'What is Malaria treatment?',
  'Diabetes diet tips',
  'Signs of high blood pressure?',
]

export default function ChatPage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hello ${user?.name}! I'm HealthGuard AI, your AI public health assistant. I can answer questions about COVID-19, Dengue, Malaria, Tuberculosis, Diabetes, Hypertension, and more. How can I help you today?\n\n🚨 For emergencies, call 112.`,
    },
  ])
  const [loading, setLoading] = useState(false)
  const [sessionId, setSessionId] = useState(null)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text) => {
    const userMsg = { role: 'user', content: text }
    setMessages((prev) => [...prev, userMsg])
    setLoading(true)

    try {
      const res = await chatAPI.sendMessage(text, i18n.language, sessionId)
      const data = res.data
      setSessionId(data.session_id)
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply,
          sources: data.sources,
          is_misinformation: data.is_misinformation,
          misinformation_note: data.misinformation_note,
        },
      ])
    } catch (err) {
      toast.error('Failed to get response. Please try again.')
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-56px)]">
      {/* Quick questions */}
      <div className="bg-blue-50 border-b border-blue-100 px-4 py-2 overflow-x-auto flex gap-2">
        {QUICK_QUESTIONS.map((q) => (
          <button
            key={q}
            onClick={() => sendMessage(q)}
            disabled={loading}
            className="text-xs bg-white border border-blue-200 text-blue-700 px-3 py-1.5 rounded-full whitespace-nowrap hover:bg-blue-50 transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 max-w-4xl mx-auto w-full">
        {messages.map((msg, i) => (
          <ChatBubble key={i} message={msg} />
        ))}
        {loading && (
          <div className="flex justify-start mb-3">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold mr-2">AI</div>
            <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <ChatInput onSend={sendMessage} disabled={loading} language={i18n.language} />
    </div>
  )
}
