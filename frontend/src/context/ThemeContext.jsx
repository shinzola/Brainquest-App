import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import api from '../api/client.js'

const ThemeContext = createContext(null)

function applyTheme(theme) {
  const root = document.documentElement
  if (theme === 'light') {
    root.classList.add('light')
  } else {
    root.classList.remove('light')
  }
}

export function ThemeProvider({ children }) {
  const { user } = useAuth()
  const [theme, setThemeState] = useState('dark')

  useEffect(() => {
    applyTheme('dark')
  }, [])

  useEffect(() => {
    if (user?.theme_preference) {
      setThemeState(user.theme_preference)
      applyTheme(user.theme_preference)
    }
  }, [user])

  const toggleTheme = useCallback(async () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark'
    setThemeState(newTheme)
    applyTheme(newTheme)
    if (user) {
      try {
        await api.patch('/auth/profile/theme', { theme_preference: newTheme })
      } catch {
        //
      }
    }
  }, [theme, user])

  const value = useMemo(
    () => ({ theme, toggleTheme, isDark: theme === 'dark' }),
    [theme, toggleTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme deve ser usado dentro de <ThemeProvider>')
  return ctx
}
