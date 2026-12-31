
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  CheckCircle2,
  MessageCircle
} from 'lucide-react'
import { getPropertyImage } from '../utils/propertyImages'

const API_URL =
  'https://lw2dib0vdj.execute-api.us-east-1.amazonaws.com/properties'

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
          throw new Error('Unable to load properties.')
        }

        const data = await response.json()

        const properties = Array.isArray(data)
          ? data
          : data.properties || []

        const found = properties.find(
          item => item.propertyId === id
        )

        if (!found) {
          throw new Error('Property not found.')
        }

        const locationParts = (found.location || '').split(',')
        const area = locationParts[0]?.trim() || ''
        const city = locationParts.slice(1).join(',').trim()

        setProperty({
          id: found.propertyId,
          name: found.name || 'Property',
          location: found.location || '',
          area,
          city,
          rent: found.price || 0,
          type: found.type || 'PG',
          description: found.description || 'No description available.',
          amenities: found.amenities || [],
          image:
            found.imageUrl ||
            found.image ||
            getPropertyImage(found.propertyId)
        })
      } catch (err) {
        console.error('Property details error:', err)
        setError(err.message || 'Something went wrong.')
      } finally {
        setLoading(false)
      }
    }

    fetchProperty()
  }, [id])

  if (loading) {
    return (
      <main className="page-container">
        <p>Loading property details...</p>
      </main>
    )
  }

  if (error || !property) {
    return (
      <main className="page-container">
        <p>{error || 'Property not found.'}</p>
        <Link to="/search" className="text-link">
          Back to properties
        </Link>
      </main>
    )
  }

  const handleImageError = event => {
    const fallback = getPropertyImage(property.id)

    if (event.currentTarget.src !== fallback) {
      event.currentTarget.src = fallback
    }
  }

  return (
    <main className="page-container property-details-page">
      <Link to="/search" className="text-link back-link">
        <ArrowLeft size={18} />
        Back to properties
      </Link>

      <div className="details-layout">
        <section className="details-main">
          <div className="details-image-wrap">
            <img
              className="details-image"
              src={property.image}
              alt={`${property.name} accommodation`}
              onError={handleImageError}
            />
          </div>

          <div className="details-heading">
            <div>
              <span className="image-label">
                {property.type}
              </span>

              <h1>{property.name}</h1>

              <p className="muted location-line">
                <MapPin size={16} />
                {property.location}
              </p>
            </div>
          </div>

          <section className="details-section">
            <h2>About this stay</h2>
            <p>{property.description}</p>
          </section>

          <section className="details-section">
            <h2>Amenities</h2>

            {property.amenities.length > 0 ? (
              <div className="tag-row">
                {property.amenities.map((amenity, index) => (
                  <span
                    className="mini-tag"
                    key={`${amenity}-${index}`}
                  >
                    <CheckCircle2 size={14} />
                    {amenity}
                  </span>
                ))}
              </div>
            ) : (
              <p className="muted">
                No amenities listed yet.
              </p>
            )}
          </section>

          <section className="details-section">
            <h2>Location</h2>
            <p>
              <MapPin size={16} />
              {property.location}
            </p>
          </section>
        </section>

        <aside className="details-sidebar">
          <div className="booking-card">
            <h2>
              ₹{Number(property.rent).toLocaleString('en-IN')}
              <span className="muted"> / month</span>
            </h2>

            <p className="muted">
              Monthly accommodation price
            </p>

            <a
              className="primary-btn"
              href={`mailto:?subject=${encodeURIComponent(
                `Enquiry about ${property.name}`
              )}&body=${encodeURIComponent(
                `Hello, I am interested in ${property.name} located at ${property.location}. Please share more details.`
              )}`}
            >
              <MessageCircle size={18} />
              Contact property
            </a>

            <p className="muted booking-note">
              Contact the property owner for availability
              and further details.
            </p>
          </div>
        </aside>
      </div>
    </main>
  )
}
