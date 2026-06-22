import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import { FiMessageSquare, FiActivity, FiMapPin, FiGrid, FiShield, FiLogOut, FiHeart } from 'react-icons/fi'
import i18n from '../i18n'

const LANGUAGES = [
  { code: 'en', label: 'EN' }, { code: 'hi', label: 'हि' },
]

export default function Navbar() {
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const location = useLocation()

  const navLinks = [
    { to: '/chat', label: t('chat'), icon: FiMessageSquare },
    { to: '/symptoms', label: t('symptomChecker'), icon: FiActivity },
    { to: '/nearby', label: t('nearbyFacilities'), icon: FiMapPin },
    { to: '/diseases', label: 'Diseases', icon: FiHeart },
    { to: '/dashboard', label: t('dashboard'), icon: FiGrid },
    ...(user?.role === 'admin' ? [{ to: '/admin', label: t('admin'), icon: FiShield }] : []),
  ]

  if (!user) return null

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center h-14 gap-4">
        <Link to="/chat" className="flex items-center gap-2 font-bold text-blue-600 text-lg mr-4">
          <FiHeart className="text-red-500" />
          <span className="hidden sm:block">{t('appName')}</span>
        </Link>

        <div className="flex gap-1 flex-1 overflow-x-auto">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors
                ${location.pathname === to ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              <Icon size={15} />
              <span className="hidden md:block">{label}</span>
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={i18n.language}
            onChange={(e) => i18n.changeLanguage(e.target.value)}
            className="text-sm border border-gray-200 rounded px-2 py-1"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>{l.label}</option>
            ))}
          </select>
          <span className="text-sm text-gray-500 hidden sm:block">{user.name}</span>
          <button onClick={logout} className="p-1.5 text-gray-500 hover:text-red-500 transition-colors" title="Logout">
            <FiLogOut />
          </button>
        </div>
      </div>
    </nav>
  )
}
