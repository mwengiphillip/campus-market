import { createContext, useContext, useEffect, useState } from 'react'
import { fetchMe, loginUser, registerUser } from '../api/authApi'
import { TOKEN_KEY } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // On first load, if a token is stored, try to restore the session.
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) {
      setLoading(false)
      return
    }
    fetchMe()
      .then(({ user }) => setUser(user))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false))
  }, [])

  async function login(credentials) {
    const { token, user } = await loginUser(credentials)
    localStorage.setItem(TOKEN_KEY, token)
    setUser(user)
    return user
  }

  async function register(payload) {
    const { token, user } = await registerUser(payload)
    localStorage.setItem(TOKEN_KEY, token)
    setUser(user)
    return user
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }

  const value = { user, loading, login, register, logout }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
