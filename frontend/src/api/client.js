import axios from 'axios'

const TOKEN_KEY = 'campusmarket_token'

// In dev, Vite proxies /api -> http://localhost:3000 (see vite.config.js).
// In production, set VITE_API_URL to the deployed backend's base URL.
const baseURL = import.meta.env.VITE_API_URL || '/api'

const client = axios.create({ baseURL })

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export { TOKEN_KEY }
export default client
