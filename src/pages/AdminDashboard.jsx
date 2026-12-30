
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from 'react-oidc-context'
import {
  ShieldCheck,
  Users,
  Building2,
  Flag,
  ArrowUpRight,
  RefreshCw,
  CheckCircle,
  XCircle
} from 'lucide-react'

const API_URL =
  'https://lw2dib0vdj.execute-api.us-east-1.amazonaws.com'

const ADMIN_API_URL = `${API_URL}/admin/properties`

export default function AdminDashboard() {
  const auth = useAuth()

  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [updatingId, setUpdatingId] = useState('')

  const token = auth.user?.id_token

  // Decode Cognito token for debugging and verify Admin membership
  let tokenPayload = null

  if (token) {
    try {
      const base64 = token.split('.')[1]
        .replace(/-/g, '+')
        .replace(/_/g, '/')

      tokenPayload = JSON.parse(
        decodeURIComponent(
          atob(base64)
            .split('')
            .map(char =>
              '%' + char.charCodeAt(0).toString(16).padStart(2, '0')
            )
            .join('')
        )
      )
    } catch (err) {
      console.error('Token decoding failed:', err)
    }
  }

  const groups = tokenPayload?.['cognito:groups'] || []
  const isAdmin = Array.isArray(groups) && groups.includes('Admin')

  console.log('StayFinder login email:', tokenPayload?.email)
  console.log('StayFinder Cognito groups:', groups)
  console.log('StayFinder Admin access:', isAdmin)

  // Load all properties
  async function loadProperties() {
    try {
      setLoading(true)
      setError('')
      setMessage('')

      if (!token) {
        throw new Error('Please log in again.')
      }

      if (!isAdmin) {
        throw new Error(
          'Your login token does not contain the Admin group. Log out and log in again using your Admin account.'
        )
      }

      const response = await fetch(ADMIN_API_URL, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const responseText = await response.text()

      let data = {}

      try {
        data = responseText ? JSON.parse(responseText) : {}
      } catch {
        throw new Error(`Invalid API response: ${responseText}`)
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
          data.error ||
          `AWS API error: ${response.status}`
        )
      }

      setProperties(
        Array.isArray(data.properties) ? data.properties : []
      )

    } catch (err) {
      console.error('Admin properties error:', err)
      setError(err.message || 'Unable to load properties.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!auth.isLoading) {
      loadProperties()
    }
  }, [token, auth.isLoading])

  // Approve or reject property
  async function updatePropertyStatus(propertyId, status) {
    try {
      setUpdatingId(propertyId)
      setError('')
      setMessage('')

      if (!token || !isAdmin) {
        throw new Error('Please log in again using your Admin account.')
      }

      const response = await fetch(
        `${API_URL}/admin/properties/${encodeURIComponent(propertyId)}/status`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      )

      const responseText = await response.text()

      let data = {}

      try {
        data = responseText ? JSON.parse(responseText) : {}
      } catch {
        throw new Error(`Invalid API response: ${responseText}`)
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
          data.error ||
          `Unable to update property: ${response.status}`
        )
      }

      setMessage(
        status === 'APPROVED'
          ? 'Property approved successfully.'
          : 'Property rejected successfully.'
      )

      await loadProperties()

    } catch (err) {
      console.error('Property status update error:', err)
      setError(err.message || 'Unable to update property status.')
    } finally {
      setUpdatingId('')
    }
  }

  const pendingCount = properties.filter(
    property => (property.status || 'PENDING') === 'PENDING'
  ).length

  const approvedCount = properties.filter(
    property => property.status === 'APPROVED'
  ).length

  if (auth.isLoading) {
    return (
      <main className="container page-shell">
        <p>Checking Admin login...</p>
      </main>
    )
  }

  return (
    <main className="container page-shell">

      <div className="eyebrow">PLATFORM CONTROL</div>

      <h1>Admin overview.</h1>

      <p className="muted">
        Manage StayFinder property listings and platform activity.
      </p>

      {error && (
        <div className="notice">
          <p>{error}</p>
          <button onClick={loadProperties}>
            Try again
          </button>
        </div>
      )}

      {message && (
        <div className="notice">
          <p>{message}</p>
        </div>
      )}

      <div className="stats-grid">

        <div className="stat-card">
          <span>Total properties</span>
          <b>{loading ? '...' : properties.length}</b>
          <small>
            <Building2 size={14} /> AWS database records
          </small>
        </div>

        <div className="stat-card">
          <span>Pending approval</span>
          <b>{loading ? '...' : pendingCount}</b>
          <small>
            <Flag size={14} /> Waiting for review
          </small>
        </div>

        <div className="stat-card">
          <span>Approved properties</span>
          <b>{loading ? '...' : approvedCount}</b>
          <small>
            <Users size={14} /> Visible to students
          </small>
        </div>

      </div>

      <div className="results-heading">
        <div>
          <div className="eyebrow">AWS DATABASE</div>
          <h2>All property listings</h2>
        </div>

        <button
          className="btn btn-dark"
          onClick={loadProperties}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {loading && <p>Loading properties from AWS...</p>}

      {!loading && !error && properties.length === 0 && (
        <div className="empty-state">
          <Building2 size={32} />
          <h3>No properties found</h3>
          <p>No property records are currently stored in DynamoDB.</p>
        </div>
      )}

      {!loading && properties.length > 0 && (
        <div className="dashboard-list">

          {properties.map(property => {
            const status = property.status || 'PENDING'

            return (
              <div
                className="dashboard-row"
                key={property.propertyId}
              >

                {property.imageUrl ? (
                  <img
                    src={property.imageUrl}
                    alt={property.name || 'Property'}
                  />
                ) : (
                  <div>
                    <Building2 size={24} />
                  </div>
                )}

                <div>
                  <b>{property.name}</b>
                  <small>
                    {property.location} · {property.type}
                  </small>
                  <small>
                    Owner: {property.ownerEmail || 'Not available'}
                  </small>
                </div>

                <strong>
                  ₹{Number(property.price || 0).toLocaleString('en-IN')}
                </strong>

                <span className="status-pill">
                  {status}
                </span>

                {status === 'PENDING' && (
                  <div className="admin-actions">

                    <button
                      className="btn btn-primary"
                      disabled={updatingId === property.propertyId}
                      onClick={() =>
                        updatePropertyStatus(
                          property.propertyId,
                          'APPROVED'
                        )
                      }
                    >
                      <CheckCircle size={15} />
                      {updatingId === property.propertyId
                        ? 'Updating...'
                        : 'Approve'}
                    </button>

                    <button
                      className="btn btn-dark"
                      disabled={updatingId === property.propertyId}
                      onClick={() =>
                        updatePropertyStatus(
                          property.propertyId,
                          'REJECTED'
                        )
                      }
                    >
                      <XCircle size={15} />
                      Reject
                    </button>

                  </div>
                )}

              </div>
            )
          })}

        </div>
      )}

      <div className="notice">
        <ShieldCheck />
        <p>
          <b>Admin security</b><br />
          Administrative APIs are protected by Cognito Admin
          authorization and Lambda group checks.
        </p>
      </div>

      <div className="admin-links">
        <Link to="/search">
          Review public listings <ArrowUpRight size={16} />
        </Link>
      </div>

    </main>
  )
}