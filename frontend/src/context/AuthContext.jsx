import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, isTokenExpired, setUnauthorizedHandler, tokenStore } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const logout = useCallback(() => {
    tokenStore.clear()
    setUser(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(logout)
  }, [logout])

  // Restore the session from a stored token on first load.
  useEffect(() => {
    const token = tokenStore.get()
    if (!token || isTokenExpired(token)) {
      tokenStore.clear()
      setLoading(false)
      return
    }
    api
      .me()
      .then(setUser)
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false))
  }, [])

  const startSession = useCallback(async (token) => {
    tokenStore.set(token)
    try {
      setUser(await api.me())
    } catch (error) {
      tokenStore.clear()
      throw error
    }
  }, [])

  const login = useCallback(
    async (credentials) => {
      const { token } = await api.login(credentials)
      await startSession(token)
    },
    [startSession],
  )

  const demoLogin = useCallback(async () => {
    const { token } = await api.demoLogin()
    await startSession(token)
  }, [startSession])

  const register = useCallback(
    async (details) => {
      await api.register(details)
      await login({ email: details.email, password: details.password })
    },
    [login],
  )

  const value = useMemo(
    () => ({ user, loading, login, demoLogin, register, logout }),
    [user, loading, login, demoLogin, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
