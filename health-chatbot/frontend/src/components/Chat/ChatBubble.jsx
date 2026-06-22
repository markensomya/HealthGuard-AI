import { FiAlertTriangle, FiExternalLink } from 'react-icons/fi'
import { voiceAPI } from '../../services/api'

export default function ChatBubble({ message }) {
  const isUser = message.role === 'user'

  const playTTS = async () => {
    try {
      const res = await voiceAPI.tts(message.content, 'en')
      const url = URL.createObjectURL(res.data)
      const audio = new Audio(url)
      audio.play()
    } catch (e) {
      console.error('TTS error', e)
    }
  }

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-3`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold mr-2 flex-shrink-0 mt-1">
          AI
        </div>
      )}
      <div className={`max-w-[80%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div
          className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
            isUser
              ? 'bg-blue-600 text-white rounded-tr-sm'
              : 'bg-white border border-gray-200 text-gray-800 rounded-tl-sm shadow-sm'
          }`}
        >
          {message.content}
        </div>

        {message.is_misinformation && (
          <div className="flex items-start gap-1.5 bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-xs text-red-700 max-w-full">
            <FiAlertTriangle className="flex-shrink-0 mt-0.5" />
            <span>{message.misinformation_note}</span>
          </div>
        )}

        {message.sources?.length > 0 && !isUser && (
          <div className="flex gap-2 text-xs text-gray-400">
            {message.sources.map((s, i) => (
              <span key={i} className="flex items-center gap-0.5">
                <FiExternalLink size={10} />{s}
              </span>
            ))}
          </div>
        )}

        {!isUser && (
          <button
            onClick={playTTS}
            className="text-xs text-gray-400 hover:text-blue-500 transition-colors"
            title="Listen"
          >
            🔊 Listen
          </button>
        )}
      </div>
    </div>
  )
}
