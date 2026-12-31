
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  Wifi,
  Phone,
  CheckCircle2,
  Home,
  IndianRupee
} from 'lucide-react'

const API_URL =
  'https://lw2dib0vdj.execute-api.us-east-1.amazonaws.com/properties'

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1200'

export default function PropertyDetails() {
  const { id } = useParams()

  const [property, setProperty] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(API_URL)

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`)
        }

        const data = await response.json()

        console.log('Property ID from URL:', id)
        console.log('API properties:', data.properties)

        const found = (data.properties || []).find(
          item => String(item.propertyId) === String(id)
        )

        if (!found) {
          setProperty(null)
          setError('This property could not be found in the public API.')
          return
        }

        setProperty(found)
      } catch (err) {
        console.error('Property details error:', err)
        setError('Unable to load property. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchProperty()
  }, [id])

  if (loading) {
    return (
      <main className="container" style={{ padding: '60px 20px' }}>
        <h2>Loading property details...</h2>
      </main>
    )
  }

  if (!property) {
    return (
      <main className="container" style={{ padding: '60px 20px' }}>
        <h1>Property not found</h1>
        <p>{error}</p>
        <Link to="/search">
          <ArrowLeft size={17} /> Back to search
        </Link>
      </main>
    )
  }

  const imageUrl = property.imageUrl || FALLBACK_IMAGE

  return (
    <main className="container" style={{ padding: '30px 20px' }}>

      {/* Back button */}
      <Link
        to="/search"
        className="back-link"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '24px'
        }}
      >
        <ArrowLeft size={18} />
        Back to search
      </Link>

      {/* Property image */}
      <div style={{ marginBottom: '25px' }}>
        <img
          src={imageUrl}
          alt={property.name || 'PG Property'}
          onError={(e) => {
            e.currentTarget.onerror = null
            e.currentTarget.src = FALLBACK_IMAGE
          }}
          style={{
            width: '100%',
            height: '420px',
            objectFit: 'cover',
            borderRadius: '14px',
            display: 'block'
          }}
        />
      </div>

      {/* Property information */}
      <section
        className="property-detail"
        style={{
          padding: '10px 0',
          maxWidth: '900px'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: '#16803c',
            marginBottom: '12px'
          }}
        >
          <CheckCircle2 size={18} />
          <span>Approved listing</span>
        </div>

        <h1 style={{ marginBottom: '12px' }}>
          {property.name || 'Unnamed property'}
        </h1>

        {/* Location */}
        <p
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <MapPin size={18} />
          {property.location || 'Location not available'}
        </p>

        {/* Rent */}
        <h2
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            marginTop: '20px'
          }}
        >
          <IndianRupee size={22} />
          {Number(property.price || 0).toLocaleString('en-IN')}
          <span style={{ fontSize: '15px', fontWeight: 'normal' }}>
            / month
          </span>
        </h2>

        {/* Property type */}
        <p
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginTop: '18px'
          }}
        >
          <Home size={18} />
          {property.type || 'PG'}
        </p>

        {/* Description */}
        <div style={{ marginTop: '25px' }}>
          <h3>About this property</h3>
          <p>
            {property.description || 'No description available.'}
          </p>
        </div>

        {/* Amenities */}
        <div style={{ marginTop: '25px' }}>
          <h3>Amenities</h3>

          {Array.isArray(property.amenities) &&
          property.amenities.length > 0 ? (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '12px',
                marginTop: '12px'
              }}
            >
              {property.amenities.map((amenity, index) => (
                <span
                  key={index}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '9px 14px',
                    border: '1px solid #ddd',
                    borderRadius: '8px'
                  }}
                >
                  <Wifi size={16} />
                  {amenity}
                </span>
              ))}
            </div>
          ) : (
            <p>No amenities listed.</p>
          )}
        </div>

        {/* Contact owner */}
        {property.phone && (
          <div style={{ marginTop: '30px' }}>
            <a
              href={`tel:${property.phone}`}
              className="btn btn-dark"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                textDecoration: 'none',
                padding: '12px 20px'
              }}
            >
              <Phone size={18} />
              Contact Owner
            </a>
          </div>
        )}
      </section>
    </main>
  )
}
