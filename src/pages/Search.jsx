
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, MapPin } from 'lucide-react'
import PropertyCard from '../components/PropertyCard'

const API_URL = 'https://lw2dib0vdj.execute-api.us-east-1.amazonaws.com/properties'

export default function SearchPage() {
  const [params] = useSearchParams()

  const [location, setLocation] = useState(params.get('location') || '')
  const [type, setType] = useState(params.get('type') || 'All stays')
  const [gender, setGender] = useState('Any')
  const [budget, setBudget] = useState('Any budget')
  const [query, setQuery] = useState('')

  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Load properties from AWS API Gateway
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

        const formattedProperties = (data.properties || []).map(p => {
          const locationParts = (p.location || '').split(',').map(s => s.trim())

          return {
            id: p.propertyId,
            name: p.name || 'Unnamed property',
            area: locationParts[0] || 'Location not specified',
            city: locationParts.slice(1).join(', ') || locationParts[0] || '',
            type: p.type || 'PG',
            rent: Number(p.price || 0),
            image: p.imageUrl || '',
            tags: Array.isArray(p.amenities) ? p.amenities : [],
            gender: p.gender || '',
            rating: p.rating || null,
            reviews: p.reviews || 0,
            sharing: p.sharing || 'Details available',
            verified: false,
            description: p.description || ''
          }
        })

        setProperties(formattedProperties)
      } catch (err) {
        console.error('Failed to load properties:', err)
        setError('Unable to load properties from AWS. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchProperties()
  }, [])

  const results = useMemo(() => properties.filter(p => {
    const loc = location.toLowerCase()

    const matchesLocation =
      !loc ||
      p.city.toLowerCase().includes(loc) ||
      p.area.toLowerCase().includes(loc)

    const matchesType =
      type === 'All stays' || p.type === type

    const matchesGender =
      gender === 'Any' || p.gender === gender

    const matchesBudget =
      budget === 'Any budget' ||
      (budget === 'Under ₹6,000' && p.rent < 6000) ||
      (budget === '₹6,000–₹9,000' && p.rent >= 6000 && p.rent <= 9000) ||
      (budget === 'Above ₹9,000' && p.rent > 9000)

    const text = (p.name + ' ' + p.area + ' ' + p.city)
      .toLowerCase()
      .includes(query.toLowerCase())

    return matchesLocation && matchesType && matchesGender && matchesBudget && text
  }), [properties, location, type, gender, budget, query])

  return (
    <main className="page-shell container">
      <div className="page-intro">
        <div className="eyebrow">EXPLORE STAYS</div>
        <h1>Find your kind of place.</h1>
        <p>Search, compare and discover a stay that works for you.</p>
      </div>

      <div className="filter-bar">
        <label className="filter-search">
          <Search size={18}/>
          <input
            placeholder="Search property or area"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </label>

        <label>
          <MapPin size={16}/>
          <input
            aria-label="Location"
            value={location}
            onChange={e => setLocation(e.target.value)}
            placeholder="City or area"
          />
        </label>

        <select aria-label="Stay type" value={type} onChange={e => setType(e.target.value)}>
          <option>All stays</option>
          <option>PG</option>
          <option>Hostel</option>
          <option>Co-living</option>
        </select>

        <select aria-label="Gender" value={gender} onChange={e => setGender(e.target.value)}>
          <option>Any</option>
          <option>Boys</option>
          <option>Girls</option>
          <option>Co-living</option>
        </select>

        <select aria-label="Budget" value={budget} onChange={e => setBudget(e.target.value)}>
          <option>Any budget</option>
          <option>Under ₹6,000</option>
          <option>₹6,000–₹9,000</option>
          <option>Above ₹9,000</option>
        </select>
      </div>

      <div className="results-heading">
        <div>
          <span className="eyebrow">
            <SlidersHorizontal size={13}/> YOUR SEARCH RESULTS
          </span>
          <h2>{results.length} stays to explore</h2>
        </div>
        <span className="muted">Live AWS listings</span>
      </div>

      {loading && (
        <div className="empty-state">
          <p>Loading properties from AWS...</p>
        </div>
      )}

      {!loading && error && (
        <div className="empty-state">
          <h3>Something went wrong</h3>
          <p>{error}</p>
          <button className="btn btn-dark" onClick={() => window.location.reload()}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && results.length > 0 && (
        <div className="property-grid">
          {results.map(p => (
            <PropertyCard key={p.id} property={p}/>
          ))}
        </div>
      )}

      {!loading && !error && results.length === 0 && (
        <div className="empty-state">
          <Search size={32}/>
          <h3>No stays found just yet</h3>
          <p>Try another area or clear one of your filters.</p>
          <button
            className="btn btn-dark"
            onClick={() => {
              setLocation('')
              setType('All stays')
              setGender('Any')
              setBudget('Any budget')
              setQuery('')
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </main>
  )
}
