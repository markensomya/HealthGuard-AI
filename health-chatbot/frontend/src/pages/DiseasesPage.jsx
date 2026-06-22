import { useState, useEffect } from 'react'
import { diseaseAPI } from '../services/api'
import { FiChevronDown, FiChevronUp } from 'react-icons/fi'

const DISEASE_ICONS = {
  'COVID-19': '🦠', Dengue: '🦟', Malaria: '🦟', Tuberculosis: '🫁',
  Diabetes: '💉', Hypertension: '❤️',
}

function DiseaseCard({ disease }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="card cursor-pointer" onClick={() => setOpen(!open)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{DISEASE_ICONS[disease.name] || '🏥'}</span>
          <div>
            <h3 className="font-semibold text-gray-800">{disease.name}</h3>
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full capitalize">{disease.category}</span>
          </div>
        </div>
        {open ? <FiChevronUp /> : <FiChevronDown />}
      </div>

      {open && (
        <div className="mt-4 space-y-3 border-t border-gray-100 pt-4">
          {[
            { label: 'Symptoms', data: disease.symptoms, color: 'text-red-700 bg-red-50' },
            { label: 'Causes', data: disease.causes, color: 'text-orange-700 bg-orange-50' },
            { label: 'Prevention', data: disease.prevention, color: 'text-green-700 bg-green-50' },
            { label: 'Treatment', data: disease.treatment, color: 'text-blue-700 bg-blue-50' },
          ].map(({ label, data, color }) => (
            <div key={label}>
              <h4 className={`text-sm font-semibold px-2 py-0.5 rounded inline-block mb-2 ${color}`}>{label}</h4>
              <ul className="space-y-1">
                {data.map((item, i) => (
                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                    <span className="text-gray-400 mt-1">•</span>{item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {disease.sources?.length > 0 && (
            <p className="text-xs text-gray-400">Sources: {disease.sources.join(', ')}</p>
          )}
        </div>
      )}
    </div>
  )
}

// Default diseases when DB is empty
const DEFAULT_DISEASES = [
  {
    id: '1', name: 'COVID-19', category: 'infectious',
    symptoms: ['Fever', 'Dry cough', 'Fatigue', 'Loss of taste/smell', 'Shortness of breath'],
    causes: ['SARS-CoV-2 virus', 'Close contact with infected person', 'Airborne transmission'],
    prevention: ['Vaccination', 'Wear masks', 'Maintain social distancing', 'Hand hygiene', 'Ventilation'],
    treatment: ['Rest and hydration', 'Paracetamol for fever', 'Oxygen for severe cases', 'Antiviral medications'],
    sources: ['WHO', 'MoHFW India'],
  },
  {
    id: '2', name: 'Dengue', category: 'vector-borne',
    symptoms: ['High fever (104°F)', 'Severe headache', 'Pain behind eyes', 'Joint/muscle pain', 'Rash'],
    causes: ['Dengue virus', 'Bite of infected Aedes mosquito', 'Stagnant water breeding sites'],
    prevention: ['Eliminate stagnant water', 'Use mosquito repellents', 'Wear full-sleeve clothes', 'Bed nets'],
    treatment: ['Rest and hydration', 'Paracetamol (avoid aspirin)', 'Platelet monitoring', 'Hospitalization if severe'],
    sources: ['WHO', 'NVBDCP India'],
  },
  {
    id: '3', name: 'Malaria', category: 'vector-borne',
    symptoms: ['Fever with chills', 'Sweating', 'Headache', 'Nausea', 'Vomiting', 'Muscle pain'],
    causes: ['Plasmodium parasites', 'Female Anopheles mosquito bite'],
    prevention: ['Insecticide-treated bed nets', 'Indoor spraying', 'Antimalarial prophylaxis', 'Remove breeding sites'],
    treatment: ['Artemisinin-based combination therapies (ACTs)', 'Chloroquine for P. vivax', 'Immediate medical care'],
    sources: ['WHO', 'NVBDCP India'],
  },
  {
    id: '4', name: 'Tuberculosis', category: 'infectious',
    symptoms: ['Persistent cough >3 weeks', 'Coughing blood', 'Chest pain', 'Weight loss', 'Night sweats', 'Fever'],
    causes: ['Mycobacterium tuberculosis', 'Airborne spread from infected person'],
    prevention: ['BCG vaccination', 'Good ventilation', 'Cover mouth when coughing', 'TB screening'],
    treatment: ['DOTS therapy (6 months)', 'Rifampicin, Isoniazid antibiotics', 'Free treatment under RNTCP'],
    sources: ['WHO', 'Central TB Division India'],
  },
  {
    id: '5', name: 'Diabetes', category: 'chronic',
    symptoms: ['Increased thirst/urination', 'Fatigue', 'Blurred vision', 'Slow healing wounds', 'Tingling in hands/feet'],
    causes: ['Insulin deficiency (Type 1)', 'Insulin resistance (Type 2)', 'Genetic factors', 'Obesity', 'Sedentary lifestyle'],
    prevention: ['Healthy diet', 'Regular exercise', 'Maintain healthy weight', 'Avoid smoking'],
    treatment: ['Lifestyle changes', 'Metformin / oral medications', 'Insulin therapy', 'Regular HbA1c monitoring'],
    sources: ['WHO', 'IDF', 'ICMR India'],
  },
  {
    id: '6', name: 'Hypertension', category: 'chronic',
    symptoms: ['Usually no symptoms (silent killer)', 'Headache in severe cases', 'Shortness of breath', 'Nosebleeds'],
    causes: ['Excess salt intake', 'Obesity', 'Physical inactivity', 'Smoking', 'Alcohol', 'Stress', 'Genetics'],
    prevention: ['DASH diet', 'Reduce salt intake', 'Regular exercise', 'Limit alcohol', 'Quit smoking'],
    treatment: ['ACE inhibitors', 'ARBs', 'Calcium channel blockers', 'Diuretics', 'Lifestyle changes'],
    sources: ['WHO', 'American Heart Association', 'ICMR'],
  },
]

export default function DiseasesPage() {
  const [diseases, setDiseases] = useState(DEFAULT_DISEASES)
  const [search, setSearch] = useState('')

  useEffect(() => {
    diseaseAPI.list().then((res) => {
      if (res.data.length > 0) setDiseases(res.data)
    }).catch(() => {})
  }, [])

  const filtered = diseases.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.category.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Disease Information</h1>
      <p className="text-gray-500 text-sm mb-4">Verified information from WHO and Indian health portals.</p>

      <input
        value={search} onChange={(e) => setSearch(e.target.value)}
        placeholder="Search diseases..."
        className="input mb-4"
      />

      <div className="space-y-3">
        {filtered.map((d) => <DiseaseCard key={d.id} disease={d} />)}
      </div>
    </div>
  )
}
