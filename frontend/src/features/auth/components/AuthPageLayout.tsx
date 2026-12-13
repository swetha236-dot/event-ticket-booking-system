import type { PropsWithChildren, ReactNode } from 'react'
import { BrandLink } from '../../../components/layout/BrandLink'
import { ThemeToggle } from '../../../components/layout/ThemeToggle'
import { useTheme } from '../../theme/context/useTheme'

interface AuthPageLayoutProps extends PropsWithChildren {
  eyebrow: string
  title: string
  description: string
  footer: ReactNode
}

export function AuthPageLayout({
  children,
  description,
  eyebrow,
  footer,
  title,
}: AuthPageLayoutProps) {
  const { theme } = useTheme()

  return (
    <main className={`auth-page auth-page--${theme}`} data-theme={theme}>
      <header className="auth-page__header">
        <BrandLink to="/" />
        <ThemeToggle />
      </header>
      <div className="auth-page__main">
        <section aria-labelledby="auth-title" className="auth-card">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="auth-card__title" id="auth-title">
            {title}
          </h1>
          <p className="auth-card__description">{description}</p>
          {children}
          <div className="auth-card__footer">{footer}</div>
        </section>
      </div>
      <footer className="auth-page__footer">
        Your account details are protected and never displayed publicly.
      </footer>
    </main>
  )
}
