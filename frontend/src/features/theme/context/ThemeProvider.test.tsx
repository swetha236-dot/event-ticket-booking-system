import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useTheme } from './useTheme'
import { ThemeProvider } from './ThemeProvider'

function ThemeProbe() {
  const { theme, toggleTheme } = useTheme()
  return (
    <div>
      <p>Current theme: {theme}</p>
      <button onClick={toggleTheme} type="button">Toggle theme</button>
    </div>
  )
}

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(() => {
  cleanup()
  document.documentElement.removeAttribute('data-theme')
})

describe('ThemeProvider', () => {
  it('persists theme changes and applies the selected theme to the document', async () => {
    const user = userEvent.setup()
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    )

    expect(screen.getByText('Current theme: dark')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Toggle theme' }))

    expect(screen.getByText('Current theme: light')).toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    expect(window.localStorage.getItem('eventbook.theme')).toBe('light')
  })

  it('restores a previously selected light theme', () => {
    window.localStorage.setItem('eventbook.theme', 'light')
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    )

    expect(screen.getByText('Current theme: light')).toBeInTheDocument()
  })
})
