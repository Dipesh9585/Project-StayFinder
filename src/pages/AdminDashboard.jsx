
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

  // Decode Cognito token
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
              '%' +
              char.charCodeAt(0)
                .toString(16)
                .padStart(2, '0')
            )
            .join('')
        )
      )
    } catch (err) {
      console.error('Token decoding failed:', err)
    }
  }

  const groups = tokenPayload?.['cognito:groups'] || []
  const isAdmin =
    Array.isArray(groups) && groups.includes('Admin')

  // Load all properties from AWS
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
          'Admin access required. Please log in again using your Admin account.'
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

      const records = Array.isArray(data.properties)
        ? data.properties
        : []

      setProperties(records)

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
        throw new Error(
          'Please log in again using your Admin account.'
        )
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

  // Normalize status values
  const getStatus = property =>
    String(property.status || 'PENDING')
      .trim()
      .toUpperCase()

  const pendingCount = properties.filter(
    property => getStatus(property) === 'PENDING'
  ).length

  const approvedCount = properties.filter(
    property => getStatus(property) === 'APPROVED'
  ).length

  const rejectedCount = properties.filter(
    property => getStatus(property) === 'REJECTED'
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

      {/* Dashboard statistics */}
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

        <div className="stat-card">
          <span>Rejected properties</span>
          <b>{loading ? '...' : rejectedCount}</b>
          <small>
            <XCircle size={14} /> Rejected listings
          </small>
        </div>

      </div>

      {/* Property listing heading */}
      <div className="results-heading">
        <div>
          <div className="eyebrow">AWS DATABASE</div>
          <h2>All property listings</h2>
        </div>

        <button
          type="button"
          className="btn btn-dark"
          onClick={loadProperties}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {loading && (
        <p>Loading properties from AWS...</p>
      )}

      {!loading && !error && properties.length === 0 && (
        <div className="empty-state">
          <Building2 size={32} />
          <h3>No properties found</h3>
          <p>
            No property records are currently stored in DynamoDB.
          </p>
        </div>
      )}

      {/* All property cards */}
      {!loading && properties.length > 0 && (
        <div
          className="dashboard-list"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            width: '100%'
          }}
        >

          {properties.map(property => {
            const status = getStatus(property)
            const propertyId = property.propertyId
            const isUpdating = updatingId === propertyId
            const isPending = status === 'PENDING'

            return (
              <div
                className="dashboard-row"
                key={propertyId}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px',
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '18px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  background: '#ffffff'
                }}
              >

                {/* Property image */}
                {property.imageUrl ? (
                  <img
                    src={property.imageUrl}
                    alt={property.name || 'Property'}
                    style={{
                      width: '90px',
                      height: '75px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                      flexShrink: 0
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: '90px',
                      height: '75px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: '#f3f4f6',
                      borderRadius: '8px',
                      flexShrink: 0
                    }}
                  >
                    <Building2 size={28} />
                  </div>
                )}

                {/* Property information */}
                <div
                  style={{
                    flex: '1 1 180px',
                    minWidth: 0
                  }}
                >
                  <b style={{ display: 'block', marginBottom: '6px' }}>
                    {property.name || 'Unnamed property'}
                  </b>

                  <small style={{ display: 'block', marginBottom: '5px' }}>
                    {property.location || 'Location not available'}
                    {' · '}
                    {property.type || 'PG'}
                  </small>

                  <small style={{ display: 'block' }}>
                    Owner: {property.ownerEmail || 'Not available'}
                  </small>
                </div>

                {/* Rent */}
                <strong
                  style={{
                    whiteSpace: 'nowrap',
                    fontSize: '16px'
                  }}
                >
                  ₹{Number(property.price || 0).toLocaleString('en-IN')}
                </strong>

                {/* Status */}
                <span
                  className="status-pill"
                  style={{
                    padding: '7px 12px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '700',
                    background:
                      status === 'APPROVED'
                        ? '#dcfce7'
                        : status === 'REJECTED'
                          ? '#fee2e2'
                          : '#fef3c7',
                    color:
                      status === 'APPROVED'
                        ? '#166534'
                        : status === 'REJECTED'
                          ? '#991b1b'
                          : '#92400e'
                  }}
                >
                  {status}
                </span>

                {/* Admin action buttons */}
                {isPending && (
                  <div
                    className="admin-actions"
                    style={{
                      display: 'flex',
                      flex: '1 1 100%',
                      flexWrap: 'wrap',
                      gap: '10px',
                      alignItems: 'center',
                      marginTop: '8px',
                      paddingTop: '14px',
                      borderTop: '1px solid #e5e7eb'
                    }}
                  >

                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={isUpdating}
                      onClick={() =>
                        updatePropertyStatus(
                          propertyId,
                          'APPROVED'
                        )
                      }
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '7px',
                        minHeight: '42px',
                        padding: '10px 18px',
                        cursor: isUpdating ? 'wait' : 'pointer',
                        opacity: isUpdating ? 0.6 : 1
                      }}
                    >
                      <CheckCircle size={16} />
                      {isUpdating ? 'Updating...' : 'Approve'}
                    </button>

                    <button
                      type="button"
                      className="btn btn-dark"
                      disabled={isUpdating}
                      onClick={() =>
                        updatePropertyStatus(
                          propertyId,
                          'REJECTED'
                        )
                      }
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '7px',
                        minHeight: '42px',
                        padding: '10px 18px',
                        cursor: isUpdating ? 'wait' : 'pointer',
                        opacity: isUpdating ? 0.6 : 1
                      }}
                    >
                      <XCircle size={16} />
                      {isUpdating ? 'Updating...' : 'Reject'}
                    </button>

                  </div>
                )}

                {!isPending && (
                  <div
                    style={{
                      flex: '1 1 100%',
                      fontSize: '13px',
                      color: '#6b7280'
                    }}
                  >
                    This property has already been reviewed.
                  </div>
                )}

              </div>
            )
          })}

        </div>
      )}

      {/* Admin security information */}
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
