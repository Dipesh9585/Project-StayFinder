
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from 'react-oidc-context'

import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import SearchPage from './pages/Search'
import PropertyDetails from './pages/PropertyDetails'
import { Login, Register } from './pages/Auth'
import OwnerDashboard from './pages/OwnerDashboard'
import AdminDashboard from './pages/AdminDashboard'

// Read the actual Cognito group from the login token
function getUserRole(auth) {
  const groups = auth.user?.profile?.['cognito:groups'] || []

  if (groups.includes('Admin')) return 'Admin'
  if (groups.includes('Owner')) return 'Owner'
  if (groups.includes('Student')) return 'Student'

  return null
}

// Protect pages based on Cognito group
function ProtectedRoute({ allowedRole, children }) {
  const auth = useAuth()

  if (auth.isLoading) {
    return <main className="container page-shell">Checking access...</main>
  }

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  const role = getUserRole(auth)

  if (role !== allowedRole) {
    return <Navigate to="/search" replace />
  }

  return children
}

// Send logged-in users to their appropriate page
function HomeRoute() {
  const auth = useAuth()

  if (auth.isLoading) {
    return <main className="container page-shell">Loading...</main>
  }

  if (auth.isAuthenticated) {
    const role = getUserRole(auth)

    if (role === 'Admin') return <Navigate to="/admin" replace />
    if (role === 'Owner') return <Navigate to="/owner" replace />
    if (role === 'Student') return <Navigate to="/search" replace />
  }

  return <Home />
}

export default function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<HomeRoute />} />

        <Route path="/search" element={<SearchPage />} />

        <Route
          path="/property/:id"
          element={<PropertyDetails />}
        />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route
          path="/owner"
          element={
            <ProtectedRoute allowedRole="Owner">
              <OwnerDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="Admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={
            <main className="container page-shell">
              <h1>Page not found</h1>
              <a href="/">Return home</a>
            </main>
          }
        />
      </Routes>

      <Footer />
    </>
  )
}
