import { createContext, useContext } from 'react'

export const THEME_OPTIONS = [
  { id: 'neo-brutal', label: 'Neo-Brutal', fullName: 'Neo-Brutalism' },
  { id: 'stoqo', label: 'Stoqo', fullName: 'Stoqo Clean' },
  { id: 'amoled', label: 'AMOLED', fullName: 'AMOLED Dark' },
]

export const ThemeContext = createContext({
  theme: 'neo-brutal',
  setTheme: () => {},
  cycleTheme: () => {},
})

export function useTheme() {
  return useContext(ThemeContext)
}
