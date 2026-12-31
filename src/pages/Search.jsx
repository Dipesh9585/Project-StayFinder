
import { useEffect, useState } from 'react'
import PropertyCard from '../components/PropertyCard'
import { getPropertyImage } from '../utils/propertyImages'

const API_URL =
  'https://lw2dib0vdj.execute-api.us-east-1.amazonaws.com/properties'

export default function Search() {
  const [properties, setProperties] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchProperties() {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(API_URL)

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`)
        }

        const data = await response.json()

        const awsProperties = Array.isArray(data.properties)
          ? data.properties
          : []

        const formattedProperties = awsProperties
          .filter(property =>
            (property.status || '').toUpperCase() === 'APPROVED'
          )
          .map(property => {
            const locationParts = (property.location || '')
              .split(',')
              .map(part => part.trim())

            const propertyId = property.propertyId

            // Use uploaded image if available; otherwise use unique image.
            const uploadedImage =
              typeof property.imageUrl === 'string'
                ? property.imageUrl.trim()
                : ''

            const image =
              uploadedImage || getPropertyImage(propertyId)

            return {
              id: propertyId,
              name: property.name || 'Unnamed property',
              area: locationParts[0] || 'Location not specified',
              city: locationParts.slice(1).join(', ') || '',
              type: property.type || 'PG',
              rent: Number(property.price || 0),
              image,

              tags: Array.isArray(property.amenities)
                ? property.amenities
                : [],

              gender: property.gender || '',
              sharing: property.sharing || 'Details available',
              rating: property.rating || null,
              reviews: property.reviews || 0,
              verified: true
            }
          })

        console.log('StayFinder image assignments:',
          formattedProperties.map(property => ({
            name: property.name,
            id: property.id,
            image: property.image
          }))
        )

        setProperties(formattedProperties)
      } catch (err) {
        console.error('Explore stays error:', err)
        setError('Unable to load properties. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchProperties()
  }, [])

  const filteredProperties = properties.filter(property => {
    const searchText = searchTerm.toLowerCase()

    return (
      property.name.toLowerCase().includes(searchText) ||
      property.area.toLowerCase().includes(searchText) ||
      property.city.toLowerCase().includes(searchText) ||
      property.type.toLowerCase().includes(searchText)
    )
  })

  return (
    <main className="container page-shell">
      <div className="section-heading">
        <div>
          <div className="eyebrow">FIND YOUR NEXT STAY</div>
          <h1>Explore Stays</h1>
          <p className="muted">
            Find a comfortable PG or hostel for your next chapter.
          </p>
        </div>
      </div>

      <div style={{ margin: '24px 0' }}>
        <input
          type="text"
          value={searchTerm}
          onChange={event => setSearchTerm(event.target.value)}
          placeholder="Search by property name or location..."
          style={{
            width: '100%',
            maxWidth: '500px',
            padding: '13px 16px',
            border: '1px solid #ddd',
            borderRadius: '8px',
            fontSize: '15px'
          }}
        />
      </div>

      {loading && <p>Loading available stays...</p>}

      {!loading && error && <p>{error}</p>}

      {!loading && !error && (
        <>
          <p className="muted" style={{ marginBottom: '20px' }}>
            {filteredProperties.length} approved properties found
          </p>

          {filteredProperties.length > 0 ? (
            <div className="property-grid">
              {filteredProperties.map(property => (
                <PropertyCard
                  key={property.id}
                  property={property}
                />
              ))}
            </div>
          ) : (
            <div style={{ padding: '30px 0' }}>
              <h3>No properties found</h3>
              <p className="muted">
                Try searching with another property name or location.
              </p>
            </div>
          )}
        </>
      )}
    </main>
  )
}
