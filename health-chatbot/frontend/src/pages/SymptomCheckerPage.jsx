import { useState } from 'react'
import { chatAPI } from '../services/api'
import { FiPlus, FiX, FiAlertCircle } from 'react-icons/fi'
import toast from 'react-hot-toast'
import i18n from '../i18n'

const COMMON_SYMPTOMS = [
  'Fever', 'Cough', 'Headache', 'Fatigue', 'Nausea', 'Vomiting',
  'Body ache', 'Rash', 'Shortness of breath', 'Chest pain',
  'Loss of taste', 'Loss of smell', 'Diarrhea', 'Chills', 'Joint pain',
]

export default function SymptomCheckerPage() {
  const [selected, setSelected] = useState([])
  const [custom, setCustom] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('male')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const toggleSymptom = (s) => {
    setSelected((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s])
  }

  const addCustom = () => {
    const s = custom.trim()
    if (s && !selected.includes(s)) {
      setSelected((prev) => [...prev, s])
      setCustom('')
    }
  }

  const checkSymptoms = async () => {
    if (selected.length < 1) {
      toast.error('Please select at least one symptom')
      return
    }
    setLoading(true)
    try {
      const res = await chatAPI.checkSymptoms(selected, age ? parseInt(age) : null, gender, i18n.language)
      setResult(res.data)
    } catch {
      toast.error('Failed to check symptoms. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const likelihoodColor = (l) => {
    if (l === 'high') return 'bg-red-100 text-red-700 border-red-200'
    if (l === 'medium') return 'bg-yellow-100 text-yellow-700 border-yellow-200'
    return 'bg-green-100 text-green-700 border-green-200'
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Symptom Checker</h1>
      <p className="text-gray-500 text-sm mb-6">Select your symptoms to find possible conditions.</p>

      {/* Patient info */}
      <div className="card mb-4 flex gap-4">
        <div className="flex-1">
          <label className="text-sm font-medium text-gray-700">Age</label>
          <input
            type="number" value={age} onChange={(e) => setAge(e.target.value)}
            placeholder="e.g., 35"
            className="input mt-1"
          />
        </div>
        <div className="flex-1">
          <label className="text-sm font-medium text-gray-700">Gender</label>
          <select value={gender} onChange={(e) => setGender(e.target.value)} className="input mt-1">
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      {/* Common symptoms */}
      <div className="card mb-4">
        <h2 className="font-medium text-gray-700 mb-3">Common Symptoms</h2>
        <div className="flex flex-wrap gap-2">
          {COMMON_SYMPTOMS.map((s) => (
            <button
              key={s}
              onClick={() => toggleSymptom(s)}
              className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                selected.includes(s)
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Custom symptom */}
      <div className="card mb-4">
        <h2 className="font-medium text-gray-700 mb-3">Add Custom Symptom</h2>
        <div className="flex gap-2">
          <input
            value={custom} onChange={(e) => setCustom(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addCustom()}
            placeholder="Type a symptom..."
            className="input flex-1"
          />
          <button onClick={addCustom} className="btn-primary flex items-center gap-1">
            <FiPlus /> Add
          </button>
        </div>
      </div>

      {/* Selected symptoms */}
      {selected.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {selected.map((s) => (
            <span key={s} className="flex items-center gap-1 bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full text-sm">
              {s}
              <button onClick={() => toggleSymptom(s)}><FiX size={14} /></button>
            </span>
          ))}
        </div>
      )}

      <button
        onClick={checkSymptoms}
        disabled={loading || selected.length === 0}
        className="btn-primary w-full py-3 text-base"
      >
        {loading ? 'Analyzing...' : 'Check Symptoms'}
      </button>

      {/* Results */}
      {result && (
        <div className="mt-6 space-y-4">
          {/* Disclaimer */}
          <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
            <FiAlertCircle className="flex-shrink-0 mt-0.5" size={18} />
            <p>{result.disclaimer}</p>
          </div>

          {/* Conditions */}
          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-3">Possible Conditions</h2>
            <div className="space-y-3">
              {result.possible_conditions.map((c, i) => (
                <div key={i} className="border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-gray-800">{c.condition}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${likelihoodColor(c.likelihood)}`}>
                      {c.likelihood} likelihood
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{c.explanation}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-3">Recommendations</h2>
            <ul className="space-y-2">
              {result.recommendations.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                  <span className="text-blue-500 mt-0.5">•</span>{r}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
