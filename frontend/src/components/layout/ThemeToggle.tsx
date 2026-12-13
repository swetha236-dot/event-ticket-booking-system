import { useTheme } from '../../features/theme/context/useTheme'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  return (
    <button
      aria-label={`Switch to ${nextTheme} mode`}
      className="theme-toggle"
      onClick={toggleTheme}
      title={`Switch to ${nextTheme} mode`}
      type="button"
    >
      <svg aria-hidden="true" fill="none" viewBox="0 0 20 20">
        {theme === 'dark' ? (
          <circle
            cx="10"
            cy="10"
            r="3.5"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        ) : (
          <path
            d="M16.4 12.6A6.8 6.8 0 0 1 7.4 3.6a6.8 6.8 0 1 0 9 9Z"
            stroke="currentColor"
            strokeLinejoin="round"
            strokeWidth="1.5"
          />
        )}
        {theme === 'dark' &&
          [0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <path
              d="M10 1.8v1.4"
              key={angle}
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="1.5"
              transform={`rotate(${angle} 10 10)`}
            />
          ))}
      </svg>
      <span>{nextTheme === 'light' ? 'Light' : 'Dark'}</span>
    </button>
  )
}
