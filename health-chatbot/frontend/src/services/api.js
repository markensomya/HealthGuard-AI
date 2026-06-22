import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const chatAPI = {
  sendMessage: (message, language, session_id) =>
    api.post('/chat/message', { message, language, session_id }),
  checkSymptoms: (symptoms, age, gender, language) =>
    api.post('/chat/symptom-check', { symptoms, age, gender, language }),
  getHistory: () => api.get('/chat/history'),
  getSession: (id) => api.get(`/chat/history/${id}`),
  deleteSession: (id) => api.delete(`/chat/history/${id}`),
}

export const diseaseAPI = {
  list: () => api.get('/diseases/'),
  get: (id) => api.get(`/diseases/${id}`),
  create: (data) => api.post('/diseases/', data),
  update: (id, data) => api.put(`/diseases/${id}`, data),
  delete: (id) => api.delete(`/diseases/${id}`),
  listArticles: (lang) => api.get(`/diseases/articles/list?language=${lang}`),
  createArticle: (data) => api.post('/diseases/articles/', data),
}

export const locationAPI = {
  nearby: (lat, lng, type) => api.get(`/location/nearby?lat=${lat}&lng=${lng}&type=${type}`),
  emergency: () => api.get('/location/emergency-contacts'),
  languages: () => api.get('/location/languages'),
}

export const adminAPI = {
  stats: () => api.get('/admin/stats'),
  users: () => api.get('/admin/users'),
}

export const voiceAPI = {
  tts: (text, language) =>
    api.post(`/voice/tts?text=${encodeURIComponent(text)}&language=${language}`, null, {
      responseType: 'blob',
    }),
}

export default api
