
import { Link, NavLink } from 'react-router-dom'
import { Home, Menu, X, UserRound, LogOut } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from 'react-oidc-context'

// AWS Cognito configuration
const CLIENT_ID = '7f0l2ro62b7ea32v94vqidgn4s'

const COGNITO_DOMAIN =
  'https://us-east-1wei1q9279.auth.us-east-1.amazoncognito.com'

const REDIRECT_URI = `${window.location.origin}/`

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const auth = useAuth()

  // Cognito logout
  const handleLogout = async () => {
    try {
      const params = new URLSearchParams({
        client_id: CLIENT_ID,
        logout_uri: REDIRECT_URI,
      })

      // Clear local login session
      await auth.removeUser()

      // Redirect to Cognito logout
      window.location.replace(
        `${COGNITO_DOMAIN}/logout?${params.toString()}`
      )
    } catch (error) {
      console.error('Logout failed:', error)
      alert('Logout failed. Please try again.')
    }
  }

  return (
    <header className="site-header">
      <div className="container nav-wrap">

        {/* Logo */}
        <Link
          to="/"
          className="brand"
          onClick={() => setOpen(false)}
        >
          <span className="brand-mark">
            <Home size={19} />
          </span>

          <span>
            stay<span className="brand-accent">finder</span>
          </span>
        </Link>

        {/* Mobile menu button */}
        <button
          className="mobile-menu"
          aria-label="Toggle menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>

        {/* Navigation links */}
        <nav className={open ? 'nav-links open' : 'nav-links'}>
          <NavLink
            to="/search"
            onClick={() => setOpen(false)}
          >
            Explore stays
          </NavLink>

          <a
            href="/#how-it-works"
            onClick={() => setOpen(false)}
          >
            How it works
          </a>

          <NavLink
            to="/owner"
            onClick={() => setOpen(false)}
          >
            List your property
          </NavLink>
        </nav>

        {/* Authentication buttons */}
        <div className="nav-actions">
          {auth.isAuthenticated ? (
            <>
              <span className="nav-user">
                <UserRound size={18} />
                {auth.user?.profile.email}
              </span>

              <button
                className="btn btn-dark btn-small"
                onClick={handleLogout}
              >
                Logout <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <Link
                className="icon-link"
                to="/login"
                aria-label="Login"
              >
                <UserRound size={18} />
              </Link>

              <Link
                className="btn btn-dark btn-small"
                to="/login"
              >
                Sign in <span>↗</span>
              </Link>
            </>
          )}
        </div>

      </div>
    </header>
  )
}
