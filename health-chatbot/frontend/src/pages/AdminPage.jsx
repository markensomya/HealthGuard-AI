import { useState, useEffect } from 'react'
import { adminAPI, diseaseAPI } from '../services/api'
import { FiUsers, FiMessageSquare, FiActivity, FiBook, FiPlus, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-800">{value ?? '—'}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  )
}

export default function AdminPage() {
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [tab, setTab] = useState('overview')
  const [diseases, setDiseases] = useState([])
  const [showDiseaseForm, setShowDiseaseForm] = useState(false)
  const [form, setForm] = useState({ name: '', category: 'infectious', symptoms: '', causes: '', prevention: '', treatment: '', sources: '' })

  useEffect(() => {
    adminAPI.stats().then((res) => setStats(res.data)).catch(() => {})
    adminAPI.users().then((res) => setUsers(res.data)).catch(() => {})
    diseaseAPI.list().then((res) => setDiseases(res.data)).catch(() => {})
  }, [])

  const createDisease = async (e) => {
    e.preventDefault()
    try {
      await diseaseAPI.create({
        name: form.name,
        category: form.category,
        symptoms: form.symptoms.split('\n').filter(Boolean),
        causes: form.causes.split('\n').filter(Boolean),
        prevention: form.prevention.split('\n').filter(Boolean),
        treatment: form.treatment.split('\n').filter(Boolean),
        sources: form.sources.split(',').map((s) => s.trim()).filter(Boolean),
      })
      toast.success('Disease created')
      setShowDiseaseForm(false)
      diseaseAPI.list().then((res) => setDiseases(res.data))
    } catch {
      toast.error('Failed to create disease')
    }
  }

  const deleteDisease = async (id) => {
    await diseaseAPI.delete(id)
    setDiseases((prev) => prev.filter((d) => d.id !== id))
    toast.success('Deleted')
  }

  const TABS = [
    { key: 'overview', label: 'Overview' },
    { key: 'diseases', label: 'Diseases' },
    { key: 'users', label: 'Users' },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Admin Panel</h1>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {TABS.map(({ key, label }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === key ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard icon={FiUsers} label="Total Users" value={stats?.total_users} color="bg-blue-500" />
          <StatCard icon={FiMessageSquare} label="Chat Sessions" value={stats?.total_chat_sessions} color="bg-purple-500" />
          <StatCard icon={FiActivity} label="Total Messages" value={stats?.total_messages} color="bg-green-500" />
          <StatCard icon={FiBook} label="Diseases" value={stats?.total_diseases} color="bg-orange-500" />
          <StatCard icon={FiBook} label="Articles" value={stats?.total_articles} color="bg-teal-500" />
          <StatCard icon={FiUsers} label="Active Users (7d)" value={stats?.active_users_7days} color="bg-red-500" />
        </div>
      )}

      {tab === 'diseases' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-gray-800">Manage Diseases</h2>
            <button onClick={() => setShowDiseaseForm(!showDiseaseForm)} className="btn-primary flex items-center gap-1">
              <FiPlus /> Add Disease
            </button>
          </div>

          {showDiseaseForm && (
            <form onSubmit={createDisease} className="card mb-4 space-y-3">
              <h3 className="font-medium text-gray-800">New Disease</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-gray-600">Name</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input mt-1" required />
                </div>
                <div>
                  <label className="text-sm text-gray-600">Category</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input mt-1">
                    <option value="infectious">Infectious</option>
                    <option value="vector-borne">Vector-borne</option>
                    <option value="chronic">Chronic</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              {['symptoms', 'causes', 'prevention', 'treatment'].map((field) => (
                <div key={field}>
                  <label className="text-sm text-gray-600 capitalize">{field} (one per line)</label>
                  <textarea
                    value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                    rows={3} className="input mt-1" required
                  />
                </div>
              ))}
              <div>
                <label className="text-sm text-gray-600">Sources (comma separated)</label>
                <input value={form.sources} onChange={(e) => setForm({ ...form, sources: e.target.value })} className="input mt-1" />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn-primary">Save</button>
                <button type="button" onClick={() => setShowDiseaseForm(false)} className="btn-secondary">Cancel</button>
              </div>
            </form>
          )}

          <div className="space-y-2">
            {diseases.map((d) => (
              <div key={d.id} className="card flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800">{d.name}</p>
                  <p className="text-sm text-gray-500 capitalize">{d.category} • {d.symptoms?.length} symptoms</p>
                </div>
                <button onClick={() => deleteDisease(d.id)} className="p-1.5 text-gray-400 hover:text-red-500 transition-colors">
                  <FiTrash2 />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2 px-3 text-gray-600">Name</th>
                <th className="text-left py-2 px-3 text-gray-600">Email</th>
                <th className="text-left py-2 px-3 text-gray-600">Role</th>
                <th className="text-left py-2 px-3 text-gray-600">Language</th>
                <th className="text-left py-2 px-3 text-gray-600">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-2 px-3 font-medium">{u.name}</td>
                  <td className="py-2 px-3 text-gray-600">{u.email}</td>
                  <td className="py-2 px-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-2 px-3 uppercase">{u.language}</td>
                  <td className="py-2 px-3 text-gray-500">{new Date(u.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
