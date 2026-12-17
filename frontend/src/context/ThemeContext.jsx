import { createContext, useContext, useEffect, useState } from 'react'

export const THEME_OPTIONS = [
  { id: 'neo-brutal', label: 'Neo-Brutal', fullName: 'Neo-Brutalism' },
  { id: 'stoqo', label: 'Stoqo', fullName: 'Stoqo Clean' },
  { id: 'amoled', label: 'AMOLED', fullName: 'AMOLED Dark' },
]

const VALID_THEMES = new Set(['neo-brutal', 'stoqo', 'amoled'])

function normalizeTheme(raw) {
  if (raw === 'dark') return 'amoled'
  if (raw === 'light') return 'neo-brutal'
  return VALID_THEMES.has(raw) ? raw : 'neo-brutal'
}

const ThemeContext = createContext({
  theme: 'neo-brutal',
  setTheme: () => {},
  cycleTheme: () => {},
})

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    const saved = localStorage.getItem('darzidesk_theme_v4')
    return normalizeTheme(saved)
  })

  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-theme', theme)
    if (theme === 'amoled') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    localStorage.setItem('darzidesk_theme_v4', theme)
  }, [theme])

  const setTheme = (next) => {
    setThemeState(normalizeTheme(next))
  }

  const cycleTheme = () => {
    setThemeState((prev) => {
      if (prev === 'neo-brutal') return 'stoqo'
      if (prev === 'stoqo') return 'amoled'
      return 'neo-brutal'
    })
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, cycleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
