import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/context/useAuth'
import { FavoritesContext } from '../../events/context/FavoritesContext'
import { useContext } from 'react'
import './ProfilePage.css'

export function ProfilePage() {
  const { logout, user } = useAuth()
  const navigate = useNavigate()
  const { favoriteIds } = useContext(FavoritesContext)

  if (!user) {
    return null
  }

  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

  return (
    <section aria-labelledby="profile-title" className="profile-page">
      <header className="profile-page__header">
        <div>
          <p className="profile-eyebrow">YOUR ACCOUNT</p>
          <h1 id="profile-title">Profile</h1>
          <p>Your account details and saved-event preferences.</p>
        </div>
        <button
          className="button button--secondary"
          onClick={() => {
            logout()
            navigate('/login', { replace: true })
          }}
          type="button"
        >
          Sign out
        </button>
      </header>

      <article className="profile-card">
        <div aria-hidden="true" className="profile-card__avatar">
          {initials}
        </div>
        <div className="profile-card__identity">
          <p className="profile-eyebrow">EVENTBOOK MEMBER</p>
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          <span className="profile-card__role">
            {user.role === 'admin' ? 'Administrator' : 'Customer account'}
          </span>
        </div>
      </article>

      <div className="profile-links">
        <Link className="profile-link-card" to="/dashboard">
          <span className="profile-link-card__icon" aria-hidden="true">▤</span>
          <span>
            <strong>Customer dashboard</strong>
            <small>See your booking activity and upcoming plans.</small>
          </span>
          <span aria-hidden="true">→</span>
        </Link>
        <Link className="profile-link-card" to="/my-bookings">
          <span className="profile-link-card__icon" aria-hidden="true">▣</span>
          <span>
            <strong>My tickets</strong>
            <small>Review confirmed and cancelled bookings.</small>
          </span>
          <span aria-hidden="true">→</span>
        </Link>
        <Link className="profile-link-card" to="/profile/notifications">
          <span className="profile-link-card__icon" aria-hidden="true">◉</span>
          <span>
            <strong>Notification preferences</strong>
            <small>Manage preferences saved on this device.</small>
          </span>
          <span aria-hidden="true">→</span>
        </Link>
        <Link className="profile-link-card" to="/events?saved=1">
          <span className="profile-link-card__icon" aria-hidden="true">♡</span>
          <span>
            <strong>Saved events</strong>
            <small>{favoriteIds.length} saved on this device.</small>
          </span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>

      <p className="profile-page__limitation">
        Profile editing, password changes, and profile photos are not supported
        by the current account API.
      </p>
    </section>
  )
}
