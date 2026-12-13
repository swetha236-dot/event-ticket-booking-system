import { useRef } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Button } from '../ui/Button'
import { BrandLink } from './BrandLink'
import { useAuth } from '../../features/auth/context/useAuth'

interface NavigationItem {
  label: string
  to: string
  end?: boolean
}

interface AppLayoutProps {
  variant?: 'customer' | 'admin'
}

const customerNavigation: NavigationItem[] = [
  { label: 'Discover events', to: '/events', end: true },
  { label: 'My bookings', to: '/my-bookings' },
]

const adminNavigation: NavigationItem[] = [
  { label: 'Dashboard', to: '/admin/dashboard', end: true },
  { label: 'Manage events', to: '/admin/events' },
  { label: 'Bookings', to: '/admin/bookings' },
]

function NavigationLinks({
  items,
  onNavigate,
}: {
  items: NavigationItem[]
  onNavigate?: () => void
}) {
  return items.map(({ end, label, to }) => (
    <NavLink
      className={({ isActive }) =>
        `nav-link${isActive ? ' nav-link--active' : ''}`
      }
      end={end}
      key={to}
      onClick={onNavigate}
      to={to}
    >
      {label}
    </NavLink>
  ))
}

export function AppLayout({ variant = 'customer' }: AppLayoutProps) {
  const mobileMenu = useRef<HTMLDetailsElement>(null)
  const navigate = useNavigate()
  const { logout, user } = useAuth()
  const isAdmin = variant === 'admin'
  const navigation = isAdmin ? adminNavigation : customerNavigation
  const navigationLabel = isAdmin ? 'Administrator' : 'Customer'
  const handleSignOut = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <header className="site-header">
        <div className="site-header__inner">
          <BrandLink
            to={isAdmin ? '/admin/dashboard' : '/events'}
          />
          <nav aria-label={`${navigationLabel} navigation`} className="desktop-nav">
            <NavigationLinks items={navigation} />
          </nav>
          <div className="desktop-account">
            <span className="desktop-account__name">{user?.name}</span>
            <Button onClick={handleSignOut} variant="quiet">
              Sign out
            </Button>
          </div>
          <details className="mobile-menu" ref={mobileMenu}>
            <summary className="mobile-menu__trigger">
              <span>Menu</span>
              <svg aria-hidden="true" fill="none" viewBox="0 0 20 20">
                <path
                  d="M3.5 5.5h13m-13 4.5h13m-13 4.5h13"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="1.7"
                />
              </svg>
            </summary>
            <div className="mobile-menu__panel">
              <nav aria-label={`${navigationLabel} mobile navigation`}>
                <NavigationLinks
                  items={navigation}
                  onNavigate={() => mobileMenu.current?.removeAttribute('open')}
                />
              </nav>
              <div className="mobile-menu__account">
                <span>{user?.name}</span>
                <Button
                  onClick={() => {
                    mobileMenu.current?.removeAttribute('open')
                    handleSignOut()
                  }}
                  variant="quiet"
                >
                  Sign out
                </Button>
              </div>
            </div>
          </details>
        </div>
      </header>
      <main className="site-main" id="main-content">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="site-footer__inner">
          <span>Event Ticket Booking</span>
          <span>Find a moment worth remembering.</span>
        </div>
      </footer>
    </div>
  )
}
