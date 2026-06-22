import { useState, useEffect } from 'react'
import { chatAPI, diseaseAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { FiMessageSquare, FiTrash2, FiBookOpen, FiExternalLink } from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import i18n from '../i18n'

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [sessions, setSessions] = useState([])
  const [articles, setArticles] = useState([])
  const [loadingSessions, setLoadingSessions] = useState(true)

  useEffect(() => {
    chatAPI.getHistory().then((res) => setSessions(res.data)).catch(() => {}).finally(() => setLoadingSessions(false))
    diseaseAPI.listArticles(i18n.language).then((res) => setArticles(res.data)).catch(() => {})
  }, [])

  const deleteSession = async (id) => {
    try {
      await chatAPI.deleteSession(id)
      setSessions((prev) => prev.filter((s) => s.session_id !== id))
      toast.success('Conversation deleted')
    } catch {
      toast.error('Failed to delete')
    }
  }

  const openSession = (id) => {
    navigate(`/chat?session=${id}`)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white mb-6">
        <h1 className="text-2xl font-bold">Welcome back, {user?.name}</h1>
        <p className="text-blue-100 mt-1">Your personal health dashboard</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="bg-white/20 rounded-xl p-3">
            <p className="text-sm text-blue-100">Total Conversations</p>
            <p className="text-2xl font-bold">{sessions.length}</p>
          </div>
          <div className="bg-white/20 rounded-xl p-3">
            <p className="text-sm text-blue-100">Language</p>
            <p className="text-2xl font-bold uppercase">{user?.language || 'EN'}</p>
          </div>
        </div>
      </div>

      {/* Chat history */}
      <div className="card mb-6">
        <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <FiMessageSquare /> Chat History
        </h2>
        {loadingSessions ? (
          <p className="text-gray-500 text-sm">Loading...</p>
        ) : sessions.length === 0 ? (
          <p className="text-gray-500 text-sm">No conversations yet. <a href="/chat" className="text-blue-600">Start chatting!</a></p>
        ) : (
          <div className="space-y-2">
            {sessions.map((s) => {
              const lastMsg = s.messages?.[s.messages.length - 1]
              return (
                <div key={s.session_id} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:bg-gray-50">
                  <div className="flex-1 min-w-0 cursor-pointer" onClick={() => openSession(s.session_id)}>
                    <p className="text-sm text-gray-700 truncate">
                      {lastMsg?.content?.slice(0, 80) || 'Conversation'}...
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(s.updated_at).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteSession(s.session_id)}
                    className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <FiTrash2 size={15} />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Health resources */}
      <div className="card">
        <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <FiBookOpen /> Health Resources
        </h2>
        {articles.length === 0 ? (
          <div className="space-y-2">
            {[
              { title: 'COVID-19 Guidelines', source: 'MoHFW', url: 'https://mohfw.gov.in' },
              { title: 'National Health Portal', source: 'NHP India', url: 'https://nhp.gov.in' },
              { title: 'WHO Health Topics', source: 'WHO', url: 'https://who.int' },
              { title: 'ICMR Research', source: 'ICMR', url: 'https://icmr.gov.in' },
            ].map((r, i) => (
              <a key={i} href={r.url} target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors"
              >
                <div>
                  <p className="text-sm font-medium text-gray-800">{r.title}</p>
                  <p className="text-xs text-gray-500">{r.source}</p>
                </div>
                <FiExternalLink className="text-gray-400" size={15} />
              </a>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {articles.map((a) => (
              <div key={a.id} className="p-3 rounded-lg border border-gray-100">
                <p className="font-medium text-gray-800 text-sm">{a.title}</p>
                <p className="text-gray-600 text-sm mt-1 line-clamp-2">{a.content}</p>
                <p className="text-xs text-gray-400 mt-1">{a.source}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
