
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from 'react-oidc-context'
import {
  Plus,
  Building2,
  Eye,
  IndianRupee,
  ArrowUpRight
} from 'lucide-react'

const API_URL =
  'https://lw2dib0vdj.execute-api.us-east-1.amazonaws.com/properties'

const OWNER_API_URL =
  'https://lw2dib0vdj.execute-api.us-east-1.amazonaws.com/owner/properties'

const initialForm = {
  name: '',
  location: '',
  type: 'PG',
  price: '',
  description: '',
  imageUrl: '',
  amenities: ''
}

export default function OwnerDashboard() {
  const auth = useAuth()

  const [show, setShow] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const ownerEmail = auth.user?.profile?.email || ''
  const token = auth.user?.id_token

  // Load owner's properties from protected API
  async function loadProperties() {
    try {
      setLoading(true)
      setError('')

      if (!token) {
        throw new Error('Please log in again.')
      }

      const response = await fetch(OWNER_API_URL, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || `Unable to load properties: ${response.status}`
        )
      }

      setProperties(data.properties || [])

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token && ownerEmail) {
      loadProperties()
    } else if (!auth.isLoading) {
      setLoading(false)
    }
  }, [token, ownerEmail, auth.isLoading])

  // Handle form input
  function handleChange(e) {
    const { name, value } = e.target

    setForm(previous => ({
      ...previous,
      [name]: value
    }))
  }

  // Save property to AWS
  async function handleSubmit(e) {
    e.preventDefault()

    setSaving(true)
    setError('')
    setMessage('')

    try {
      if (!token) {
        throw new Error('Please log in again.')
      }

      const propertyData = {
        name: form.name.trim(),
        location: form.location.trim(),
        type: form.type,
        price: Number(form.price),
        description: form.description.trim(),
        imageUrl: form.imageUrl.trim(),
        amenities: form.amenities
          .split(',')
          .map(item => item.trim())
          .filter(Boolean)
      }

      if (!propertyData.name || !propertyData.location) {
        throw new Error('Property name and location are required.')
      }

      if (!propertyData.price || propertyData.price <= 0) {
        throw new Error('Enter a valid monthly rent.')
      }

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(propertyData)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || `Property creation failed: ${response.status}`
        )
      }

      setMessage('Property submitted successfully! Waiting for Admin approval.')
      setForm(initialForm)
      setShow(false)

      await loadProperties()

    } catch (err) {
      console.error('Save property error:', err)
      setError(err.message || 'Unable to save property.')
    } finally {
      setSaving(false)
    }
  }

  const totalRent = properties.reduce(
    (total, property) => total + Number(property.price || 0),
    0
  )

  return (
    <main className="container page-shell">

      <div className="dashboard-top">
        <div>
          <div className="eyebrow">OWNER SPACE</div>
          <h1>Your property dashboard.</h1>
          <p className="muted">
            Manage your listings and connect with future residents.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => {
            setShow(!show)
            setError('')
            setMessage('')
          }}
        >
          <Plus size={17} /> Add a property
        </button>
      </div>

      {error && (
        <div className="notice owner-notice">
          <p>{error}</p>
        </div>
      )}

      {message && (
        <div className="notice owner-notice">
          <p>{message}</p>
        </div>
      )}

      {show && (
        <div className="notice owner-notice">
          <h2>Add your property</h2>

          <form onSubmit={handleSubmit}>

            <p>
              <label>Property name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Example: Sunrise Boys PG"
                required
              />
            </p>

            <p>
              <label>Location</label>
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Madhapur, Hyderabad"
                required
              />
            </p>

            <p>
              <label>Property type</label>
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
              >
                <option>PG</option>
                <option>Hostel</option>
                <option>Co-living</option>
              </select>
            </p>

            <p>
              <label>Monthly rent (₹)</label>
              <input
                name="price"
                type="number"
                min="1"
                value={form.price}
                onChange={handleChange}
                placeholder="6000"
                required
              />
            </p>

            <p>
              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe your property..."
              />
            </p>

            <p>
              <label>Image URL (optional)</label>
              <input
                name="imageUrl"
                type="url"
                value={form.imageUrl}
                onChange={handleChange}
                placeholder="https://example.com/room.jpg"
              />
            </p>

            <p>
              <label>Amenities (comma separated)</label>
              <input
                name="amenities"
                value={form.amenities}
                onChange={handleChange}
                placeholder="WiFi, Food, AC, Laundry"
              />
            </p>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Submit for approval'}
            </button>

            <button
              type="button"
              className="btn btn-dark"
              onClick={() => setShow(false)}
              disabled={saving}
            >
              Cancel
            </button>

          </form>
        </div>
      )}

      <div className="stats-grid">

        <div className="stat-card">
          <span>My listings</span>
          <b>{properties.length}</b>
          <small>
            <Building2 size={14} /> AWS property inventory
          </small>
        </div>

        <div className="stat-card">
          <span>Total monthly rent</span>
          <b>₹{totalRent.toLocaleString('en-IN')}</b>
          <small>
            <IndianRupee size={14} /> Your property listings
          </small>
        </div>

        <div className="stat-card">
          <span>Listing views</span>
          <b>—</b>
          <small>
            <Eye size={14} /> Analytics coming soon
          </small>
        </div>

      </div>

      <div className="results-heading">
        <div>
          <div className="eyebrow">PROPERTY MANAGEMENT</div>
          <h2>My property listings</h2>
        </div>

        <Link to="/search" className="text-link">
          View public listings <ArrowUpRight size={16} />
        </Link>
      </div>

      {loading && <p>Loading your properties...</p>}

      {!loading && properties.length === 0 && (
        <div className="empty-state">
          <Building2 size={32} />
          <h3>No properties added yet</h3>
          <p>Click Add a property to create your first listing.</p>
        </div>
      )}

      {!loading && properties.length > 0 && (
        <div className="dashboard-list">

          {properties.map(property => {
            const status = property.status || 'PENDING'

            return (
              <div className="dashboard-row" key={property.propertyId}>

                {property.imageUrl ? (
                  <img src={property.imageUrl} alt={property.name} />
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
                </div>

                <strong>
                  ₹{Number(property.price).toLocaleString('en-IN')}
                </strong>

                <span className="status-pill">
                  {status}
                </span>

              </div>
            )
          })}

        </div>
      )}

    </main>
  )
}
