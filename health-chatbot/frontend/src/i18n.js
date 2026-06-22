import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const resources = {
  en: {
    translation: {
      appName: 'HealthGuard AI',
      tagline: 'AI-Powered Public Health Assistant',
      chat: 'Chat',
      symptomChecker: 'Symptom Checker',
      nearbyFacilities: 'Nearby Facilities',
      dashboard: 'Dashboard',
      admin: 'Admin Panel',
      login: 'Login',
      register: 'Register',
      logout: 'Logout',
      sendMessage: 'Send message...',
      checkSymptoms: 'Check Symptoms',
      disclaimer: 'This is not a medical diagnosis. Consult a doctor.',
      emergency: 'Emergency: Call 112',
      findHospitals: 'Find Hospitals',
      findPharmacies: 'Find Pharmacies',
      chatHistory: 'Chat History',
      languages: 'Language',
      voiceInput: 'Voice Input',
    },
  },
  hi: {
    translation: {
      appName: 'HealthGuard AI',
      tagline: 'AI-संचालित सार्वजनिक स्वास्थ्य सहायक',
      chat: 'चैट',
      symptomChecker: 'लक्षण जाँच',
      nearbyFacilities: 'नज़दीकी सुविधाएं',
      dashboard: 'डैशबोर्ड',
      admin: 'एडमिन पैनल',
      login: 'लॉगिन',
      register: 'पंजीकरण',
      logout: 'लॉगआउट',
      sendMessage: 'संदेश भेजें...',
      checkSymptoms: 'लक्षण जांचें',
      disclaimer: 'यह कोई चिकित्सा निदान नहीं है। डॉक्टर से मिलें।',
      emergency: 'आपातकाल: 112 डायल करें',
      findHospitals: 'अस्पताल खोजें',
      findPharmacies: 'फार्मेसी खोजें',
      chatHistory: 'चैट इतिहास',
      languages: 'भाषा',
      voiceInput: 'वॉयस इनपुट',
    },
  },
}

i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export default i18n
