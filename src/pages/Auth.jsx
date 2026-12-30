
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from 'react-oidc-context'
import {
  Home,
  Mail,
  LockKeyhole,
  UserRound,
  ArrowRight
} from 'lucide-react'

const CLIENT_ID = '563seo1ebcod1ksed5n36bfca5'

const COGNITO_DOMAIN =
  'https://us-east-1wei1q9279.auth.us-east-1.amazoncognito.com'

const REDIRECT_URI = `${window.location.origin}/`

const COGNITO_API =
  'https://cognito-idp.us-east-1.amazonaws.com/'

// Cognito API request
async function cognitoRequest(operation, body) {
  const response = await fetch(COGNITO_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-amz-json-1.1',
      'X-Amz-Target': `AWSCognitoIdentityProviderService.${operation}`
    },
    body: JSON.stringify(body)
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      data.message || data.Message || 'Cognito request failed'
    )
  }

  return data
}

export function Login() {
  return <AuthForm mode="login" />
}

export function Register() {
  return <AuthForm mode="register" />
}

function AuthForm({ mode }) {
  const register = mode === 'register'
  const auth = useAuth()

  const [loading, setLoading] = useState(false)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState('Student / Tenant')
  const [verificationCode, setVerificationCode] = useState('')
  const [verificationPending, setVerificationPending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  // Login and registration
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (register) {
      if (password !== confirmPassword) {
        setError('Passwords do not match.')
        return
      }

      setLoading(true)

      try {
        await cognitoRequest('SignUp', {
          ClientId: CLIENT_ID,
          Username: email.trim(),
          Password: password,
          UserAttributes: [
            { Name: 'email', Value: email.trim() },
            { Name: 'name', Value: fullName.trim() }
          ]
        })

        setVerificationPending(true)

        setMessage(
          'Registration successful! Check your email for the verification code.'
        )
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }

      return
    }

    // Login uses the redirect_uri configured in main.jsx
    setLoading(true)

    try {
      await auth.signinRedirect()
    } catch (err) {
      setError(err.message || 'Login failed.')
      setLoading(false)
    }
  }

  // Verify registration email
  const handleVerify = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    try {
      await cognitoRequest('ConfirmSignUp', {
        ClientId: CLIENT_ID,
        Username: email.trim(),
        ConfirmationCode: verificationCode.trim()
      })

      setVerificationPending(false)
      setVerificationCode('')
      setPassword('')
      setConfirmPassword('')

      setMessage(
        'Email verified successfully! Your account is confirmed. Please sign in.'
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Logout works on localhost and Amplify
  const handleLogout = async () => {
    try {
      await auth.removeUser()

      const params = new URLSearchParams({
        client_id: CLIENT_ID,
        logout_uri: REDIRECT_URI
      })

      window.location.assign(
        `${COGNITO_DOMAIN}/logout?${params.toString()}`
      )
    } catch (err) {
      console.error('Logout failed:', err)
      setError('Logout failed. Please try again.')
    }
  }

  if (auth.isLoading) {
    return (
      <main className="auth-page">
        Checking login...
      </main>
    )
  }

  if (auth.error) {
    return (
      <main className="auth-page">
        Authentication error: {auth.error.message}
      </main>
    )
  }

  if (auth.isAuthenticated) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <h1>Welcome to StayFinder!</h1>

          <p className="muted">
            Logged in as {auth.user?.profile.email}
          </p>

          <button
            className="btn btn-primary full-btn"
            onClick={handleLogout}
          >
            Sign out
          </button>

          <Link to="/">Go to Home</Link>
        </div>
      </main>
    )
  }

  return (
    <main className="auth-page">
      <div className="auth-card">

        <Link to="/" className="brand">
          <span className="brand-mark">
            <Home size={19} />
          </span>

          <span>
            stay<span className="brand-accent">finder</span>
          </span>
        </Link>

        <div className="eyebrow">
          {register ? 'CREATE YOUR ACCOUNT' : 'WELCOME BACK'}
        </div>

        <h1>
          {register
            ? 'Find your place.'
            : 'Good to see you again.'}
        </h1>

        <p className="muted">
          {register
            ? 'Join StayFinder and make your next move easier.'
            : 'Sign in to continue exploring your next stay.'}
        </p>

        {error && (
          <p role="alert" style={{ color: 'red' }}>
            {error}
          </p>
        )}

        {message && (
          <p role="status" style={{ color: 'green' }}>
            {message}
          </p>
        )}

        {register && verificationPending ? (
          <form onSubmit={handleVerify}>
            <label className="form-label">
              Email verification code

              <div className="input-wrap">
                <Mail size={17} />

                <input
                  required
                  value={verificationCode}
                  onChange={(e) =>
                    setVerificationCode(e.target.value)
                  }
                  placeholder="Enter verification code"
                />
              </div>
            </label>

            <button
              type="submit"
              className="btn btn-primary full-btn"
              disabled={loading}
            >
              {loading ? 'Verifying...' : 'Verify email'}
              <ArrowRight size={17} />
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit}>

            {register && (
              <label className="form-label">
                Full name

                <div className="input-wrap">
                  <UserRound size={17} />

                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                  />
                </div>
              </label>
            )}

            <label className="form-label">
              Email address

              <div className="input-wrap">
                <Mail size={17} />

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
            </label>

            <label className="form-label">
              Password

              <div className="input-wrap">
                <LockKeyhole size={17} />

                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                />
              </div>
            </label>

            {register && (
              <>
                <label className="form-label">
                  Confirm password

                  <div className="input-wrap">
                    <LockKeyhole size={17} />

                    <input
                      type="password"
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) =>
                        setConfirmPassword(e.target.value)
                      }
                      placeholder="Enter password again"
                    />
                  </div>
                </label>

                <label className="form-label">
                  I am a

                  <select
                    className="auth-select"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option>Student / Tenant</option>
                    <option>Property owner</option>
                  </select>
                </label>
              </>
            )}

            <button
              type="submit"
              className="btn btn-primary full-btn"
              disabled={loading}
            >
              {loading
                ? 'Please wait...'
                : register
                  ? 'Create account'
                  : 'Sign in'}

              <ArrowRight size={17} />
            </button>
          </form>
        )}

        <p className="auth-switch">
          {register
            ? 'Already have an account?'
            : 'New to StayFinder?'}
          {' '}

          <Link to={register ? '/login' : '/register'}>
            {register ? 'Sign in' : 'Create an account'}
          </Link>
        </p>

        <div className="auth-demo">
          Secure authentication powered by Amazon Cognito.
        </div>

      </div>
    </main>
  )
}
