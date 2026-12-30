import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import api from '../api/client.js'
import { DEMO } from '../lib/demo.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/auth/me')
      .then(({ data }) => setUser(data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password })
    setUser(data.user)
    return data.user
  }, [])

  const register = useCallback(async (username, email, password, role = 'STUDENT') => {
    const { data } = await api.post('/auth/register', { username, email, password, role })
    setUser(data.user)
    return data.user
  }, [])

  const setupProfile = useCallback(async (avatarSeed, preferredLanguage) => {
    const { data } = await api.patch('/auth/profile/setup', {
      avatar_seed: avatarSeed,
      preferred_language: preferredLanguage,
    })
    setUser(data)
    return data
  }, [])

  const updateProfile = useCallback(async (payload) => {
    const { data } = await api.patch('/auth/profile/update', payload)
    setUser(data)
    return data
  }, [])

  const refreshUser = useCallback(async () => {
    const { data } = await api.get('/auth/me')
    setUser(data)
    return data
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      //
    }
    if (DEMO) {
      // Sem conta na demonstração: "sair" volta os dados ao estado inicial.
      sessionStorage.clear()
      const { data } = await api.get('/auth/me')
      setUser(data)
      return
    }
    setUser(null)
  }, [])

  const trocarPapel = useCallback(async (role) => {
    const { data } = await api.post('/demo/papel', { role })
    setUser(data)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      loading,
      login,
      register,
      setupProfile,
      updateProfile,
      refreshUser,
      logout,
      trocarPapel,
    }),
    [user, loading, login, register, setupProfile, updateProfile, refreshUser, logout, trocarPapel],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>')
  return ctx
}
