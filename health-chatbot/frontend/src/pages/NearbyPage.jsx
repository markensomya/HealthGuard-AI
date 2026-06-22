import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import { locationAPI } from '../services/api'
import { FiMapPin, FiPhone, FiStar } from 'react-icons/fi'
import toast from 'react-hot-toast'
import L from 'leaflet'

// Fix Leaflet default icon
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function MapCenter({ center }) {
  const map = useMap()
  useEffect(() => { if (center) map.setView(center, 14) }, [center])
  return null
}

const FACILITY_TYPES = [
  { key: 'hospital', label: 'Hospitals' },
  { key: 'pharmacy', label: 'Pharmacies' },
  { key: 'doctor', label: 'Clinics' },
]

export default function NearbyPage() {
  const [location, setLocation] = useState(null)
  const [facilities, setFacilities] = useState([])
  const [emergency, setEmergency] = useState({})
  const [type, setType] = useState('hospital')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    locationAPI.emergency().then((res) => setEmergency(res.data)).catch(() => {})
    getLocation()
  }, [])

  const getLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation([pos.coords.latitude, pos.coords.longitude]),
      () => toast.error('Location access denied. Using default location.') || setLocation([20.5937, 78.9629]) // India center
    )
  }

  useEffect(() => {
    if (location) fetchFacilities()
  }, [location, type])

  const fetchFacilities = async () => {
    if (!location) return
    setLoading(true)
    try {
      const res = await locationAPI.nearby(location[0], location[1], type)
      setFacilities(res.data.facilities || [])
    } catch {
      toast.error('Failed to fetch facilities')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Nearby Health Facilities</h1>

      {/* Emergency contacts */}
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
        <h2 className="font-semibold text-red-700 mb-2 flex items-center gap-2"><FiPhone /> Emergency Contacts</h2>
        <div className="flex flex-wrap gap-3">
          {Object.entries(emergency).map(([key, value]) => (
            <div key={key} className="bg-white rounded-lg px-3 py-1.5 border border-red-200 text-sm">
              <span className="text-gray-500 capitalize">{key.replace(/_/g, ' ')}: </span>
              <span className="font-bold text-red-600">{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-4">
        {FACILITY_TYPES.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setType(key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              type === key ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Map */}
        <div className="h-96 rounded-xl overflow-hidden border border-gray-200">
          {location && (
            <MapContainer center={location} zoom={13} className="h-full w-full">
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <MapCenter center={location} />
              <Marker position={location}>
                <Popup>Your Location</Popup>
              </Marker>
              {facilities.filter((f) => f.lat && f.lng && f.lat !== 0).map((f, i) => (
                <Marker key={i} position={[f.lat, f.lng]}>
                  <Popup><strong>{f.name}</strong><br />{f.address}</Popup>
                </Marker>
              ))}
            </MapContainer>
          )}
        </div>

        {/* Facility list */}
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {loading ? (
            <div className="text-center text-gray-500 py-8">Loading facilities...</div>
          ) : facilities.length === 0 ? (
            <div className="text-center text-gray-500 py-8">No facilities found nearby.</div>
          ) : (
            facilities.map((f, i) => (
              <div key={i} className="card flex items-start gap-3">
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FiMapPin className="text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 truncate">{f.name}</p>
                  <p className="text-sm text-gray-500 truncate">{f.address}</p>
                  <div className="flex items-center gap-3 mt-1">
                    {f.rating && (
                      <span className="flex items-center gap-1 text-xs text-yellow-600">
                        <FiStar size={11} /> {f.rating}
                      </span>
                    )}
                    <span className={`text-xs ${f.open_now ? 'text-green-600' : 'text-red-500'}`}>
                      {f.open_now === null ? '' : f.open_now ? '● Open' : '● Closed'}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
