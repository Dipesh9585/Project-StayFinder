import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  CheckCircle2,
  MessageCircle
} from 'lucide-react'

const API_URL =
  'https://lw2dib0vdj.execute-api.us-east-1.amazonaws.com/properties'

const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1200&q=85'

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1200&q=85'

export default function PropertyDetails() {
  const { id } = useParams()

  const [property, setProperty] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadProperty() {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(API_URL)

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`)
        }

        const data = await response.json()
        const awsProperties = data.properties || []

        const found = awsProperties.find(
          item => item.propertyId === id
        )

        if (!found) {
          setError('Property not found')
          return
        }

        const locationParts = (found.location || '')
          .split(',')
          .map(s => s.trim())

        setProperty({
          id: found.propertyId,
          name: found.name || 'Unnamed property',
          area: locationParts[0] || 'Location not specified',
          city: locationParts.slice(1).join(', ') || locationParts[0] || '',
          type: found.type || 'PG',
          rent: Number(found.price || 0),
          tags: Array.isArray(found.amenities)
            ? found.amenities
            : [],
          gender: found.gender || '',
          sharing: found.sharing || 'Details available',
          description: found.description || '',
          image: found.image || found.imageUrl || ''
        })
      } catch (err) {
        console.error('Property details error:', err)
        setError('Unable to load property details.')
      } finally {
        setLoading(false)
      }
    }

    loadProperty()
  }, [id])

  if (loading) {
    return (
      <main className="container page-shell">
        <h2>Loading property details...</h2>
      </main>
    )
  }

  if (error || !property) {
    return (
      <main className="container page-shell">
        <h1>{error || 'Property not found'}</h1>
        <Link to="/search">Back to search</Link>
      </main>
    )
  }

  return (
    <main className="container page-shell">
      <Link to="/search" className="back-link">
        <ArrowLeft size={16} />
        Back to stays
      </Link>

      <div className="detail-heading">
        <div>
          <div className="eyebrow">
            {property.type.toUpperCase()}
          </div>

          <h1>{property.name}</h1>

          <p className="muted">
            <MapPin size={16} />
            {property.area}, {property.city}
          </p>
        </div>
      </div>

      <div className="detail-photo">
        <img
          src={property.image || DEFAULT_IMAGE}
          alt={`${property.name} room`}
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_IMAGE) {
              e.currentTarget.src = FALLBACK_IMAGE
            }
          }}
          style={{
            width: '100%',
            height: '350px',
            objectFit: 'cover',
            borderRadius: '12px'
          }}
        />
      </div>

      <div className="detail-layout">
        <section>
          <h2>About this stay</h2>

          <p className="detail-description">
            {property.description ||
              'Contact the owner for more information about this property.'}
          </p>

          <h2>What you'll find</h2>

          <div className="amenity-grid">
            {property.tags.map((tag, index) => (
              <span key={index}>
                <CheckCircle2 size={17} />
                {tag}
              </span>
            ))}
          </div>

          <div className="notice">
            <p>
              <b>A quick reminder</b>
              <br />
              Always visit the property and verify the owner
              before making a payment.
            </p>
          </div>
        </section>

        <aside className="booking-card">
          <div className="price-line">
            ₹{property.rent.toLocaleString('en-IN')}
            <small>/ month</small>
          </div>

          <p className="muted">
            {property.sharing} · {property.gender}
          </p>

          <div className="booking-divider" />

          <p className="muted">
            Interested in this property? Contact the owner
            to confirm availability and arrange a visit.
          </p>

          <a
            className="btn btn-primary full-btn"
            href="mailto:hello@stayfinder.example?subject=StayFinder%20property%20enquiry"
          >
            <MessageCircle size={17} />
            Contact owner
          </a>

          <p className="tiny-note">
            Demo contact action.
          </p>
        </aside>
      </div>
    </main>
  )
}
