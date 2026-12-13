import { createContext } from 'react'

export type AppTheme = 'dark' | 'light'

interface ThemeContextValue {
  theme: AppTheme
  toggleTheme: () => void
}

export const ThemeContext = createContext<ThemeContextValue>({
  theme: 'dark',
  toggleTheme: () => undefined,
})
